import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useScratch } from '../context/ScratchContext';

export default function MyStuffPage() {
  const {
    currentUser,
    requireSignIn,
    myProjects,
    studios,
    updateProjectRecord,
    deleteProjectRecord,
    createStudioRecord,
    deleteStudioRecord
  } = useScratch();

  const navigate = useNavigate();
  const [tab, setTab] = useState('all'); // 'all' | 'shared' | 'unshared' | 'studios'
  const [showNewStudio, setShowNewStudio] = useState(false);
  const [studioTitle, setStudioTitle] = useState('');
  const [studioDesc, setStudioDesc] = useState('');

  if (!currentUser) {
    return (
      <div className="scratch-container" style={{ textAlign: 'center', padding: '56px 16px' }}>
        <img src="/images/create_a_project.svg" alt="" style={{ height: 90, marginBottom: 14 }} />
        <h1>My Stuff</h1>
        <p style={{ fontWeight: 700, maxWidth: 480, margin: '0 auto 22px' }}>
          Sign in to manage all your saved Scratch 3.0 projects, shared creations, remixes, and curated studios!
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
          <button type="button" className="btn-scratch btn-blue" onClick={requireSignIn}>
            Sign in with Google
          </button>
          <Link to="/projects/editor" className="btn-scratch btn-orange">
            Open Editor Now
          </Link>
        </div>
      </div>
    );
  }

  const sharedProjects = myProjects.filter((p) => p.isPublic);
  const unsharedProjects = myProjects.filter((p) => !p.isPublic);
  const myStudios = studios.filter((s) => s.ownerId === currentUser.uid);

  const visibleProjects =
    tab === 'shared' ? sharedProjects : tab === 'unshared' ? unsharedProjects : myProjects;

  async function handleCreateStudio(e) {
    e.preventDefault();
    const id = await createStudioRecord({
      title: studioTitle || 'Untitled Studio',
      description: studioDesc,
      openToAll: true
    });
    if (id) {
      setShowNewStudio(false);
      setStudioTitle('');
      setStudioDesc('');
      navigate(`/studios/${id}`);
    }
  }

  return (
    <div className="scratch-container">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20
        }}
      >
        <h1 style={{ margin: 0, fontSize: '1.85rem', color: 'var(--scratch-heading)' }}>
          My Stuff
        </h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/projects/editor" className="btn-scratch btn-blue">
            + New Project
          </Link>
          <button
            type="button"
            className="btn-scratch btn-purple"
            onClick={() => setShowNewStudio(true)}
          >
            + New Studio
          </button>
        </div>
      </div>

      <div className="mystuff-grid">
        <aside className="mystuff-sidebar">
          <button
            type="button"
            className={`mystuff-tab-btn ${tab === 'all' ? 'active' : ''}`}
            onClick={() => setTab('all')}
          >
            <span>All Projects</span>
            <span>({myProjects.length})</span>
          </button>
          <button
            type="button"
            className={`mystuff-tab-btn ${tab === 'shared' ? 'active' : ''}`}
            onClick={() => setTab('shared')}
          >
            <span>Shared Projects</span>
            <span>({sharedProjects.length})</span>
          </button>
          <button
            type="button"
            className={`mystuff-tab-btn ${tab === 'unshared' ? 'active' : ''}`}
            onClick={() => setTab('unshared')}
          >
            <span>Unshared Projects</span>
            <span>({unsharedProjects.length})</span>
          </button>
          <button
            type="button"
            className={`mystuff-tab-btn ${tab === 'studios' ? 'active' : ''}`}
            onClick={() => setTab('studios')}
          >
            <span>My Studios</span>
            <span>({myStudios.length})</span>
          </button>
        </aside>

        <div className="scratch-box" style={{ marginBottom: 0 }}>
          {tab === 'studios' ? (
            myStudios.length === 0 ? (
              <div className="scratch-box-body" style={{ textAlign: 'center', padding: 40 }}>
                <p style={{ fontWeight: 800 }}>You haven&apos;t created any studios yet.</p>
                <button
                  type="button"
                  className="btn-scratch btn-purple"
                  onClick={() => setShowNewStudio(true)}
                >
                  + Create Your First Studio
                </button>
              </div>
            ) : (
              myStudios.map((s) => (
                <div key={s.id} className="mystuff-item-row">
                  <img
                    src={s.thumbnailUrl || '/svgs/studio.svg'}
                    alt={s.title}
                    className="mystuff-thumb"
                  />
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <Link to={`/studios/${s.id}`} style={{ fontWeight: 900, fontSize: '1.1rem' }}>
                      {s.title}
                    </Link>
                    <div style={{ fontSize: '0.84rem', color: 'var(--scratch-muted)', fontWeight: 700, marginTop: 4 }}>
                      {(s.projectIds || []).length} projects &middot; {s.followersCount || 0} followers
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link to={`/studios/${s.id}`} className="btn-scratch btn-blue">
                      Open Studio
                    </Link>
                    <button
                      type="button"
                      className="btn-scratch btn-outline"
                      style={{ color: 'var(--scratch-red)' }}
                      onClick={() => deleteStudioRecord(s.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )
          ) : visibleProjects.length === 0 ? (
            <div className="scratch-box-body" style={{ textAlign: 'center', padding: 44 }}>
              <p style={{ fontWeight: 800, marginBottom: 16 }}>
                No projects in this folder yet — click &quot;+ New Project&quot; to start creating in Scratch 3.0!
              </p>
              <Link to="/projects/editor" className="btn-scratch btn-blue">
                + New Project
              </Link>
            </div>
          ) : (
            visibleProjects.map((p) => (
              <div key={p.id} className="mystuff-item-row">
                <Link to={`/projects/${p.id}`}>
                  <img
                    src={p.thumbnailUrl || '/images/scratch-og.png'}
                    alt={p.title}
                    className="mystuff-thumb"
                  />
                </Link>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <Link to={`/projects/${p.id}`} style={{ fontWeight: 900, fontSize: '1.1rem' }}>
                    {p.title}
                  </Link>
                  <div style={{ fontSize: '0.83rem', color: 'var(--scratch-muted)', fontWeight: 700, marginTop: 4 }}>
                    {p.isPublic ? 'Shared publicly' : 'Unshared draft'} &middot; Last modified:{' '}
                    {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : 'Today'}
                  </div>
                  <div className="project-card-stats" style={{ marginTop: 8 }}>
                    <span>
                      <img src="/svgs/project/views-gray.svg" alt="Views" /> {p.viewsCount || 0}
                    </span>
                    <span>
                      <img src="/svgs/project/love-red.svg" alt="Loves" /> {p.lovesCount || 0}
                    </span>
                    <span>
                      <img src="/svgs/project/fav-yellow.svg" alt="Favorites" /> {p.favoritesCount || 0}
                    </span>
                    <span>
                      <img src="/svgs/project/remix-gray.svg" alt="Remixes" /> {p.remixCount || 0}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Link to={`/projects/${p.id}/editor`} className="btn-scratch btn-blue">
                    See inside
                  </Link>
                  <button
                    type="button"
                    className={`btn-scratch ${p.isPublic ? 'btn-outline' : 'btn-orange'}`}
                    onClick={() => updateProjectRecord(p.id, { isPublic: !p.isPublic })}
                  >
                    {p.isPublic ? 'Unshare' : 'Share'}
                  </button>
                  <button
                    type="button"
                    className="btn-scratch btn-outline"
                    style={{ color: 'var(--scratch-red)' }}
                    onClick={() => deleteProjectRecord(p.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showNewStudio && (
        <div className="modal-backdrop" onClick={() => setShowNewStudio(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card-header">
              <h3>Create a New Studio</h3>
              <button
                type="button"
                className="btn-scratch"
                style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 10px' }}
                onClick={() => setShowNewStudio(false)}
              >
                Close
              </button>
            </div>
            <form className="modal-card-body" onSubmit={handleCreateStudio}>
              <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>Studio Title</label>
              <input
                type="text"
                required
                maxLength={120}
                placeholder="e.g. Platformer Games Showcase"
                value={studioTitle}
                onChange={(e) => setStudioTitle(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 6,
                  border: '1px solid var(--scratch-border)',
                  marginBottom: 14
                }}
              />
              <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }}>Description</label>
              <textarea
                className="notes-textarea"
                maxLength={4000}
                placeholder="Invite Scratchers to share projects around a theme!"
                value={studioDesc}
                onChange={(e) => setStudioDesc(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="btn-scratch btn-outline"
                  onClick={() => setShowNewStudio(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-scratch btn-purple">
                  Create Studio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
