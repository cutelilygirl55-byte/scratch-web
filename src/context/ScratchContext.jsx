import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isEmbeddedIframe,
  normalizeLocalhostForAuth,
  OperationType,
  signInWithGooglePopup
} from '../firebase';

const ScratchContext = createContext(null);

export function ScratchProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [authBanner, setAuthBanner] = useState(null);
  const [classicBlueNav, setClassicBlueNav] = useState(false);

  const [publicProjects, setPublicProjects] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [studios, setStudios] = useState([]);
  const [newsItems, setNewsItems] = useState([]);
  const [myInteractions, setMyInteractions] = useState([]);
  const [myMessages, setMyMessages] = useState([]);

  useEffect(() => {
    normalizeLocalhostForAuth();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('classic-blue-nav', classicBlueNav);
  }, [classicBlueNav]);

  const refreshPublicCatalogHttp = useCallback(async () => {
    try {
      const res = await fetch('/api/public/catalog');
      if (!res.ok) return;
      const json = await res.json();
      setPublicProjects(json.projects || []);
      setStudios(json.studios || []);
      setNewsItems(json.news || []);
    } catch {
      // Ignore transient offline error
    }
  }, []);

  // Auth-scoped listeners (all client Firestore listeners gated strictly inside onAuthStateChanged)
  useEffect(() => {
    let unsubPub = null;
    let unsubStudios = null;
    let unsubNews = null;
    let unsubProfile = null;
    let unsubMine = null;
    let unsubInter = null;
    let unsubMsgs = null;

    const cleanupListeners = () => {
      unsubPub?.();
      unsubStudios?.();
      unsubNews?.();
      unsubProfile?.();
      unsubMine?.();
      unsubInter?.();
      unsubMsgs?.();
      unsubPub = null;
      unsubStudios = null;
      unsubNews = null;
      unsubProfile = null;
      unsubMine = null;
      unsubInter = null;
      unsubMsgs = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      cleanupListeners();
      setCurrentUser(user);
      setAuthReady(true);

      if (!user) {
        setUserProfile(null);
        setMyProjects([]);
        setMyInteractions([]);
        setMyMessages([]);
        refreshPublicCatalogHttp();
        return;
      }

      setAuthBanner(null);
      fetch('/api/health').catch(() => {});

      // Ensure user's public Scratcher profile document exists
      const profileRef = doc(db, 'users', user.uid);
      try {
        const existing = await getDoc(profileRef);
        if (!existing.exists()) {
          const nowIso = new Date().toISOString();
          const cleanUsername =
            (user.displayName || 'Scratcher').replace(/\s+/g, '').slice(0, 32) || 'Scratcher';
          await setDoc(profileRef, {
            uid: user.uid,
            username: cleanUsername,
            avatarUrl: (user.photoURL || '/images/emoji/meow.png').slice(0, 2048),
            bio: 'Hello! I love creating games, animations, and stories on Scratch!',
            workingOn: 'Exploring blocks and building my next Scratch project!',
            country: 'Worldwide',
            roleLabel: 'Scratcher',
            joinedAt: nowIso,
            updatedAt: nowIso
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }

      unsubPub = onSnapshot(
        query(collection(db, 'projects'), where('isPublic', '==', true)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
          setPublicProjects(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'projects')
      );

      unsubStudios = onSnapshot(
        collection(db, 'studios'),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => Number(b.followersCount || 0) - Number(a.followersCount || 0));
          setStudios(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'studios')
      );

      unsubNews = onSnapshot(
        collection(db, 'news'),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
          setNewsItems(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'news')
      );

      unsubProfile = onSnapshot(
        profileRef,
        (snap) => {
          if (snap.exists()) setUserProfile({ id: snap.id, ...snap.data() });
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`)
      );

      unsubMine = onSnapshot(
        query(collection(db, 'projects'), where('ownerId', '==', user.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
          setMyProjects(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'projects')
      );

      unsubInter = onSnapshot(
        query(collection(db, 'interactions'), where('ownerId', '==', user.uid)),
        (snap) => {
          setMyInteractions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'interactions')
      );

      unsubMsgs = onSnapshot(
        query(collection(db, 'messages'), where('recipientId', '==', user.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setMyMessages(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'messages')
      );
    });

    return () => {
      unsubAuth();
      cleanupListeners();
    };
  }, [refreshPublicCatalogHttp]);

  const requireSignIn = useCallback(async () => {
    if (auth.currentUser) return auth.currentUser;
    if (isEmbeddedIframe()) {
      setAuthBanner({
        message: 'Google Sign-In opens in a standalone browser tab rather than an embedded preview.',
        showStandaloneLink: true
      });
    }
    try {
      const user = await signInWithGooglePopup();
      setAuthBanner(null);
      return user;
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain' ||
        isEmbeddedIframe()
      ) {
        setAuthBanner({
          message:
            code === 'auth/unauthorized-domain'
              ? 'Sign-in domain is still propagating (wait ~60s and reload) or open in a full browser tab.'
              : 'Sign-in popup was blocked or closed. Open in a full browser tab to sign in with Google.',
          showStandaloneLink: true
        });
      } else {
        setAuthBanner({
          message: err?.message || 'Unable to sign in right now.',
          showStandaloneLink: true
        });
      }
      return null;
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
  }, []);

  const createProjectRecord = useCallback(
    async ({
      title = 'Untitled',
      projectJson,
      thumbnailUrl = '',
      isPublic = false,
      category = 'games',
      instructions = '',
      notesAndCredits = '',
      remixedFrom = null
    }) => {
      const user = await requireSignIn();
      if (!user) throw new Error('Sign-in required to save project');

      const nowIso = new Date().toISOString();
      const authorName = (
        userProfile?.username ||
        (user.displayName || 'Scratcher').replace(/\s+/g, '')
      ).slice(0, 80);
      const authorAvatar = (
        userProfile?.avatarUrl ||
        user.photoURL ||
        '/images/emoji/meow.png'
      ).slice(0, 2048);

      const payload = {
        title: String(title || 'Untitled').trim().slice(0, 120) || 'Untitled',
        instructions: String(instructions || '').slice(0, 4000),
        notesAndCredits: String(notesAndCredits || '').slice(0, 4000),
        category: ['all', 'animations', 'art', 'games', 'music', 'stories', 'tutorials'].includes(category)
          ? category
          : 'games',
        isPublic: Boolean(isPublic),
        isFeatured: false,
        ownerId: user.uid,
        authorName,
        authorAvatar,
        thumbnailUrl: String(thumbnailUrl || '').slice(0, 350000),
        projectJson: String(projectJson),
        remixedFromId: String(remixedFrom?.id || '').slice(0, 128),
        remixedFromTitle: String(remixedFrom?.title || '').slice(0, 120),
        remixedFromAuthor: String(remixedFrom?.authorName || '').slice(0, 80),
        viewsCount: 0,
        lovesCount: 0,
        favoritesCount: 0,
        remixCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso
      };

      try {
        const ref = await addDoc(collection(db, 'projects'), payload);
        if (remixedFrom?.id) {
          const token = await user.getIdToken();
          fetch(`/api/projects/${encodeURIComponent(remixedFrom.id)}/remix-notify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              remixProjectId: ref.id,
              remixTitle: payload.title,
              actorName: authorName,
              actorAvatar
            })
          }).catch(() => {});
        }
        return ref.id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'projects');
      }
    },
    [requireSignIn, userProfile]
  );

  const updateProjectRecord = useCallback(async (projectId, patch) => {
    if (!auth.currentUser) {
      const user = await requireSignIn();
      if (!user) throw new Error('Sign-in required');
    }
    const cleanPatch = { ...patch, updatedAt: new Date().toISOString() };
    if (typeof cleanPatch.title === 'string') {
      cleanPatch.title = cleanPatch.title.trim().slice(0, 120) || 'Untitled';
    }
    if (typeof cleanPatch.instructions === 'string') {
      cleanPatch.instructions = cleanPatch.instructions.slice(0, 4000);
    }
    if (typeof cleanPatch.notesAndCredits === 'string') {
      cleanPatch.notesAndCredits = cleanPatch.notesAndCredits.slice(0, 4000);
    }
    if (typeof cleanPatch.thumbnailUrl === 'string') {
      cleanPatch.thumbnailUrl = cleanPatch.thumbnailUrl.slice(0, 350000);
    }
    try {
      await updateDoc(doc(db, 'projects', projectId), cleanPatch);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `projects/${projectId}`);
    }
  }, [requireSignIn]);

  const deleteProjectRecord = useCallback(async (projectId) => {
    try {
      await deleteDoc(doc(db, 'projects', projectId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `projects/${projectId}`);
    }
  }, []);

  const createStudioRecord = useCallback(
    async ({ title = 'Untitled Studio', description = '', category = 'all', openToAll = true, thumbnailUrl = '' }) => {
      const user = await requireSignIn();
      if (!user) return null;
      const nowIso = new Date().toISOString();
      const hostName = (
        userProfile?.username ||
        (user.displayName || 'Scratcher').replace(/\s+/g, '')
      ).slice(0, 80);

      try {
        const ref = await addDoc(collection(db, 'studios'), {
          title: String(title || 'Untitled Studio').trim().slice(0, 120) || 'Untitled Studio',
          description: String(description || '').slice(0, 4000),
          category: String(category || 'all').slice(0, 30),
          thumbnailUrl: String(thumbnailUrl || '').slice(0, 250000),
          openToAll: Boolean(openToAll),
          isFeatured: false,
          ownerId: user.uid,
          hostName,
          projectIds: [],
          followersCount: 0,
          createdAt: nowIso,
          updatedAt: nowIso
        });
        return ref.id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'studios');
      }
    },
    [requireSignIn, userProfile]
  );

  const updateStudioRecord = useCallback(async (studioId, patch) => {
    try {
      await updateDoc(doc(db, 'studios', studioId), {
        ...patch,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `studios/${studioId}`);
    }
  }, []);

  const deleteStudioRecord = useCallback(async (studioId) => {
    try {
      await deleteDoc(doc(db, 'studios', studioId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `studios/${studioId}`);
    }
  }, []);

  const toggleInteraction = useCallback(
    async (kind, targetId) => {
      const user = await requireSignIn();
      if (!user) return null;
      const token = await user.getIdToken();
      const res = await fetch('/api/interact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          kind,
          targetId,
          actorName: userProfile?.username || user.displayName || 'Scratcher',
          actorAvatar: userProfile?.avatarUrl || user.photoURL || '/images/emoji/meow.png'
        })
      });
      return res.json();
    },
    [requireSignIn, userProfile]
  );

  const addProjectToStudio = useCallback(
    async (studioId, projectId, action = 'add') => {
      const user = await requireSignIn();
      if (!user) return null;
      const token = await user.getIdToken();
      const res = await fetch(`/api/studios/${encodeURIComponent(studioId)}/add-project`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          projectId,
          action,
          actorName: userProfile?.username || user.displayName || 'Scratcher',
          actorAvatar: userProfile?.avatarUrl || user.photoURL || '/images/emoji/meow.png'
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update studio');
      return json;
    },
    [requireSignIn, userProfile]
  );

  const postComment = useCallback(
    async ({ targetType, targetId, parentId = '', content }) => {
      const user = await requireSignIn();
      if (!user) return null;
      const clean = String(content || '').trim().slice(0, 500);
      if (!clean) return null;

      const authorName = (
        userProfile?.username ||
        (user.displayName || 'Scratcher').replace(/\s+/g, '')
      ).slice(0, 80);
      const authorAvatar = (
        userProfile?.avatarUrl ||
        user.photoURL ||
        '/images/emoji/meow.png'
      ).slice(0, 2048);

      try {
        const ref = await addDoc(collection(db, 'comments'), {
          targetType,
          targetId: String(targetId).slice(0, 128),
          parentId: String(parentId || '').slice(0, 128),
          content: clean,
          ownerId: user.uid,
          authorName,
          authorAvatar,
          createdAt: new Date().toISOString()
        });
        const token = await user.getIdToken();
        fetch('/api/comments/notify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ commentId: ref.id })
        }).catch(() => {});
        return ref.id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'comments');
      }
    },
    [requireSignIn, userProfile]
  );

  const deleteComment = useCallback(async (commentId) => {
    try {
      await deleteDoc(doc(db, 'comments', commentId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `comments/${commentId}`);
    }
  }, []);

  const markAllMessagesRead = useCallback(async () => {
    const unread = myMessages.filter((m) => !m.read);
    await Promise.all(
      unread.map((m) =>
        updateDoc(doc(db, 'messages', m.id), { read: true }).catch((err) =>
          handleFirestoreError(err, OperationType.UPDATE, `messages/${m.id}`)
        )
      )
    );
  }, [myMessages]);

  const updateMyProfile = useCallback(async (patch) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    try {
      await updateDoc(doc(db, 'users', uid), {
        ...patch,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }, []);

  const unreadMessageCount = myMessages.filter((m) => !m.read).length;

  const hasInteraction = useCallback(
    (kind, targetId) => myInteractions.some((i) => i.kind === kind && i.targetId === targetId),
    [myInteractions]
  );

  return (
    <ScratchContext.Provider
      value={{
        currentUser,
        authReady,
        userProfile,
        authBanner,
        setAuthBanner,
        classicBlueNav,
        setClassicBlueNav,
        publicProjects,
        myProjects,
        studios,
        newsItems,
        myInteractions,
        myMessages,
        unreadMessageCount,
        hasInteraction,
        requireSignIn,
        handleSignOut,
        createProjectRecord,
        updateProjectRecord,
        deleteProjectRecord,
        createStudioRecord,
        updateStudioRecord,
        deleteStudioRecord,
        toggleInteraction,
        addProjectToStudio,
        postComment,
        deleteComment,
        markAllMessagesRead,
        updateMyProfile
      }}
    >
      {children}
    </ScratchContext.Provider>
  );
}

export function useScratch() {
  return useContext(ScratchContext);
}
