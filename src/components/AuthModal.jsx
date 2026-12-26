import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useScratch } from '../context/ScratchContext';
import {
  signInWithApplePopup,
  signInWithGooglePopup,
  signInWithUsernamePassword,
  signUpWithUsernamePassword
} from '../firebase';

function formatAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Incorrect username or password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'That username is already taken. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Sign-in window was closed before finishing.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Apple Sign-In needs an Apple Developer Services ID configured in Firebase Console.';
  }
  return err?.message || 'Unable to sign in right now.';
}

export default function AuthModal() {
  const { authModalMode, openAuthModal, closeAuthModal } = useScratch();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setPassword('');
    setShowPassword(false);
  }, [authModalMode]);

  if (!authModalMode) return null;

  const isJoin = authModalMode === 'join';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isJoin) {
        await signUpWithUsernamePassword(username, password);
      } else {
        await signInWithUsernamePassword(username, password);
      }
      closeAuthModal();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleProvider(fn) {
    setError('');
    setBusy(true);
    try {
      const user = await fn();
      if (user) closeAuthModal();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={closeAuthModal} role="dialog" aria-modal="true">
      <div className="modal-card scratch-auth-card" onClick={(e) => e.stopPropagation()}>
        <div className="scratch-auth-header">
          <img src="/images/logo_sm.png" alt="Scratch" className="scratch-auth-logo" />
          <button
            type="button"
            className="auth-modal-close"
            onClick={closeAuthModal}
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className="scratch-auth-body">
          <h2 className="scratch-auth-title">{isJoin ? 'Join Scratch' : 'Sign in'}</h2>
          {isJoin && (
            <p className="scratch-auth-sub">
              Create projects, share ideas, and make friends. It&apos;s free!
            </p>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <label className="auth-field">
              <span>{isJoin ? 'Create a username' : 'Username'}</span>
              <input
                type="text"
                autoComplete="username"
                placeholder={isJoin ? "Don't use your real name" : 'Username'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={busy}
              />
            </label>

            <label className="auth-field">
              <span>{isJoin ? 'Create a password' : 'Password'}</span>
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={isJoin ? 'new-password' : 'current-password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={busy}
              />
            </label>

            <label className="scratch-show-pw">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              <span>Show password</span>
            </label>

            {error && <div className="auth-error-msg">{error}</div>}

            <div className="scratch-auth-actions">
              <button type="submit" className="btn-scratch btn-purple auth-submit-btn" disabled={busy}>
                {busy ? 'Please wait…' : isJoin ? 'Create Your Account' : 'Sign in'}
              </button>
              {!isJoin && (
                <Link to="/about" className="scratch-need-help" onClick={closeAuthModal}>
                  Need Help?
                </Link>
              )}
            </div>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-providers">
            <button
              type="button"
              className="auth-provider-btn auth-google-btn"
              onClick={() => handleProvider(signInWithGooglePopup)}
              disabled={busy}
            >
              <span>Continue with Google</span>
            </button>
            <button
              type="button"
              className="auth-provider-btn auth-apple-btn"
              onClick={() => handleProvider(signInWithApplePopup)}
              disabled={busy}
            >
              <span>&#63743; Continue with Apple</span>
            </button>
          </div>

          <div className="scratch-auth-switch">
            {isJoin ? (
              <>
                Already have an account?{' '}
                <button type="button" onClick={() => openAuthModal('signin')}>
                  Sign in
                </button>
              </>
            ) : (
              <>
                New to Scratch?{' '}
                <button type="button" onClick={() => openAuthModal('join')}>
                  Join Scratch
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
