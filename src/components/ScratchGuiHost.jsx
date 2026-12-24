import React, { useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { useScratch } from '../context/ScratchContext';

async function compressThumbnailBlob(blob) {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 240;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 320, 240);
        ctx.drawImage(img, 0, 0, 320, 240);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve('');
      };
      img.src = url;
    } catch {
      resolve('');
    }
  });
}

function waitForStandaloneGUI(timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    if (window.GUI && window.GUI.createStandaloneRoot) {
      resolve(window.GUI);
      return;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      if (window.GUI && window.GUI.createStandaloneRoot) {
        clearInterval(timer);
        resolve(window.GUI);
      } else if (Date.now() - start > timeoutMs) {
        clearInterval(timer);
        reject(new Error('Scratch 3.0 Editor runtime failed to load'));
      }
    }, 60);
  });
}

export default function ScratchGuiHost({
  mode = 'editor', // 'editor' | 'player'
  projectId = '0',
  projectMeta = null,
  onNavigate,
  onProjectSavedId,
  onShareProject
}) {
  const containerRef = useRef(null);
  const rootRef = useRef(null);
  const stateRef = useRef(null);
  const latestPropsRef = useRef({});
  const [loadError, setLoadError] = useState(null);
  const [guiLoaded, setGuiLoaded] = useState(false);

  const {
    currentUser,
    userProfile,
    requireSignIn,
    handleSignOut,
    createProjectRecord,
    updateProjectRecord
  } = useScratch();

  const userOwnsProject = Boolean(
    !projectId ||
      projectId === '0' ||
      (currentUser && projectMeta && projectMeta.ownerId === currentUser.uid)
  );

  latestPropsRef.current = {
    projectId,
    projectMeta,
    currentUser,
    userProfile,
    userOwnsProject,
    requireSignIn,
    handleSignOut,
    createProjectRecord,
    updateProjectRecord,
    onNavigate,
    onProjectSavedId,
    onShareProject
  };

  useEffect(() => {
    let cancelled = false;

    async function bootGui() {
      try {
        const GUI = await waitForStandaloneGUI();
        if (cancelled || !containerRef.current) return;

        try {
          GUI.setAppElement(document.getElementById('root') || document.body);
        } catch {
          // Modal app element already registered
        }

        const scratchStorage = new GUI.ScratchStorage();

        // Cache default Scratch Cat project ('0')
        const fallbackTranslator = (msg, vals) =>
          String(msg?.defaultMessage || '').replace(/\{(\w+)\}/g, (_, k) => (vals && vals[k] != null ? vals[k] : ''));
        const cacheDefault = (translator) => GUI.buildDefaultProject(translator || fallbackTranslator).forEach((asset) => {
          scratchStorage.builtinHelper._store(
            scratchStorage.AssetType[asset.assetType],
            scratchStorage.DataFormat[asset.dataFormat],
            asset.data,
            asset.id
          );
        });
        cacheDefault();

        // Custom Firestore + API helper for Project JSON & painted/recorded binary assets
        const cloudHelper = {
          load: async (assetType, assetId, dataFormat) => {
            if (assetType.name === 'Project') {
              if (!assetId || String(assetId) === '0') return null;
              const headers = {};
              if (auth.currentUser) {
                const token = await auth.currentUser.getIdToken();
                headers.Authorization = `Bearer ${token}`;
              }
              const res = await fetch(`/api/projects/${encodeURIComponent(assetId)}/sb3json`, {
                headers
              });
              if (!res.ok) {
                throw new Error(`Unable to fetch project ${assetId} (${res.status})`);
              }
              const text = await res.text();
              const bytes = new TextEncoder().encode(text);
              return scratchStorage.createAsset(assetType, dataFormat, bytes, assetId, true);
            }
            return null;
          },
          store: async (assetType, dataFormat, data, assetId) => {
            if (assetType.name === 'Project') return null;
            const ctx = latestPropsRef.current;
            const user = await ctx.requireSignIn();
            if (!user) throw new Error('Sign-in required to upload custom assets');
            const token = await user.getIdToken();
            const ext = String(dataFormat).toLowerCase();
            const md5ext = `${assetId}.${ext}`;
            const res = await fetch(`/api/assets/${encodeURIComponent(md5ext)}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/octet-stream',
                Authorization: `Bearer ${token}`
              },
              body: data
            });
            if (!res.ok) throw new Error('Asset upload failed');
            return res.json();
          }
        };

        scratchStorage.addHelper(cloudHelper, 100);

        // Same-origin asset store for 1,000+ Scratch library sprites/costumes/backdrops/sounds
        scratchStorage.addWebStore(
          [
            scratchStorage.AssetType.ImageVector,
            scratchStorage.AssetType.ImageBitmap,
            scratchStorage.AssetType.Sound
          ],
          (asset) => `/internalapi/asset/${asset.assetId}.${asset.dataFormat}/get/`
        );

        // Firestore-backed Scratch 3.0 Backpack
        const backpackStorage = {
          setSession: () => {},
          list: async ({ limit = 20, offset = 0 } = {}) => {
            if (!auth.currentUser) return [];
            try {
              const snap = await getDocs(
                query(collection(db, 'backpack_items'), where('ownerId', '==', auth.currentUser.uid))
              );
              const docs = snap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
                .slice(offset, offset + limit);

              return docs.map((item) => ({
                id: item.id,
                name: item.name,
                type: item.type,
                mime: item.mimeType,
                body: item.body,
                thumbnail: item.thumbnailDataUrl,
                thumbnailUrl: item.thumbnailDataUrl,
                bodyUrl: `data:${item.mimeType};base64,${item.body}`
              }));
            } catch (err) {
              handleFirestoreError(err, OperationType.LIST, 'backpack_items');
            }
          },
          save: async (item, serializableData) => {
            const ctx = latestPropsRef.current;
            const user = await ctx.requireSignIn();
            if (!user) throw new Error('Sign in to use the Backpack');

            const [bodyBase64, thumbBase64] = await Promise.all([
              serializableData.dataAsBase64(),
              serializableData.thumbnailAsBase64()
            ]);
            const mimeType = serializableData.mimeType() || 'application/octet-stream';
            const thumbnailDataUrl = thumbBase64 ? `data:image/jpeg;base64,${thumbBase64}` : '';

            let savedRef;
            try {
              savedRef = await addDoc(collection(db, 'backpack_items'), {
                ownerId: user.uid,
                name: String(item.name || 'Item').slice(0, 120),
                type: ['costume', 'sound', 'script', 'sprite'].includes(item.type)
                  ? item.type
                  : 'sprite',
                mimeType: String(mimeType).slice(0, 80),
                body: String(bodyBase64).slice(0, 750000),
                thumbnailDataUrl: String(thumbnailDataUrl).slice(0, 250000),
                createdAt: new Date().toISOString()
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, 'backpack_items');
            }

            return {
              id: savedRef.id,
              name: item.name,
              type: item.type,
              mime: mimeType,
              body: bodyBase64,
              thumbnail: thumbnailDataUrl,
              thumbnailUrl: thumbnailDataUrl,
              bodyUrl: `data:${mimeType};base64,${bodyBase64}`
            };
          },
          delete: async (id) => {
            try {
              await deleteDoc(doc(db, 'backpack_items', id));
            } catch (err) {
              handleFirestoreError(err, OperationType.DELETE, `backpack_items/${id}`);
            }
          }
        };

        const guiStorage = {
          scratchStorage,
          backpackStorage,
          setProjectHost: () => {},
          setProjectToken: () => {},
          setProjectMetadata: () => {},
          setAssetHost: () => {},
          setBackpackHost: () => {},
          setTranslatorFunction: (t) => cacheDefault(t),
          getLibraryAssetUrl: (assetId, dataFormat) =>
            `/internalapi/asset/${assetId}.${dataFormat}/get/`,
          saveProject: async (targetProjectId, vmState, params = {}) => {
            const ctx = latestPropsRef.current;
            const isCreatingNew =
              !targetProjectId ||
              String(targetProjectId) === '0' ||
              Boolean(params.isCopy) ||
              Boolean(params.isRemix) ||
              !ctx.userOwnsProject;

            if (isCreatingNew) {
              const baseTitle =
                params.title ||
                (params.isRemix && ctx.projectMeta?.title
                  ? `${ctx.projectMeta.title} remix`
                  : params.isCopy && ctx.projectMeta?.title
                    ? `${ctx.projectMeta.title} copy`
                    : ctx.projectMeta?.title || 'Untitled');

              const newId = await ctx.createProjectRecord({
                title: baseTitle,
                projectJson: vmState,
                isPublic: false,
                category: ctx.projectMeta?.category || 'games',
                instructions: params.isRemix ? ctx.projectMeta?.instructions || '' : '',
                notesAndCredits:
                  params.isRemix && ctx.projectMeta
                    ? `Thanks to @${ctx.projectMeta.authorName} for the original project "${ctx.projectMeta.title}"!`
                    : '',
                remixedFrom: params.isRemix && ctx.projectMeta ? ctx.projectMeta : null
              });
              ctx.onProjectSavedId?.(newId);
              return { id: newId };
            }

            const patch = { projectJson: vmState };
            if (params.title) patch.title = params.title;
            await ctx.updateProjectRecord(String(targetProjectId), patch);
            return { id: String(targetProjectId) };
          },
          saveProjectThumbnail: async (targetProjectId, thumbnailBlob, onSuccess, onError) => {
            try {
              const ctx = latestPropsRef.current;
              if (!targetProjectId || String(targetProjectId) === '0' || !auth.currentUser) {
                onSuccess?.();
                return;
              }
              const dataUrl = await compressThumbnailBlob(thumbnailBlob);
              if (dataUrl) {
                await ctx.updateProjectRecord(String(targetProjectId), { thumbnailUrl: dataUrl });
              }
              onSuccess?.();
            } catch (err) {
              onError?.(err);
            }
          }
        };

        const editorState = new GUI.EditorState(
          {
            isPlayerOnly: mode === 'player',
            isFullScreen: false
          },
          () => ({
            storage: guiStorage,
            onAnalyticsEvent: () => {}
          })
        );

        const standaloneRoot = GUI.createStandaloneRoot(editorState, containerRef.current);
        stateRef.current = editorState;
        rootRef.current = standaloneRoot;
        setGuiLoaded(true);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Failed to initialize Scratch 3.0 Editor');
        }
      }
    }

    bootGui();

    return () => {
      cancelled = true;
      if (rootRef.current) {
        try {
          rootRef.current.unmount();
        } catch {
          // Ignore unmount warnings
        }
        rootRef.current = null;
      }
    };
  }, [mode]);

  // Re-render standalone GUI props whenever projectId, projectMeta, or auth session updates
  useEffect(() => {
    if (!guiLoaded || !rootRef.current) return;

    const effectiveId = projectId && projectId !== 'new' ? String(projectId) : '0';
    const isRealSavedProject = effectiveId !== '0';
    const isShared = Boolean(projectMeta?.isPublic);
    const displayUsername = currentUser
      ? userProfile?.username || (currentUser.displayName || 'Scratcher').replace(/\s+/g, '')
      : null;

    rootRef.current.render({
      basePath: '/',
      platform: 'WEB',
      isPlayerOnly: mode === 'player',
      projectId: effectiveId,
      projectTitle: projectMeta?.title || 'Untitled',
      canEditTitle: mode === 'editor' && (!isRealSavedProject || userOwnsProject),
      canSave: mode === 'editor' && Boolean(currentUser) && (!isRealSavedProject || userOwnsProject),
      canCreateNew: mode === 'editor' && Boolean(currentUser),
      canCreateCopy: mode === 'editor' && isRealSavedProject && Boolean(currentUser && userOwnsProject),
      canRemix: mode === 'editor' && isRealSavedProject && !userOwnsProject,
      canShare: mode === 'editor' && isRealSavedProject && userOwnsProject && !isShared,
      isShared,
      enableCommunity: mode === 'editor' && isRealSavedProject,
      backpackVisible: mode === 'editor',
      showSaveToComputer: true,
      authorUsername: projectMeta?.authorName || displayUsername || 'Scratcher',
      authorThumbnailUrl: projectMeta?.authorAvatar || userProfile?.avatarUrl || '/images/emoji/meow.png',
      username: displayUsername,
      userOwnsProject,
      accountMenuOptions: {
        canHaveSession: true,
        canRegister: false,
        canLogin: !currentUser,
        canLogout: Boolean(currentUser),
        avatarUrl: userProfile?.avatarUrl || currentUser?.photoURL || '/images/emoji/meow.png',
        myStuffUrl: '/mystuff',
        profileUrl: currentUser ? `/users/${currentUser.uid}` : undefined,
        menuItems: currentUser
          ? [
              {
                id: 'profile',
                label: 'Profile',
                onClick: () => latestPropsRef.current.onNavigate?.(`/users/${currentUser.uid}`)
              },
              {
                id: 'mystuff',
                label: 'My Stuff',
                onClick: () => latestPropsRef.current.onNavigate?.('/mystuff')
              },
              {
                id: 'explore',
                label: 'Explore Community',
                onClick: () => latestPropsRef.current.onNavigate?.('/explore')
              }
            ]
          : []
      },
      renderLogin: () => null,
      onToggleLoginOpen: () => {
        latestPropsRef.current.requireSignIn();
      },
      onClickLogin: () => {
        latestPropsRef.current.requireSignIn();
      },
      onLogOut: () => {
        latestPropsRef.current.handleSignOut();
      },
      onClickLogo: () => {
        latestPropsRef.current.onNavigate?.('/');
      },
      onSeeCommunity: () => {
        const curId = latestPropsRef.current.projectId;
        if (curId && curId !== '0') {
          latestPropsRef.current.onNavigate?.(`/projects/${curId}`);
        } else {
          latestPropsRef.current.onNavigate?.('/explore');
        }
      },
      onShare: () => {
        latestPropsRef.current.onShareProject?.();
      },
      onUpdateProjectId: (nextId) => {
        if (nextId && String(nextId) !== '0' && String(nextId) !== String(latestPropsRef.current.projectId)) {
          latestPropsRef.current.onProjectSavedId?.(String(nextId));
        }
      },
      onUpdateProjectTitle: (newTitle) => {
        const curId = latestPropsRef.current.projectId;
        if (
          curId &&
          String(curId) !== '0' &&
          latestPropsRef.current.userOwnsProject &&
          auth.currentUser &&
          newTitle &&
          newTitle !== latestPropsRef.current.projectMeta?.title
        ) {
          latestPropsRef.current.updateProjectRecord(String(curId), { title: newTitle }).catch(() => {});
        }
      },
      onUpdateProjectThumbnail: async (targetId, blob) => {
        if (targetId && String(targetId) !== '0' && latestPropsRef.current.userOwnsProject && auth.currentUser) {
          const dataUrl = await compressThumbnailBlob(blob);
          if (dataUrl) {
            latestPropsRef.current
              .updateProjectRecord(String(targetId), { thumbnailUrl: dataUrl })
              .catch(() => {});
          }
        }
      }
    });
  }, [
    guiLoaded,
    mode,
    projectId,
    projectMeta,
    currentUser,
    userProfile,
    userOwnsProject
  ]);

  if (loadError) {
    return (
      <div style={{ padding: 24, textAlign: 'center', fontWeight: 700 }}>
        <p>{loadError}</p>
        <button className="btn-scratch btn-blue" onClick={() => window.location.reload()}>
          Reload Editor
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={mode === 'player' ? 'scratch-gui-mount-player' : 'scratch-gui-mount-editor'}
    />
  );
}
