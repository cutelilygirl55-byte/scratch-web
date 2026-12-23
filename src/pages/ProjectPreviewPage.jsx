import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useScratch } from '../context/ScratchContext';
import ScratchGuiHost from '../components/ScratchGuiHost';
import CommentsSection from '../components/CommentsSection';
import { ProjectCard, StudioCard } from '../components/Cards';

export default function ProjectPreviewPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    currentUser,
    authReady,
    publicProjects,
    studios,
    hasInteraction,
    toggleInteraction,
    createProjectRecord,
    updateProjectRecord,
    addProjectToStudio
  } = useScratch();

  const [project, setProject] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [instructionsDraft, setInstructionsDraft] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [studioMsg, setStudioMsg] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [remixing, setRemixing] = useState(false);

  const isOwner = Boolean(currentUser && project && project.ownerId === currentUser.uid);

  useEffect(() => {
    if (!authReady || !id) return;
    setNotFound(false);
    if (!currentUser) {
      let mounted = true;
      fetch(`/api/public/projects/${encodeURIComponent(id)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!mounted) return;
          if (!d) {
            setProject(null);
            setNotFound(true);
            return;
          }
          setProject(d);
          setTitleDraft(d.title || 'Untitled');
          setInstructionsDraft(d.instructions || '');
          setNotesDraft(d.notesAndCredits || '');
        })
        .catch(() => {
          if (mounted) setNotFound(true);
        });
      return () => {
        mounted = false;
      };
    }

    const unsub = onSnapshot(
      doc(db, 'projects', id),
      (snap) => {
        if (!snap.exists()) {
          setProject(null);
          setNotFound(true);
          return;
        }
        const d = { id: snap.id, ...snap.data() };
        setProject(d);
        setTitleDraft(d.title || 'Untitled');
        setInstructionsDraft(d.instructions || '');
        setNotesDraft(d.notesAndCredits || '');
      },
      () => {
        setProject(null);
        setNotFound(true);
      }
    );
    return () => unsub();
  }, [id, currentUser, authReady]);

  useEffect(() => {
    if (!id || !project?.isPublic) return;
    fetch(`/api/projects/${encodeURIComponent(id)}/view`, { method: 'POST' }).catch(() => {});
  }, [id, project?.isPublic]);

  async function handleSaveField(field, value) {
    if (!isOwner || !project) return;
    if (project[field] === value) return;
    await updateProjectRecord(project.id, { [field]: value });
  }

  async function handleShareToggle(nextPublic) {
    if (!isOwner || !project) return;
    await updateProjectRecord(project.id, { isPublic: nextPublic });
  }

  async function handleRemixClick() {
    if (!project || remixing) return;
    setRemixing(true);
    try {
      const newId = await createProjectRecord({
        title: `${project.title} remix`,
        projectJson: project.projectJson,
        thumbnailUrl: project.thumbnailUrl,
        isPublic: false,
        category: project.category || 'games',
        instructions: project.instructions || '',
        notesAndCredits: `Thanks to @${project.authorName} for the original project "${project.title}"!`,
        remixedFrom: project
      });
      if (newId) {
        navigate(`/projects/${newId}/editor`);
      }
    } catch {
      // Sign-in cancelled
    } finally {
      setRemixing(false);
    }
  }

  async function handleAddStudio(studioId) {
    try {
      setStudioMsg('');
      const res = await addProjectToStudio(studioId, project.id, 'add');
      if (res?.alreadyAdded) {
        setStudioMsg('Already in that studio!');
      } else if (res?.ok) {
        setStudioMsg('Added to studio!');
      }
    } catch (err) {
      setStudioMsg(err.message || 'Could not add to studio');
    }
  }

  if (notFound) {
    return (
      <div className="scratch-container" style={{ textAlign: 'center', padding: '56px 16px' }}>
        <img src="/images/404-giga.png" alt="Whoops!" style={{ maxWidth: 220, marginBottom: 16 }} />
        <h1>Whoops! Our server is Scratch&apos;ing its head</h1>
        <p style={{ fontWeight: 700, marginBottom: 20 }}>
          We couldn&apos;t find this project — it may be unshared or deleted by its creator.
        </p>
        <Link to="/explore" className="btn-scratch btn-blue">
          Explore Shared Projects
        </Link>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="scratch-container" style={{ textAlign: 'center', padding: '64px 16px', fontWeight: 800 }}>
        Loading Scratch project...
      </div>
    );
  }

  const loved = hasInteraction('love', project.id);
  const favorited = hasInteraction('favorite', project.id);
  const remixesOfThis = publicProjects.filter((p) => p.remixedFromId === project.id);
  const studiosContaining = studios.filter((s) => (s.projectIds || []).includes(project.id));
  const eligibleStudios = studios.filter(
    (s) => s.openToAll || (currentUser && s.ownerId === currentUser.uid)
  );
  const shareUrl = typeof window !== 'undefined' ? window.location.href.split('?')[0] : '';

  return (
    <div className="scratch-container">
      {searchParams.get('shared') === '1' && project.isPublic && (
        <div className="shared-toast-banner">
          Congratulations on sharing your project! Other Scratchers can now try it, give comments, and remix it.
        </div>
      )}

      {!project.isPublic && isOwner && (
        <div className="unshared-banner">
          <span>
            This project is not shared — so only you can see it. Click Share to let everyone see it!
          </span>
          <button
            type="button"
            id="preview-share-btn"
            className="btn-scratch btn-orange"
            onClick={() => handleShareToggle(true)}
          >
            <img src="/svgs/project/share-white.svg" alt="" />
            <span>Share</span>
          </button>
        </div>
      )}

      <div className="preview-header-row">
        <div className="preview-author-block">
          <Link to={`/users/${project.ownerId}`}>
            <img
              src={project.authorAvatar || '/images/emoji/meow.png'}
              alt={project.authorName}
              className="preview-author-avatar"
            />
          </Link>
          <div>
            {isOwner ? (
              <input
                type="text"
                className="preview-title-input"
                maxLength={120}
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={() => handleSaveField('title', titleDraft)}
                aria-label="Project title"
              />
            ) : (
              <h1 className="preview-title-heading">{project.title}</h1>
            )}
            <div className="preview-byline">
              by <Link to={`/users/${project.ownerId}`}>{project.authorName}</Link>
              {isOwner && (
                <>
                  {' '}
                  &middot; Category:{' '}
                  <select
                    value={project.category || 'games'}
                    onChange={(e) => handleSaveField('category', e.target.value)}
                    style={{
                      borderRadius: 6,
                      border: '1px solid var(--scratch-border)',
                      padding: '2px 8px',
                      fontWeight: 700
                    }}
                  >
                    <option value="games">Games</option>
                    <option value="animations">Animations</option>
                    <option value="art">Art</option>
                    <option value="music">Music</option>
                    <option value="stories">Stories</option>
                    <option value="tutorials">Tutorials</option>
                  </select>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="preview-header-buttons">
          {!isOwner && (
            <button
              type="button"
              id="preview-remix-btn"
              className="btn-scratch btn-green"
              onClick={handleRemixClick}
              disabled={remixing}
            >
              <img src="/svgs/project/remix-white.svg" alt="" />
              <span>{remixing ? 'Remixing...' : 'Remix'}</span>
            </button>
          )}
          <Link
            to={`/projects/${project.id}/editor`}
            id="preview-see-inside-btn"
            className="btn-scratch btn-blue"
          >
            <img src="/svgs/project/see-inside-white.svg" alt="" />
            <span>See inside</span>
          </Link>
          {isOwner && project.isPublic && (
            <button
              type="button"
              className="btn-scratch btn-outline"
              onClick={() => handleShareToggle(false)}
            >
              Unshare
            </button>
          )}
        </div>
      </div>

      <div className="preview-stage-grid">
        <div>
          <ScratchGuiHost
            mode="player"
            projectId={project.id}
            projectMeta={project}
            onNavigate={(to) => navigate(to)}
          />

          <div className="preview-subactions-bar">
            <div className="stat-buttons">
              <button
                type="button"
                id="project-love-btn"
                className={`stat-pill-btn ${loved ? 'loved' : ''}`}
                onClick={() => toggleInteraction('love', project.id)}
                title="Love this project"
              >
                <img
                  src={loved ? '/svgs/project/love-red.svg' : '/svgs/project/love-gray.svg'}
                  alt="Love"
                />
                <span>{project.lovesCount || 0}</span>
              </button>

              <button
                type="button"
                id="project-fav-btn"
                className={`stat-pill-btn ${favorited ? 'favorited' : ''}`}
                onClick={() => toggleInteraction('favorite', project.id)}
                title="Favorite this project"
              >
                <img
                  src={favorited ? '/svgs/project/fav-yellow.svg' : '/svgs/project/fav-gray.svg'}
                  alt="Favorite"
                />
                <span>{project.favoritesCount || 0}</span>
              </button>

              <span className="stat-static" title="Remixes">
                <img src="/svgs/project/remix-gray.svg" alt="Remixes" />
                <span>{project.remixCount || 0}</span>
              </span>

              <span className="stat-static" title="Views">
                <img src="/svgs/project/views-gray.svg" alt="Views" />
                <span>{project.viewsCount || 0}</span>
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {project.isPublic && (
                <button
                  type="button"
                  className="btn-scratch btn-purple"
                  style={{ padding: '7px 13px', fontSize: '0.84rem' }}
                  onClick={() => {
                    setStudioMsg('');
                    setShowStudioModal(true);
                  }}
                >
                  <img src="/svgs/project/studio-add-white.svg" alt="" />
                  <span>Add to Studio</span>
                </button>
              )}
              <button
                type="button"
                className="btn-scratch btn-blue"
                style={{ padding: '7px 13px', fontSize: '0.84rem' }}
                onClick={() => {
                  setCopiedMsg(false);
                  setShowCopyModal(true);
                }}
              >
                <img src="/svgs/project/copy-link-white.svg" alt="" />
                <span>Copy Link</span>
              </button>
            </div>
          </div>
        </div>

        <div className="preview-notes-col">
          {project.remixedFromId && (
            <div className="remix-credit-box">
              <img src="/svgs/project/remix-gray.svg" alt="" />
              <span>
                Thanks to <strong>{project.remixedFromAuthor || 'Scratcher'}</strong> for the original project{' '}
                <Link to={`/projects/${project.remixedFromId}`}>
                  {project.remixedFromTitle || 'Original Project'}
                </Link>
                .
              </span>
            </div>
          )}

          <div className="notes-panel">
            <label htmlFor="project-instructions-box">Instructions</label>
            {isOwner ? (
              <textarea
                id="project-instructions-box"
                className="notes-textarea"
                maxLength={4000}
                placeholder="Tell other Scratchers how to use your project (for example, which keys to press)..."
                value={instructionsDraft}
                onChange={(e) => setInstructionsDraft(e.target.value)}
                onBlur={() => handleSaveField('instructions', instructionsDraft)}
              />
            ) : (
              <div className="notes-box">
                {project.instructions || 'Click the Green Flag above the stage to start!'}
              </div>
            )}
          </div>

          <div className="notes-panel">
            <label htmlFor="project-notes-box">Notes and Credits</label>
            {isOwner ? (
              <textarea
                id="project-notes-box"
                className="notes-textarea"
                maxLength={4000}
                placeholder="How did you make this project? Did you use ideas, scripts, or artwork from other people? Thank them here!"
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                onBlur={() => handleSaveField('notesAndCredits', notesDraft)}
              />
            ) : (
              <div className="notes-box">
                {project.notesAndCredits || 'Made with Scratch 3.0!'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Comments */}
      <CommentsSection targetType="project" targetId={project.id} />

      {/* Remixes & Studios rows */}
      {remixesOfThis.length > 0 && (
        <section className="scratch-box" style={{ marginTop: 24 }}>
          <div className="scratch-box-header">
            <h3>Remixes ({remixesOfThis.length})</h3>
          </div>
          <div className="scratch-box-body">
            <div className="cards-row">
              {remixesOfThis.slice(0, 5).map((r) => (
                <ProjectCard key={r.id} project={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      {studiosContaining.length > 0 && (
        <section className="scratch-box" style={{ marginTop: 24 }}>
          <div className="scratch-box-header">
            <h3>Studios ({studiosContaining.length})</h3>
          </div>
          <div className="scratch-box-body">
            <div className="cards-row">
              {studiosContaining.slice(0, 4).map((s) => (
                <StudioCard key={s.id} studio={s} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Add to Studio Modal */}
      {showStudioModal && (
        <div className="modal-backdrop" onClick={() => setShowStudioModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card-header">
              <h3>Add to Studio</h3>
              <button
                type="button"
                className="btn-scratch"
                style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 10px' }}
                onClick={() => setShowStudioModal(false)}
              >
                Close
              </button>
            </div>
            <div className="modal-card-body">
              {studioMsg && (
                <p style={{ fontWeight: 800, color: 'var(--scratch-green)', marginTop: 0 }}>
                  {studioMsg}
                </p>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 320, overflowY: 'auto' }}>
                {eligibleStudios.map((s) => {
                  const already = (s.projectIds || []).includes(project.id);
                  return (
                    <div
                      key={s.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        border: '1px solid var(--scratch-border)',
                        borderRadius: 8
                      }}
                    >
                      <div>
                        <strong style={{ display: 'block', color: 'var(--scratch-heading)' }}>
                          {s.title}
                        </strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--scratch-muted)' }}>
                          Hosted by {s.hostName}
                        </span>
                      </div>
                      <button
                        type="button"
                        className={`btn-scratch ${already ? 'btn-green' : 'btn-blue'}`}
                        style={{ padding: '6px 14px' }}
                        onClick={() => handleAddStudio(s.id)}
                        disabled={already}
                      >
                        {already ? 'Added' : '+ Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Copy Link Modal */}
      {showCopyModal && (
        <div className="modal-backdrop" onClick={() => setShowCopyModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card-header">
              <h3>Share Project Link</h3>
              <button
                type="button"
                className="btn-scratch"
                style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 10px' }}
                onClick={() => setShowCopyModal(false)}
              >
                Close
              </button>
            </div>
            <div className="modal-card-body">
              <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>Link</label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  style={{
                    flex: 1,
                    padding: '9px 12px',
                    borderRadius: 6,
                    border: '1px solid var(--scratch-border)'
                  }}
                />
                <button
                  type="button"
                  className="btn-scratch btn-blue"
                  onClick={() => {
                    navigator.clipboard?.writeText(shareUrl);
                    setCopiedMsg(true);
                  }}
                >
                  {copiedMsg ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
