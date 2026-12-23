import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useScratch } from '../context/ScratchContext';
import { ProjectCard, StudioCard } from '../components/Cards';
import CommentsSection from '../components/CommentsSection';

const AVATAR_PRESETS = [
  '/images/emoji/meow.png',
  '/images/emoji/cool-cat.png',
  '/images/emoji/rainbow-cat.png',
  '/images/emoji/gobo.png',
  '/images/emoji/love-it-cat.png',
  '/images/emoji/pizza-cat.png',
  '/images/emoji/waffle.png'
];

export function ProfilePage() {
  const { id } = useParams();
  const {
    currentUser,
    publicProjects,
    studios,
    hasInteraction,
    toggleInteraction,
    updateMyProfile
  } = useScratch();

  const [profile, setProfile] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [favIds, setFavIds] = useState([]);
  const [usernameDraft, setUsernameDraft] = useState('');
  const [bioDraft, setBioDraft] = useState('');
  const [workingDraft, setWorkingDraft] = useState('');
  const [countryDraft, setCountryDraft] = useState('');

  const isMe = Boolean(currentUser && currentUser.uid === id);

  useEffect(() => {
    if (!id) return;
    setNotFound(false);

    if (!currentUser) {
      let mounted = true;
      fetch(`/api/public/users/${encodeURIComponent(id)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (!mounted) return;
          if (!json?.profile) {
            setNotFound(true);
            return;
          }
          const d = json.profile;
          setProfile(d);
          setFavIds(json.favoriteIds || []);
          setUsernameDraft(d.username || 'Scratcher');
          setBioDraft(d.bio || '');
          setWorkingDraft(d.workingOn || '');
          setCountryDraft(d.country || 'Worldwide');
        })
        .catch(() => {
          if (mounted) setNotFound(true);
        });
      return () => {
        mounted = false;
      };
    }

    const unsub = onSnapshot(
      doc(db, 'users', id),
      (snap) => {
        if (!snap.exists()) {
          setNotFound(true);
          return;
        }
        const d = { id: snap.id, ...snap.data() };
        setProfile(d);
        setUsernameDraft(d.username || 'Scratcher');
        setBioDraft(d.bio || '');
        setWorkingDraft(d.workingOn || '');
        setCountryDraft(d.country || 'Worldwide');
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${id}`)
    );

    const favQ = query(
      collection(db, 'interactions'),
      where('ownerId', '==', id),
      where('kind', '==', 'favorite')
    );
    const unsubFav = onSnapshot(
      favQ,
      (snap) => {
        setFavIds(snap.docs.map((d) => d.data().targetId));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'interactions')
    );

    return () => {
      unsub();
      unsubFav();
    };
  }, [id, currentUser]);

  if (notFound) {
    return (
      <div className="scratch-container" style={{ textAlign: 'center', padding: 48 }}>
        <img src="/images/404-giga.png" alt="404" style={{ maxWidth: 200 }} />
        <h1>Scratcher Not Found</h1>
        <Link to="/explore" className="btn-scratch btn-blue">
          Explore Community
        </Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="scratch-container" style={{ textAlign: 'center', padding: 48, fontWeight: 800 }}>
        Loading Scratcher Profile...
      </div>
    );
  }

  const userShared = publicProjects.filter((p) => p.ownerId === id);
  const userFavorites = publicProjects.filter((p) => favIds.includes(p.id));
  const userStudios = studios.filter((s) => s.ownerId === id);
  const following = hasInteraction('follow_user', id);

  return (
    <div className="scratch-container">
      <div className="profile-header-card">
        <div className="profile-top-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <img
              src={profile.avatarUrl || '/images/emoji/meow.png'}
              alt={profile.username}
              className="profile-avatar-lg"
            />
            <div>
              {isMe ? (
                <input
                  type="text"
                  className="preview-title-input"
                  style={{ width: 240 }}
                  maxLength={50}
                  value={usernameDraft}
                  onChange={(e) => setUsernameDraft(e.target.value)}
                  onBlur={() => {
                    if (usernameDraft.trim() && usernameDraft !== profile.username) {
                      updateMyProfile({ username: usernameDraft.trim() });
                    }
                  }}
                />
              ) : (
                <h1 style={{ margin: 0, fontSize: '1.7rem', color: 'var(--scratch-heading)' }}>
                  {profile.username}
                </h1>
              )}
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--scratch-muted)', marginTop: 4 }}>
                <span
                  style={{
                    background: 'var(--scratch-tint)',
                    color: 'var(--scratch-blue)',
                    padding: '2px 8px',
                    borderRadius: 6,
                    fontWeight: 800,
                    marginRight: 8
                  }}
                >
                  {profile.roleLabel || 'Scratcher'}
                </span>
                Joined {profile.joinedAt ? new Date(profile.joinedAt).toLocaleDateString() : 'Recently'} &middot;{' '}
                {isMe ? (
                  <input
                    type="text"
                    maxLength={80}
                    value={countryDraft}
                    onChange={(e) => setCountryDraft(e.target.value)}
                    onBlur={() => updateMyProfile({ country: countryDraft })}
                    style={{
                      border: '1px dashed var(--scratch-border)',
                      borderRadius: 4,
                      padding: '2px 6px',
                      fontWeight: 700
                    }}
                  />
                ) : (
                  profile.country || 'Worldwide'
                )}
              </div>
              {isMe && (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>Avatar:</span>
                  {AVATAR_PRESETS.map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => updateMyProfile({ avatarUrl: src })}
                      style={{
                        border: profile.avatarUrl === src ? '2px solid var(--scratch-blue)' : '1px solid var(--scratch-border)',
                        borderRadius: 6,
                        background: '#fff',
                        padding: 2,
                        cursor: 'pointer'
                      }}
                    >
                      <img src={src} alt="" style={{ width: 22, height: 22, display: 'block' }} />
                    </button>
                  ))}
                  {currentUser?.photoURL && (
                    <button
                      type="button"
                      className="emoji-chip-btn"
                      onClick={() => updateMyProfile({ avatarUrl: currentUser.photoURL })}
                    >
                      Google Photo
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {!isMe && (
            <button
              type="button"
              className={`btn-scratch ${following ? 'btn-outline' : 'btn-blue'}`}
              onClick={() => toggleInteraction('follow_user', id)}
            >
              {following ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        <div className="profile-bio-grid">
          <div className="notes-panel">
            <label>About me</label>
            {isMe ? (
              <textarea
                className="notes-textarea"
                maxLength={500}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                onBlur={() => updateMyProfile({ bio: bioDraft })}
              />
            ) : (
              <div className="notes-box">{profile.bio || 'Hello Scratchers!'}</div>
            )}
          </div>

          <div className="notes-panel">
            <label>What I&apos;m working on</label>
            {isMe ? (
              <textarea
                className="notes-textarea"
                maxLength={500}
                value={workingDraft}
                onChange={(e) => setWorkingDraft(e.target.value)}
                onBlur={() => updateMyProfile({ workingOn: workingDraft })}
              />
            ) : (
              <div className="notes-box">{profile.workingOn || 'Creating projects in Scratch 3.0!'}</div>
            )}
          </div>
        </div>
      </div>

      <section className="scratch-box">
        <div className="scratch-box-header">
          <h2>Shared Projects ({userShared.length})</h2>
        </div>
        <div className="scratch-box-body">
          {userShared.length === 0 ? (
            <p style={{ fontWeight: 700, color: 'var(--scratch-muted)', margin: 0 }}>
              {profile.username} hasn&apos;t shared any projects yet.
            </p>
          ) : (
            <div className="cards-row">
              {userShared.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="scratch-box">
        <div className="scratch-box-header">
          <h2>Favorite Projects ({userFavorites.length})</h2>
        </div>
        <div className="scratch-box-body">
          {userFavorites.length === 0 ? (
            <p style={{ fontWeight: 700, color: 'var(--scratch-muted)', margin: 0 }}>
              No favorite projects yet.
            </p>
          ) : (
            <div className="cards-row">
              {userFavorites.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {userStudios.length > 0 && (
        <section className="scratch-box">
          <div className="scratch-box-header">
            <h2>Studios I Curate ({userStudios.length})</h2>
          </div>
          <div className="scratch-box-body">
            <div className="cards-row">
              {userStudios.map((s) => (
                <StudioCard key={s.id} studio={s} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CommentsSection targetType="user" targetId={id} />
    </div>
  );
}

export function MessagesPage() {
  const { currentUser, requireSignIn, myMessages, unreadMessageCount, markAllMessagesRead } = useScratch();
  const [filter, setFilter] = useState('all');

  if (!currentUser) {
    return (
      <div className="scratch-container" style={{ textAlign: 'center', padding: 56 }}>
        <h1>Messages</h1>
        <p style={{ fontWeight: 700, marginBottom: 18 }}>
          Sign in to see comments, loves, favorites, remixes, and studio updates!
        </p>
        <button type="button" className="btn-scratch btn-blue" onClick={requireSignIn}>
          Sign in with Google
        </button>
      </div>
    );
  }

  const filtered = myMessages.filter((m) => {
    if (filter === 'comments') return m.type === 'comment';
    if (filter === 'projects') return m.targetType === 'project';
    if (filter === 'studios') return m.targetType === 'studio';
    return true;
  });

  return (
    <div className="scratch-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ margin: 0, color: 'var(--scratch-heading)' }}>Messages</h1>
        {unreadMessageCount > 0 && (
          <button type="button" className="btn-scratch btn-blue" onClick={markAllMessagesRead}>
            Mark all as read ({unreadMessageCount})
          </button>
        )}
      </div>

      <div className="tab-pills" style={{ marginBottom: 18 }}>
        {[
          ['all', 'All Activity'],
          ['comments', 'Comments'],
          ['projects', 'Project Activity'],
          ['studios', 'Studio Activity']
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`pill-btn ${filter === k ? 'active' : ''}`}
            onClick={() => setFilter(k)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="scratch-box">
        <div className="scratch-box-body">
          {filtered.length === 0 ? (
            <p style={{ textAlign: 'center', fontWeight: 700, color: 'var(--scratch-muted)', margin: '24px 0' }}>
              No messages in this category yet! Share a project or leave a comment in the community to get started.
            </p>
          ) : (
            <ul className="news-list">
              {filtered.map((m) => (
                <li
                  key={m.id}
                  className="news-item"
                  style={{
                    background: m.read ? 'transparent' : '#f0f6ff',
                    padding: 12,
                    borderRadius: 8
                  }}
                >
                  <img
                    src={m.actorAvatar || '/images/emoji/meow.png'}
                    alt={m.actorName}
                    className="news-icon"
                  />
                  <div style={{ flex: 1 }}>
                    <h4>
                      <Link to={`/users/${m.actorId}`}>{m.actorName}</Link>{' '}
                      <span style={{ fontWeight: 600 }}>
                        {m.type === 'comment' ? `commented on "${m.targetTitle}":` : m.snippet}
                      </span>
                    </h4>
                    {m.type === 'comment' && (
                      <p style={{ fontWeight: 700, color: 'var(--scratch-heading)', margin: '4px 0' }}>
                        &ldquo;{m.snippet}&rdquo;
                      </p>
                    )}
                    <div style={{ fontSize: '0.82rem', marginTop: 4 }}>
                      <Link
                        to={
                          m.targetType === 'studio'
                            ? `/studios/${m.targetId}`
                            : m.targetType === 'user'
                              ? `/users/${m.targetId}`
                              : `/projects/${m.targetId}`
                        }
                        style={{ fontWeight: 800 }}
                      >
                        Open {m.targetTitle || m.targetType} &rarr;
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function InfoPage() {
  const { pathname } = useLocation();

  if (pathname === '/community_guidelines') {
    return (
      <div className="scratch-container">
        <div className="scratch-box">
          <div className="scratch-box-header">
            <h1>Scratch Community Guidelines</h1>
          </div>
          <div className="scratch-box-body" style={{ lineHeight: 1.65 }}>
            <p style={{ fontSize: '1.05rem', fontWeight: 700 }}>
              We need everyone&apos;s help to keep Scratch a friendly and creative community where people with different backgrounds and interests feel welcome.
            </p>
            <h3>Be respectful</h3>
            <p>When sharing projects or posting comments, remember that people of many different ages and backgrounds will see what you&apos;ve shared.</p>
            <h3>Be constructive</h3>
            <p>When commenting on others&apos; projects, say something you like about it and offer helpful suggestions.</p>
            <h3>Share &amp; Remix generously</h3>
            <p>You are free to remix projects, ideas, images, or anything else you find on Scratch — and anyone can use anything that you share. Be sure to give credit when you remix!</p>
            <h3>Keep personal info private</h3>
            <p>To keep everyone safe, never share passwords, phone numbers, home addresses, or private contact details in projects or comments.</p>
          </div>
        </div>
      </div>
    );
  }

  if (pathname === '/download') {
    return (
      <div className="scratch-container">
        <div className="scratch-box">
          <div className="scratch-box-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 28, alignItems: 'center' }}>
            <div>
              <h1 style={{ marginTop: 0, color: 'var(--scratch-heading)' }}>Scratch 3.0 Projects &amp; .sb3 Files</h1>
              <p style={{ fontSize: '1.02rem', lineHeight: 1.6 }}>
                Every project you build in our online Scratch 3.0 Editor is 100% compatible with standard <code>.sb3</code> project files!
              </p>
              <ul style={{ lineHeight: 1.8, fontWeight: 700 }}>
                <li>Open <strong>File &rarr; Save to your computer</strong> to download an <code>.sb3</code> archive.</li>
                <li>Open <strong>File &rarr; Load from your computer</strong> to import any existing <code>.sb3</code>, <code>.sb2</code>, or <code>.sb</code> file!</li>
              </ul>
              <Link to="/projects/editor" className="btn-scratch btn-blue">
                Launch Scratch 3.0 Editor
              </Link>
            </div>
            <div style={{ textAlign: 'center' }}>
              <img src="/images/download/download.png" alt="Scratch Editor" style={{ maxWidth: '100%', borderRadius: 10 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="scratch-container">
      <div className="scratch-box">
        <div className="scratch-box-header">
          <h1>
            {pathname === '/parents'
              ? 'Scratch for Parents'
              : pathname === '/educators'
                ? 'Scratch for Educators'
                : pathname === '/credits'
                  ? 'Scratch Credits & Open Source'
                  : 'About Scratch'}
          </h1>
        </div>
        <div className="scratch-box-body" style={{ lineHeight: 1.68 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, alignItems: 'center', marginBottom: 24 }}>
            <div>
              <p style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--scratch-heading)' }}>
                With Scratch, you can program your own interactive stories, games, and animations — and share your creations with others in the online community.
              </p>
              <p>
                Scratch helps young people and creators of all ages learn to think creatively, reason systematically, and work collaboratively — essential skills for life in the 21st century.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
                <Link to="/projects/editor" className="btn-scratch btn-blue">
                  Start Creating
                </Link>
                <Link to="/ideas" className="btn-scratch btn-purple">
                  Explore Tutorials
                </Link>
                <Link to="/community_guidelines" className="btn-scratch btn-outline">
                  Community Guidelines
                </Link>
              </div>
            </div>
            <div>
              <img
                src="/images/about/who-uses-scratch.jpg"
                alt="Who uses Scratch"
                style={{ width: '100%', borderRadius: 12, border: '1px solid var(--scratch-border)' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
            <div className="notes-box">
              <h3 style={{ marginTop: 0, color: 'var(--scratch-heading)' }}>Scratch Around the World</h3>
              <img
                src="/images/about/around-the-world.png"
                alt="Around the world"
                style={{ width: '100%', borderRadius: 8, marginBottom: 8 }}
              />
              <p style={{ margin: 0 }}>
                Switch between 70+ languages directly inside the Scratch 3.0 Editor globe menu!
              </p>
            </div>
            <div className="notes-box">
              <h3 style={{ marginTop: 0, color: 'var(--scratch-heading)' }}>Scratch in Schools</h3>
              <img
                src="/images/about/scratch-in-schools.jpg"
                alt="Scratch in schools"
                style={{ width: '100%', borderRadius: 8, marginBottom: 8 }}
              />
              <p style={{ margin: 0 }}>
                Students learn across math, computer science, language arts, music, and visual arts.
              </p>
            </div>
            <div className="notes-box">
              <h3 style={{ marginTop: 0, color: 'var(--scratch-heading)' }}>Learn by Remixing</h3>
              <img
                src="/images/about/research-remix.png"
                alt="Remix culture"
                style={{ width: '100%', borderRadius: 8, marginBottom: 8 }}
              />
              <p style={{ margin: 0 }}>
                Click &ldquo;See Inside&rdquo; on any shared project to inspect its blocks, experiment, and share your own remix!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
