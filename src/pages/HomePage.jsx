import React from 'react';
import { Link } from 'react-router-dom';
import { useScratch } from '../context/ScratchContext';
import { ProjectCard, StudioCard } from '../components/Cards';

export default function HomePage() {
  const {
    currentUser,
    userProfile,
    requireSignIn,
    publicProjects,
    studios,
    newsItems,
    myMessages
  } = useScratch();

  const featuredProjects = publicProjects.filter((p) => p.isFeatured).slice(0, 6);
  const topLovedProjects = [...publicProjects]
    .sort((a, b) => Number(b.lovesCount || 0) - Number(a.lovesCount || 0))
    .slice(0, 6);
  const recentCommunity = [...publicProjects]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 6);
  const remixedProjects = publicProjects.filter((p) => Boolean(p.remixedFromId)).slice(0, 6);
  const designStudio = studios.find((s) => s.id === 'studio_scratch_design');
  const designStudioProjects = designStudio
    ? publicProjects.filter((p) => (designStudio.projectIds || []).includes(p.id)).slice(0, 5)
    : [];

  return (
    <div>
      {!currentUser && (
        <section className="splash-hero">
          <div className="splash-hero-inner">
            <h1>Create stories, games, and animations</h1>
            <p>Share with others around the world</p>
            <div className="splash-hero-actions">
              <Link to="/projects/editor" id="hero-start-creating-btn" className="hero-cta-btn">
                <img src="/svgs/intro/create.svg" alt="" />
                <span>Start Creating</span>
              </Link>
              <button
                type="button"
                id="hero-join-scratch-btn"
                className="hero-cta-btn"
                onClick={requireSignIn}
              >
                <img src="/svgs/intro/join.svg" alt="" />
                <span>Join</span>
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="scratch-container">
        {currentUser ? (
          <div className="splash-top-grid">
            <div className="scratch-box" style={{ marginBottom: 0 }}>
              <div className="scratch-box-header">
                <h2>
                  Welcome back, {userProfile?.username || currentUser.displayName || 'Scratcher'}!
                </h2>
                <Link to="/projects/editor" className="btn-scratch btn-orange" style={{ padding: '6px 12px' }}>
                  + New Project
                </Link>
              </div>
              <div className="scratch-box-body">
                {myMessages.length === 0 ? (
                  <div>
                    <p style={{ margin: '0 0 12px', fontWeight: 700 }}>
                      What&apos;s Happening: Updates from Scratchers, projects, and studios you interact with will appear here!
                    </p>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <Link to="/projects/editor" className="btn-scratch btn-blue">
                        Open Scratch 3.0 Editor
                      </Link>
                      <Link to="/mystuff" className="btn-scratch btn-outline">
                        Go to My Stuff
                      </Link>
                      <Link to="/ideas" className="btn-scratch btn-outline">
                        Try a Tutorial
                      </Link>
                    </div>
                  </div>
                ) : (
                  <ul className="news-list">
                    {myMessages.slice(0, 4).map((m) => (
                      <li key={m.id} className="news-item">
                        <img
                          src={m.actorAvatar || '/images/emoji/meow.png'}
                          alt={m.actorName}
                          className="news-icon"
                        />
                        <div>
                          <h4>
                            <Link to={`/users/${m.actorId}`}>{m.actorName}</Link>{' '}
                            <span style={{ fontWeight: 600 }}>{m.snippet}</span>
                          </h4>
                          <p>
                            <Link
                              to={
                                m.targetType === 'studio'
                                  ? `/studios/${m.targetId}`
                                  : m.targetType === 'user'
                                    ? `/users/${m.targetId}`
                                    : `/projects/${m.targetId}`
                              }
                            >
                              View {m.targetTitle || m.targetType}
                            </Link>
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="scratch-box" style={{ marginBottom: 0 }}>
              <div className="scratch-box-header">
                <h2>Scratch News</h2>
                <Link to="/ideas" style={{ fontWeight: 800, fontSize: '0.86rem' }}>
                  View Tutorials
                </Link>
              </div>
              <div className="scratch-box-body">
                <ul className="news-list">
                  {newsItems.length === 0 && <li className="news-item"><p>No news yet.</p></li>}
                  {newsItems.map((n) => (
                    <li key={n.id} className="news-item">
                      <img src={n.iconUrl} alt="" className="news-icon" />
                      <div>
                        <h4>
                          <Link to={n.url}>{n.title}</Link>
                        </h4>
                        <p>{n.summary}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="splash-subnav-cards">
            <Link to="/projects/editor" className="splash-subcard">
              <img src="/images/create_a_project.svg" alt="" />
              <span>Create a Project in Scratch 3.0</span>
            </Link>
            <Link to="/ideas" className="splash-subcard">
              <img src="/images/explore_starter_projects.svg" alt="" />
              <span>Try Starter Projects &amp; Tutorials</span>
            </Link>
            <Link to="/about" className="splash-subcard">
              <img src="/images/learn_about_the_community.svg" alt="" />
              <span>Learn About the Community</span>
            </Link>
          </div>
        )}

        {publicProjects.length === 0 && (
          <section className="scratch-box">
            <div className="scratch-box-body empty-community">
              <img src="/images/emoji/meow.png" alt="" width="64" />
              <h3>No shared projects yet</h3>
              <p>Be the first! Make something in the editor and click Share.</p>
              <Link to="/projects/editor" className="btn-scratch btn-orange">Start Creating</Link>
            </div>
          </section>
        )}

        {/* Featured Projects */}
        {publicProjects.length > 0 && (
<section className="scratch-box">
          <div className="scratch-box-header">
            <h2>Featured Projects</h2>
            <Link to="/explore" style={{ fontWeight: 800, fontSize: '0.9rem' }}>
              See All &rarr;
            </Link>
          </div>
          <div className="scratch-box-body">
            <div className="cards-row">
              {(featuredProjects.length > 0 ? featuredProjects : publicProjects.slice(0, 5)).map(
                (p) => (
                  <ProjectCard key={p.id} project={p} />
                )
              )}
            </div>
          </div>
        </section>
        )}

        {/* Featured Studios */}
        {studios.length > 0 && (
<section className="scratch-box">
          <div className="scratch-box-header">
            <h2>Featured Studios</h2>
            <Link to="/explore?tab=studios" style={{ fontWeight: 800, fontSize: '0.9rem' }}>
              Explore Studios &rarr;
            </Link>
          </div>
          <div className="scratch-box-body">
            <div className="cards-row">
              {studios.slice(0, 4).map((s) => (
                <StudioCard key={s.id} studio={s} />
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Scratch Design Studio */}
        {designStudio && designStudioProjects.length > 0 && (
          <section className="scratch-box">
            <div className="scratch-box-header">
              <h2>{designStudio.title}</h2>
              <Link to={`/studios/${designStudio.id}`} style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                Visit Studio &rarr;
              </Link>
            </div>
            <div className="scratch-box-body">
              <div className="cards-row">
                {designStudioProjects.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* What the Community is Loving */}
        {topLovedProjects.length > 0 && (
<section className="scratch-box">
          <div className="scratch-box-header">
            <h2>What the Community is Loving</h2>
            <Link to="/explore?sort=popular" style={{ fontWeight: 800, fontSize: '0.9rem' }}>
              Most Loved &rarr;
            </Link>
          </div>
          <div className="scratch-box-body">
            <div className="cards-row">
              {topLovedProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Recent Community Creations & Remixes */}
        {recentCommunity.length > 0 && (
<section className="scratch-box">
          <div className="scratch-box-header">
            <h2>
              {remixedProjects.length > 0
                ? 'What the Community is Remixing & Creating'
                : 'Newest Shared Projects'}
            </h2>
            <Link to="/explore?sort=recent" style={{ fontWeight: 800, fontSize: '0.9rem' }}>
              Newest &rarr;
            </Link>
          </div>
          <div className="scratch-box-body">
            <div className="cards-row">
              {recentCommunity.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Scratch News box for signed-out visitors */}
        {!currentUser && newsItems.length > 0 && (
          <section className="scratch-box">
            <div className="scratch-box-header">
              <h2>Scratch News</h2>
            </div>
            <div className="scratch-box-body">
              <ul className="news-list">
                {newsItems.map((n) => (
                  <li key={n.id} className="news-item">
                    <img src={n.iconUrl} alt="" className="news-icon" />
                    <div>
                      <h4>
                        <Link to={n.url}>{n.title}</Link>
                      </h4>
                      <p>{n.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
