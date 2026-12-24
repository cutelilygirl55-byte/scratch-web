import React from 'react';
import { Link } from 'react-router-dom';

const COLS = [
  ['About', [['About Scratch', '/about'], ['For Parents', '/parents'], ['For Educators', '/educators'], ['Credits', '/credits']]],
  ['Community', [['Community Guidelines', '/community_guidelines'], ['Explore Projects', '/explore'], ['Featured Studios', '/explore?tab=studios']]],
  ['Resources', [['Starter Projects', '/ideas'], ['Ideas', '/ideas'], ['Download', '/download']]],
  ['Educators & Parents', [['For Educators', '/educators'], ['For Parents', '/parents']]],
  ['Legal', [['Community Guidelines', '/community_guidelines'], ['Credits', '/credits']]]
];

export default function Footer() {
  return (
    <footer className="scratch-footer">
      <div className="scratch-footer-cols">
        {COLS.map(([title, links]) => (
          <div className="scratch-footer-col" key={title}>
            <h4>{title}</h4>
            <ul>
              {links.map(([label, to]) => (
                <li key={label}><Link to={to}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="scratch-footer-lang">
        <select defaultValue="en" aria-label="Language">
          <option value="en">English</option>
        </select>
      </div>
      <p className="scratch-footer-note">
        Unofficial fan-made community built on the open-source Scratch editor. Not affiliated with MIT or the Scratch Foundation.
      </p>
    </footer>
  );
}
