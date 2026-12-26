import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useScratch } from '../context/ScratchContext';
import { resendVerificationEmail } from '../firebase';

export default function Navbar() {
  const {
    currentUser,
    userProfile,
    unreadMessageCount,
    requireSignIn,
    handleSignOut,
    authBanner,
    setAuthBanner,
    classicBlueNav,
    setClassicBlueNav
  } = useScratch();

  const [logoHover, setLogoHover] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmBannerDismissed, setConfirmBannerDismissed] = useState(false);
  const [confirmSentMsg, setConfirmSentMsg] = useState('');
  const [studentBannerDismissed, setStudentBannerDismissed] = useState(() => {
    try {
      return localStorage.getItem('scratch_student_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  function dismissStudentBanner() {
    setStudentBannerDismissed(true);
    try {
      localStorage.setItem('scratch_student_banner_dismissed', '1');
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function onSubmitSearch(e) {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/explore');
  }

  const standaloneUrl = typeof window !== 'undefined' ? window.location.href : '/';
  const displayUsername =
    userProfile?.username ||
    (currentUser?.displayName || 'Scratcher').replace(/\s+/g, '');

  return (
    <>
      <header className="scratch-navbar">
        <nav className="scratch-navbar-inner" aria-label="Scratch Main Navigation">
          <Link
            to="/"
            id="nav-scratch-logo"
            className="nav-logo-link"
            onMouseEnter={() => setLogoHover(true)}
            onMouseLeave={() => setLogoHover(false)}
            aria-label="Scratch Home"
          >
            <img
              src={logoHover ? '/images/logo_sm_highlight.png' : '/images/logo_sm.png'}
              alt="Scratch"
              className="nav-logo-img"
            />
          </Link>

          <div className="nav-links">
            <NavLink to="/projects/editor" id="nav-create-link" className="nav-item-link">
              Create
            </NavLink>
            <NavLink to="/explore" id="nav-explore-link" className="nav-item-link">
              Explore
            </NavLink>
            <NavLink to="/ideas" id="nav-ideas-link" className="nav-item-link">
              Ideas
            </NavLink>
            {!currentUser && (
              <NavLink to="/about" id="nav-about-link" className="nav-item-link">
                About
              </NavLink>
            )}
          </div>

          <form className="nav-search-form" onSubmit={onSubmitSearch} role="search">
            <button type="submit" className="nav-search-btn" aria-label="Search Scratch">
              <img src="/images/nav-search-glass.png" alt="" />
            </button>
            <input
              id="nav-search-input"
              type="search"
              className="nav-search-input"
              placeholder="Search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </form>

          <div className="nav-right">

            {currentUser ? (
              <>
                <Link
                  to="/messages"
                  id="nav-messages-link"
                  className="nav-icon-btn"
                  title="Messages"
                  aria-label="Messages"
                >
                  <img src="/images/nav-notifications.png" alt="Messages" />
                  {unreadMessageCount > 0 && (
                    <span className="nav-badge">{unreadMessageCount}</span>
                  )}
                </Link>

                <Link
                  to="/mystuff"
                  id="nav-mystuff-link"
                  className="nav-icon-btn"
                  title="My Stuff"
                  aria-label="My Stuff"
                >
                  <img src="/images/mystuff.png" alt="My Stuff" />
                </Link>

                <div className="nav-account-wrap" ref={dropdownRef}>
                  <button
                    type="button"
                    id="nav-account-menu-btn"
                    className="nav-account-trigger"
                    onClick={() => setMenuOpen((o) => !o)}
                  >
                    <img
                      src={userProfile?.avatarUrl || currentUser.photoURL || '/images/emoji/meow.png'}
                      alt={displayUsername}
                      className="nav-avatar"
                    />
                    <span>{displayUsername}</span>
                    <img src="/images/dropdown.png" alt="" className="nav-caret" />
                  </button>

                  {menuOpen && (
                    <div className="nav-dropdown-menu">
                      <Link
                        to={`/users/${currentUser.uid}`}
                        className="nav-dropdown-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        Profile
                      </Link>
                      <Link
                        to="/mystuff"
                        className="nav-dropdown-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        My Stuff
                      </Link>
                      <Link
                        to="/messages"
                        className="nav-dropdown-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        Messages {unreadMessageCount > 0 ? `(${unreadMessageCount})` : ''}
                      </Link>
                      <div className="nav-dropdown-divider" />
                      <button
                        type="button"
                        className="nav-dropdown-item"
                        onClick={() => {
                          setMenuOpen(false);
                          handleSignOut();
                        }}
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/join"
                  id="nav-join-btn"
                  className="nav-auth-btn"
                >
                  Join Scratch
                </Link>
                <button
                  type="button"
                  id="nav-signin-btn"
                  className="nav-auth-btn"
                  onClick={() => requireSignIn('signin')}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      {!studentBannerDismissed && (
        <div className="student-warning-banner" role="region" aria-label="Student account reminder">
          <div className="student-warning-inner">
            <div className="student-warning-text">
              <strong>An important reminder about student accounts</strong>
              <p>
                Using a student account? Don&apos;t lose your stuff! Student accounts are temporary. See{' '}
                <Link to="/about">this Help Desk article</Link> for details about student accounts and how
                to make a new account outside of your classroom.
              </p>
            </div>
            <button
              type="button"
              className="student-warning-close"
              onClick={dismissStudentBanner}
              aria-label="Close reminder"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {currentUser && !currentUser.emailVerified && !confirmBannerDismissed && (
        <div className="confirm-email-banner" role="region" aria-label="Confirm your email">
          <div className="confirm-email-inner">
            <span>
              <button
                type="button"
                className="confirm-email-link"
                onClick={async () => {
                  try {
                    await resendVerificationEmail();
                    setConfirmSentMsg('Verification link sent! Check your inbox.');
                  } catch {
                    setConfirmSentMsg('Please wait a moment before resending.');
                  }
                }}
              >
                Confirm your email
              </button>{' '}
              to enable sharing.{' '}
              <Link to="/about" className="confirm-email-link">
                Having trouble?
              </Link>
              {confirmSentMsg && <span className="confirm-email-status"> &mdash; {confirmSentMsg}</span>}
            </span>
            <button
              type="button"
              className="confirm-email-close"
              onClick={() => setConfirmBannerDismissed(true)}
              aria-label="Close"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {authBanner && (
        <div className="auth-alert-banner" role="alert">
          <span>{authBanner.message}</span>
          {authBanner.showStandaloneLink && (
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="auth-alert-link"
            >
              Open in Browser to Sign In
            </a>
          )}
          <button
            type="button"
            className="btn-scratch btn-outline"
            style={{ padding: '4px 10px', fontSize: '0.8rem' }}
            onClick={() => setAuthBanner(null)}
          >
            Dismiss
          </button>
        </div>
      )}
    </>
  );
}
