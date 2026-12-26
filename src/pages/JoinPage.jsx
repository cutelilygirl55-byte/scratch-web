import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  signInWithApplePopup,
  signInWithGooglePopup,
  signUpWithUsernamePassword
} from '../firebase';

const COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Japan',
  'South Korea',
  'Brazil',
  'Mexico',
  'India',
  'Spain',
  'Italy',
  'Netherlands',
  'Sweden',
  'New Zealand',
  'Philippines',
  'Singapore',
  'Other'
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 100 }, (_, i) => String(CURRENT_YEAR - i));

export default function JoinPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(true);
  const [country, setCountry] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [gender, setGender] = useState('');
  const [customGender, setCustomGender] = useState('');
  const [email, setEmail] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function goNext(e) {
    e.preventDefault();
    setError('');
    if (step === 1) {
      if (username.trim().length < 3) {
        setError('Username must be at least 3 characters.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== passwordConfirm) {
        setError('Passwords do not match.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!country) {
        setError('Please select a country.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!birthMonth || !birthYear) {
        setError('Please select your birth month and year.');
        return;
      }
      setStep(4);
    } else if (step === 4) {
      setStep(5);
    }
  }

  async function handleCreateAccount(e) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }
    setBusy(true);
    try {
      await signUpWithUsernamePassword(username.trim(), password);
      setStep(6);
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setError('That username is already taken. Go back and pick another.');
      } else {
        setError(err?.message || 'Could not create account.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleOAuth(fn) {
    setError('');
    setBusy(true);
    try {
      const user = await fn();
      if (user) {
        setUsername(user.displayName || 'Scratcher');
        setStep(6);
      }
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setError('Apple Sign-In needs an Apple Developer Services ID configured in Firebase Console.');
      } else if (code !== 'auth/popup-closed-by-user') {
        setError(err?.message || 'Unable to sign up right now.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="join-page-bg">
      <div className="join-page-top">
        <Link to="/" className="join-page-logo-link" aria-label="Scratch Home">
          <img src="/images/logo_sm.png" alt="Scratch" className="join-page-logo" />
        </Link>
      </div>

      <div className="join-card-wrap">
        <div className="join-card">
          {step === 1 && (
            <form onSubmit={goNext}>
              <div className="join-card-body">
                <h1 className="join-title">Join Scratch</h1>
                <p className="join-subtitle">Create projects, share ideas, make friends. It&apos;s free!</p>

                <div className="join-field-row">
                  <label className="join-label">Create a username</label>
                  <div className="join-input-with-tip">
                    <input
                      type="text"
                      className="join-input"
                      placeholder="Username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      required
                    />
                    <div className="join-tooltip">Don&apos;t use your real name</div>
                  </div>
                </div>

                <div className="join-field-row">
                  <label className="join-label">Create a password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="join-input"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="join-input"
                    placeholder="Type password again"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <label className="join-checkbox-row">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                  />
                  <span>Show password</span>
                </label>

                {error && <div className="auth-error-msg" style={{ marginTop: 12 }}>{error}</div>}

                <div className="auth-divider" style={{ margin: '18px 0 12px' }}>
                  <span>or</span>
                </div>
                <div className="join-oauth-row">
                  <button
                    type="button"
                    className="auth-provider-btn auth-google-btn"
                    onClick={() => handleOAuth(signInWithGooglePopup)}
                    disabled={busy}
                  >
                    Continue with Google
                  </button>
                  <button
                    type="button"
                    className="auth-provider-btn auth-apple-btn"
                    onClick={() => handleOAuth(signInWithApplePopup)}
                    disabled={busy}
                  >
                    &#63743; Continue with Apple
                  </button>
                </div>
              </div>

              <button type="submit" className="join-next-bar" disabled={busy}>
                Next
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={goNext}>
              <img src="/images/join-flow/country-header.png" alt="" className="join-header-img" />
              <div className="join-card-body join-centered">
                <h1 className="join-title">What country do you live in?</h1>
                <select
                  className="join-select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                >
                  <option value="">Select country</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {error && <div className="auth-error-msg" style={{ marginTop: 12 }}>{error}</div>}
              </div>
              <button type="submit" className="join-next-bar">Next</button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={goNext}>
              <img src="/images/join-flow/birthdate-header.png" alt="" className="join-header-img" />
              <div className="join-card-body join-centered">
                <h1 className="join-title">When were you born?</h1>
                <div className="join-birth-row">
                  <select
                    className="join-select"
                    value={birthMonth}
                    onChange={(e) => setBirthMonth(e.target.value)}
                    required
                  >
                    <option value="">Month</option>
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <select
                    className="join-select"
                    value={birthYear}
                    onChange={(e) => setBirthYear(e.target.value)}
                    required
                  >
                    <option value="">Year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <p className="join-private-note">We will keep this information private.</p>
                {error && <div className="auth-error-msg" style={{ marginTop: 12 }}>{error}</div>}
              </div>
              <button type="submit" className="join-next-bar">Next</button>
            </form>
          )}

          {step === 4 && (
            <form onSubmit={goNext}>
              <div className="join-card-body join-centered">
                <h1 className="join-title">What&apos;s your gender?</h1>
                <p className="join-subtitle">Scratch welcomes people of all genders.</p>
                <div className="join-gender-list">
                  {['Female', 'Male', 'Non-binary'].map((g) => (
                    <label key={g} className="join-gender-opt">
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={gender === g}
                        onChange={() => setGender(g)}
                      />
                      <span>{g}</span>
                    </label>
                  ))}
                  <label className="join-gender-opt">
                    <input
                      type="radio"
                      name="gender"
                      value="Other"
                      checked={gender === 'Other'}
                      onChange={() => setGender('Other')}
                    />
                    <span>Another gender:</span>
                    <input
                      type="text"
                      className="join-gender-input"
                      value={customGender}
                      onFocus={() => setGender('Other')}
                      onChange={(e) => setCustomGender(e.target.value)}
                    />
                  </label>
                  <label className="join-gender-opt">
                    <input
                      type="radio"
                      name="gender"
                      value="Prefer not to say"
                      checked={gender === 'Prefer not to say'}
                      onChange={() => setGender('Prefer not to say')}
                    />
                    <span>Prefer not to say</span>
                  </label>
                </div>
                <p className="join-private-note">We will keep this information private.</p>
              </div>
              <button type="submit" className="join-next-bar">Next</button>
            </form>
          )}

          {step === 5 && (
            <form onSubmit={handleCreateAccount}>
              <img src="/images/join-flow/email-header.png" alt="" className="join-header-img" />
              <div className="join-card-body join-centered">
                <h1 className="join-title">What&apos;s your email?</h1>
                <input
                  type="email"
                  className="join-input"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <p className="join-private-note">We will keep this information private.</p>
                {error && <div className="auth-error-msg" style={{ marginTop: 12 }}>{error}</div>}
              </div>
              <label className="join-tos-bar">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <span>
                  I confirm that I have read and agree to the{' '}
                  <Link to="/community_guidelines">Terms of Service</Link> and{' '}
                  <Link to="/about">Privacy Policy</Link>.
                </span>
              </label>
              <button type="submit" className="join-next-bar" disabled={busy}>
                {busy ? 'Creating Account…' : 'Create Your Account'}
              </button>
            </form>
          )}

          {step === 6 && (
            <div>
              <img src="/images/join-flow/welcome-header.png" alt="" className="join-header-img" />
              <div className="join-card-body join-centered">
                <h1 className="join-title">Welcome to Scratch, {username}!</h1>
                <p className="join-welcome-text">
                  You&apos;re now logged in! You can start exploring and creating projects.
                </p>
              </div>
              <button
                type="button"
                className="join-next-bar"
                onClick={() => navigate('/')}
              >
                Get Started &rarr;
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
