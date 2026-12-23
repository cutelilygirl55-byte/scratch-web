import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useScratch } from '../context/ScratchContext';
import { ProjectCard } from '../components/Cards';
import CommentsSection from '../components/CommentsSection';

export default function StudioPage() {
  const { id } = useParams();
  const {
    currentUser,
    publicProjects,
    myProjects,
    hasInteraction,
    toggleInteraction,
    updateStudioRecord,
    addProjectToStudio
  } = useScratch();

  const [studio, setStudio] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState('projects');
  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [selectedAddId, setSelectedAddId] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!id) return;
    if (!currentUser) {
      let mounted = true;
      fetch(`/api/public/studios/${encodeURIComponent(id)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!mounted) return;
          if (!d) {
            setNotFound(true);
            return;
          }
          setStudio(d);
          setTitleDraft(d.title || '');
          setDescDraft(d.description || '');
        })
        .catch(() => {
          if (mounted) setNotFound(true);
        });
      return () => {
        mounted = false;
      };
    }

    const unsub = onSnapshot(
      doc(db, 'studios', id),
      (snap) => {
        if (!snap.exists()) {
          setNotFound(true);
          return;
        }
        const d = { id: snap.id, ...snap.data() };
        setStudio(d);
        setTitleDraft(d.title || '');
        setDescDraft(d.description || '');
      },
      () => setNotFound(true)
    );
    return () => unsub();
  }, [id, currentUser]);

  if (notFound) {
    return (
      <div className="scratch-container" style={{ textAlign: 'center', padding: 48 }}>
        <img src="/images/404-giga.png" alt="404" style={{ maxWidth: 200 }} />
        <h1>Studio not found</h1>
        <Link to="/explore?tab=studios" className="btn-scratch btn-blue">
          Browse Studios
        </Link>
      </div>
    );
  }

  if (!studio) {
    return (
      <div className="scratch-container" style={{ textAlign: 'center', padding: 48, fontWeight: 800 }}>
        Loading Studio...
      </div>
    );
  }

  const isHost = Boolean(currentUser && studio.ownerId === currentUser.uid);
  const following = hasInteraction('follow_studio', studio.id);
  const studioProjects = publicProjects.filter((p) => (studio.projectIds || []).includes(p.id));
  const mySharedProjects = myProjects.filter(
    (p) => p.isPublic && !(studio.projectIds || []).includes(p.id)
  );
  const canSubmitProjects = Boolean(isHost || studio.openToAll);

  async function handleAddSelected(e) {
    e.preventDefault();
    if (!selectedAddId) return;
    try {
      setFeedback('');
      await addProjectToStudio(studio.id, selectedAddId, 'add');
      setSelectedAddId('');
      setFeedback('Project added to studio!');
    } catch (err) {
      setFeedback(err.message);
    }
  }

  return (
    <div className="scratch-container">
      <div className="profile-header-card">
        <div className="profile-top-row">
          <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <img
              src={studio.thumbnailUrl || '/svgs/studio.svg'}
              alt={studio.title}
              style={{
                width: 140,
                height: 105,
                objectFit: 'cover',
                borderRadius: 10,
                border: '1px solid var(--scratch-border)',
                background: '#eef3fb'
              }}
            />
            <div>
              {isHost ? (
                <input
                  type="text"
                  className="preview-title-input"
                  value={titleDraft}
                  maxLength={120}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={() => {
                    if (titleDraft.trim() && titleDraft !== studio.title) {
                      updateStudioRecord(studio.id, { title: titleDraft.trim() });
                    }
                  }}
                />
              ) : (
                <h1 style={{ margin: '0 0 6px', fontSize: '1.65rem', color: 'var(--scratch-heading)' }}>
                  {studio.title}
                </h1>
              )}
              <div style={{ fontWeight: 700, color: 'var(--scratch-muted)', fontSize: '0.92rem' }}>
                Hosted by <Link to={`/users/${studio.ownerId}`}>{studio.hostName}</Link> &middot;{' '}
                {studio.followersCount || 0} followers &middot;{' '}
                {studio.openToAll ? 'Anyone can add projects' : 'Curated by host'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {isHost && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={Boolean(studio.openToAll)}
                  onChange={(e) => updateStudioRecord(studio.id, { openToAll: e.target.checked })}
                />
                Allow anyone to add projects
              </label>
            )}
            <button
              type="button"
              className={`btn-scratch ${following ? 'btn-outline' : 'btn-blue'}`}
              onClick={() => toggleInteraction('follow_studio', studio.id)}
            >
              {following ? 'Following Studio' : 'Follow Studio'}
            </button>
          </div>
        </div>

        {isHost ? (
          <textarea
            className="notes-textarea"
            style={{ minHeight: 82 }}
            value={descDraft}
            maxLength={4000}
            placeholder="Describe what this studio is all about..."
            onChange={(e) => setDescDraft(e.target.value)}
            onBlur={() => {
              if (descDraft !== studio.description) {
                updateStudioRecord(studio.id, { description: descDraft });
              }
            }}
          />
        ) : (
          <div className="notes-box" style={{ minHeight: 'auto' }}>
            {studio.description || 'Welcome to our Scratch studio!'}
          </div>
        )}
      </div>

      <div className="tab-pills" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={`pill-btn ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          Projects ({studioProjects.length})
        </button>
        <button
          type="button"
          className={`pill-btn ${activeTab === 'comments' ? 'active' : ''}`}
          onClick={() => setActiveTab('comments')}
        >
          Comments
        </button>
        <button
          type="button"
          className={`pill-btn ${activeTab === 'curators' ? 'active' : ''}`}
          onClick={() => setActiveTab('curators')}
        >
          Curators
        </button>
      </div>

      {activeTab === 'projects' && (
        <>
          {canSubmitProjects && (
            <div className="scratch-box">
              <div className="scratch-box-body" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <strong style={{ color: 'var(--scratch-heading)' }}>Add a Shared Project:</strong>
                {currentUser ? (
                  mySharedProjects.length > 0 ? (
                    <form onSubmit={handleAddSelected} style={{ display: 'flex', gap: 8, flex: 1 }}>
                      <select
                        value={selectedAddId}
                        onChange={(e) => setSelectedAddId(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '8px 12px',
                          borderRadius: 6,
                          border: '1px solid var(--scratch-border)',
                          fontWeight: 700
                        }}
                      >
                        <option value="">Choose one of your shared projects...</option>
                        {mySharedProjects.map((mp) => (
                          <option key={mp.id} value={mp.id}>
                            {mp.title}
                          </option>
                        ))}
                      </select>
                      <button type="submit" className="btn-scratch btn-green" disabled={!selectedAddId}>
                        + Add to Studio
                      </button>
                    </form>
                  ) : (
                    <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                      Create and Share a project first in{' '}
                      <Link to="/projects/editor">Scratch Editor</Link> to add it here!
                    </span>
                  )
                ) : (
                  <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                    Sign in to add your shared projects to this studio!
                  </span>
                )}
                {feedback && (
                  <span style={{ fontWeight: 800, color: 'var(--scratch-green)' }}>{feedback}</span>
                )}
              </div>
            </div>
          )}

          {studioProjects.length === 0 ? (
            <div className="scratch-box">
              <div className="scratch-box-body" style={{ textAlign: 'center', padding: 36 }}>
                <img
                  src="/images/studios/empty-state-image.svg"
                  alt="Empty studio"
                  style={{ maxWidth: 180, marginBottom: 12 }}
                />
                <p style={{ fontWeight: 800 }}>No projects in this studio yet.</p>
              </div>
            </div>
          ) : (
            <div className="cards-row">
              {studioProjects.map((p) => (
                <div key={p.id} style={{ position: 'relative' }}>
                  <ProjectCard project={p} />
                  {(isHost || (currentUser && p.ownerId === currentUser.uid)) && (
                    <button
                      type="button"
                      onClick={() => addProjectToStudio(studio.id, p.id, 'remove')}
                      title="Remove from studio"
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        background: 'rgba(15,23,42,0.75)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        padding: '3px 8px',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'comments' && <CommentsSection targetType="studio" targetId={studio.id} />}

      {activeTab === 'curators' && (
        <div className="scratch-box">
          <div className="scratch-box-header">
            <h3>Studio Host &amp; Contributors</h3>
          </div>
          <div className="scratch-box-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src="/images/emoji/meow.png"
                alt={studio.hostName}
                className="project-card-avatar"
                style={{ width: 48, height: 48 }}
              />
              <div>
                <Link to={`/users/${studio.ownerId}`} style={{ fontWeight: 900, fontSize: '1.05rem' }}>
                  {studio.hostName}
                </Link>
                <div style={{ fontSize: '0.84rem', color: 'var(--scratch-muted)', fontWeight: 700 }}>
                  Studio Host
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
