import React from 'react';
import { Link } from 'react-router-dom';
import { useScratch } from '../context/ScratchContext';
import { ProjectCard } from '../components/Cards';

const TUTORIAL_ACTIVITIES = [
  {
    urlId: 'getStarted',
    title: 'Getting Started',
    subtitle: 'Learn the basics of blocks, motion, and sounds step-by-step.',
    thumb: '/images/ideas/activities/imagine-thumb.jpg'
  },
  {
    urlId: 'name',
    title: 'Animate a Name',
    subtitle: 'Bring the letters of your username or favorite word to life!',
    thumb: '/images/ideas/activities/animate-a-name-thumb.jpg'
  },
  {
    urlId: 'imagine',
    title: 'Imagine a World',
    subtitle: 'Create a world where anything is possible — flying animals and talking trees.',
    thumb: '/images/ideas/activities/imagine-thumb.jpg'
  },
  {
    urlId: 'music',
    title: 'Make Music',
    subtitle: 'Pick instruments, add drums, and compose interactive beats.',
    thumb: '/images/ideas/activities/make-music-thumb.jpg'
  },
  {
    urlId: 'tell-a-story',
    title: 'Create a Story',
    subtitle: 'Choose characters, add conversation bubbles, and switch backdrops.',
    thumb: '/images/ideas/activities/create-a-story-thumb.jpg'
  },
  {
    urlId: 'chase-game',
    title: 'Make a Chase Game',
    subtitle: 'Use arrow keys to chase targets and keep track of your high score!',
    thumb: '/images/ideas/activities/chase-game-thumb.jpg'
  },
  {
    urlId: 'animate-a-character',
    title: 'Animate a Character',
    subtitle: 'Make characters jump, talk, walk, and change costumes.',
    thumb: '/images/ideas/activities/animate-a-character-thumb.jpg'
  },
  {
    urlId: 'make-it-fly',
    title: 'Make It Fly',
    subtitle: 'Choose any character and soar past scrolling clouds and buildings!',
    thumb: '/images/ideas/activities/fly-thumb.jpg'
  },
  {
    urlId: 'pong',
    title: 'Pong Game',
    subtitle: 'Build a bouncing paddle arcade game with sounds and score variables.',
    thumb: '/images/ideas/activities/pong-thumb.jpg'
  },
  {
    urlId: 'video-sensing',
    title: 'Video Sensing',
    subtitle: 'Interact with sprites using your webcam and hand motion!',
    thumb: '/images/ideas/activities/video-sensing-thumb.jpg'
  },
  {
    urlId: 'talking',
    title: 'Talking Tales',
    subtitle: 'Give your characters real spoken voices with Text-to-Speech blocks!',
    thumb: '/images/ideas/activities/talking-thumb.jpg'
  }
];

export default function IdeasPage() {
  const { publicProjects } = useScratch();
  const starterProjects = publicProjects.filter((p) => p.isFeatured).slice(0, 6);

  return (
    <div>
      <section className="ideas-masthead">
        <div className="ideas-masthead-inner">
          <div>
            <h1>What will you create?</h1>
            <p>
              Choose an interactive step-by-step tutorial inside the Scratch 3.0 Editor, or remix a playable Starter Project!
            </p>
            <Link to="/projects/editor?tutorial=all" className="hero-cta-btn">
              <img src="/images/ideas/bulb-icon.svg" alt="" />
              <span>Choose a Tutorial</span>
            </Link>
          </div>
          <div>
            <img
              src="/images/ideas/masthead-illustration.svg"
              alt="Scratch Ideas"
              className="masthead-art"
            />
          </div>
        </div>
      </section>

      <div className="scratch-container">
        <section className="scratch-box">
          <div className="scratch-box-header">
            <h2>Activity Guides &amp; Step-by-Step Editor Tutorials</h2>
            <Link to="/projects/editor?tutorial=all" style={{ fontWeight: 800 }}>
              See All Tutorials Library &rarr;
            </Link>
          </div>
          <div className="scratch-box-body">
            <div className="tutorial-grid">
              {TUTORIAL_ACTIVITIES.map((item) => (
                <Link
                  key={item.urlId}
                  to={`/projects/editor?tutorial=${encodeURIComponent(item.urlId)}`}
                  className="tutorial-card"
                >
                  <img src={item.thumb} alt={item.title} loading="lazy" />
                  <div className="tutorial-card-body">
                    <h3>{item.title}</h3>
                    <p>{item.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="scratch-box">
          <div className="scratch-box-header">
            <h2>Starter Projects — Play, See Inside &amp; Remix</h2>
            <Link to="/explore" style={{ fontWeight: 800 }}>
              Explore More &rarr;
            </Link>
          </div>
          <div className="scratch-box-body">
            <div className="cards-row">
              {starterProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>

        <div className="splash-top-grid">
          <div className="scratch-box" style={{ marginBottom: 0 }}>
            <div className="scratch-box-body" style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
              <img
                src="/images/ideas/getting-started-illustration.svg"
                alt="Getting Started"
                style={{ width: 115, height: 115, objectFit: 'contain' }}
              />
              <div>
                <h3 style={{ margin: '0 0 8px', color: 'var(--scratch-heading)' }}>
                  New to Scratch?
                </h3>
                <p style={{ margin: '0 0 14px', fontSize: '0.92rem' }}>
                  Try the Getting Started tutorial right inside the block editor to make Scratch Cat move, speak, and play sounds.
                </p>
                <Link to="/projects/editor?tutorial=getStarted" className="btn-scratch btn-blue">
                  Try Getting Started
                </Link>
              </div>
            </div>
          </div>

          <div className="scratch-box" style={{ marginBottom: 0 }}>
            <div className="scratch-box-body" style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
              <img
                src="/images/ideas/cards-illustration.svg"
                alt="Offline App"
                style={{ width: 115, height: 115, objectFit: 'contain' }}
              />
              <div>
                <h3 style={{ margin: '0 0 8px', color: 'var(--scratch-heading)' }}>
                  Save &amp; Load .sb3 Files
                </h3>
                <p style={{ margin: '0 0 14px', fontSize: '0.92rem' }}>
                  Use File &rarr; Save to your computer or Load from your computer inside the editor to import and export any Scratch 3.0 (.sb3) project!
                </p>
                <Link to="/download" className="btn-scratch btn-purple">
                  Scratch App Info
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
