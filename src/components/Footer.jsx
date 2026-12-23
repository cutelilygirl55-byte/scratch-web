import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="scratch-footer">
      <div className="scratch-footer-cols">
        <div className="scratch-footer-col">
          <h4>About</h4>
          <ul>
            <li><Link to="/about">About Scratch</Link></li>
            <li><Link to="/parents">For Parents</Link></li>
            <li><Link to="/educators">For Educators</Link></li>
            <li><Link to="/credits">Credits</Link></li>
          </ul>
        </div>

        <div className="scratch-footer-col">
          <h4>Community</h4>
          <ul>
            <li><Link to="/community_guidelines">Community Guidelines</Link></li>
            <li><Link to="/explore?tab=studios">Featured Studios</Link></li>
            <li><Link to="/studios/studio_welcome_committee">Welcoming Committee</Link></li>
            <li><Link to="/explore">Explore Projects</Link></li>
          </ul>
        </div>

        <div className="scratch-footer-col">
          <h4>Resources</h4>
          <ul>
            <li><Link to="/ideas">Ideas &amp; Tutorials</Link></li>
            <li><Link to="/projects/editor?tutorial=getStarted">Getting Started</Link></li>
            <li><Link to="/download">Download Scratch App</Link></li>
            <li><Link to="/search">Search Directory</Link></li>
          </ul>
        </div>

        <div className="scratch-footer-col">
          <h4>Create</h4>
          <ul>
            <li><Link to="/projects/editor">Open Block Editor</Link></li>
            <li><Link to="/projects/editor?tutorial=pong">Pong Game Tutorial</Link></li>
            <li><Link to="/projects/editor?tutorial=make-it-fly">Make It Fly Tutorial</Link></li>
            <li><Link to="/projects/editor?tutorial=music">Make Music Tutorial</Link></li>
          </ul>
        </div>

        <div className="scratch-footer-col">
          <h4>Scratch Family</h4>
          <ul>
            <li><Link to="/studios/studio_scratch_design">Scratch Design Studio</Link></li>
            <li><Link to="/studios/studio_arcade_hall">Arcade Hall</Link></li>
            <li><Link to="/studios/studio_animations_stories">Animations &amp; Stories</Link></li>
            <li><Link to="/about">Creative Learning</Link></li>
          </ul>
        </div>
      </div>

      <div className="scratch-footer-bottom">
        <p>
          Scratch is a creative coding community for children and creators everywhere — Imagine, Program, Share.
        </p>
      </div>
    </footer>
  );
}
