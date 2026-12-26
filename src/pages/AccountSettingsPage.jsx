import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useScratch } from '../context/ScratchContext';
import {
  changeUserEmail,
  changeUserPassword,
  deleteCurrentUserAccount,
  resendVerificationEmail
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

export default function AccountSettingsPage() {
  const navigate = useNavigate();
  const { currentUser, userProfile, updateMyProfile, handleSignOut, requireSignIn } = useScratch();
  const [tab, setTab] = useState('account');

  // Account tab
  const [location, setLocation] = useState(userProfile?.country || 'United States');
  const [catEars, setCatEars] = useState(Boolean(userProfile?.catEars));
  const [accountMsg, setAccountMsg] = useState('');

  // Password tab
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  // Email tab
  const [resendPw, setResendPw] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [changeEmailPw, setChangeEmailPw] = useState('');
  const [emailMsg, setEmailMsg] = useState('');
  const [emailErr, setEmailErr] = useState('');

  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (userProfile?.country) setLocation(userProfile.country);
    if (typeof userProfile?.catEars === 'boolean') setCatEars(userProfile.catEars);
  }, [userProfile]);

  if (!currentUser) {
    return (
      <div className="scratch-container">
        <div className="scratch-box">
          <div className="scratch-box-header">
            <h2>Account Settings</h2>
          </div>
          <div className="scratch-box-body" style={{ textAlign: 'center', padding: 36 }}>
            <p style={{ marginBottom: 14 }}>Please sign in to view your Account Settings.</p>
            <button type="button" className="btn-scratch btn-purple" onClick={() => requireSignIn('signin')}>
              Sign in
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayUsername =
    userProfile?.username || (currentUser.displayName || 'Scratcher').replace(/\s+/g, '');

  async function saveAccount(e) {
    e.preventDefault();
    setBusy(true);
    setAccountMsg('');
    try {
      await updateMyProfile({ country: location, catEars });
      setAccountMsg('Your changes have been saved.');
    } catch (err) {
      setAccountMsg(err?.message || 'Could not save changes.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteAccount() {
    if (!window.confirm('Are you sure you want to permanently delete your account?')) return;
    setBusy(true);
    try {
      await deleteCurrentUserAccount();
      navigate('/');
    } catch (err) {
      setAccountMsg(err?.message || 'Please sign out and sign back in before deleting your account.');
    } finally {
      setBusy(false);
    }
  }

  async function submitPasswordChange(e) {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    if (newPw.length < 6) {
      setPwErr('New password must be at least 6 characters.');
      return;
    }
    if (newPw !== confirmPw) {
      setPwErr('New passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await changeUserPassword(oldPw, newPw);
      setPwMsg('Password updated! Signing you out so you can log back in…');
      setTimeout(async () => {
        await handleSignOut();
        requireSignIn('signin');
      }, 1200);
    } catch (err) {
      setPwErr(err?.message || 'Could not change password. Check your old password.');
    } finally {
      setBusy(false);
    }
  }

  async function submitResend(e) {
    e.preventDefault();
    setEmailMsg('');
    setEmailErr('');
    setBusy(true);
    try {
      await resendVerificationEmail();
      setEmailMsg(`Confirmation email sent to ${currentUser.email}. Check your inbox and Spam folder.`);
      setResendPw('');
    } catch (err) {
      setEmailErr(err?.message || 'Could not resend email right now.');
    } finally {
      setBusy(false);
    }
  }

  async function submitChangeEmail(e) {
    e.preventDefault();
    setEmailMsg('');
    setEmailErr('');
    if (!newEmail.includes('@')) {
      setEmailErr('Please enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      await changeUserEmail(newEmail, changeEmailPw);
      setEmailMsg(`Verification link sent to ${newEmail}. Click it to complete the email change.`);
      setNewEmail('');
      setChangeEmailPw('');
    } catch (err) {
      setEmailErr(err?.message || 'Could not change email. Check your password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="scratch-container">
      <div className="settings-layout">
        <aside className="settings-sidebar" aria-label="Account Settings Tabs">
          <button
            type="button"
            className={`settings-tab${tab === 'account' ? ' active' : ''}`}
            onClick={() => setTab('account')}
          >
            Account
          </button>
          <button
            type="button"
            className={`settings-tab${tab === 'password' ? ' active' : ''}`}
            onClick={() => setTab('password')}
          >
            Password
          </button>
          <button
            type="button"
            className={`settings-tab${tab === 'email' ? ' active' : ''}`}
            onClick={() => setTab('email')}
          >
            Email
          </button>
        </aside>

        <section className="settings-card">
          <div className="settings-card-header">
            <h1>Account Settings</h1>
          </div>

          <div className="settings-card-body">
            {tab === 'account' && (
              <form onSubmit={saveAccount} className="settings-form">
                <h2 className="settings-subheading">Edit your account settings</h2>

                <div className="settings-field">
                  <label>Username</label>
                  <div className="settings-static-val">{displayUsername}</div>
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-location">Location</label>
                  <select
                    id="settings-location"
                    className="settings-select"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="settings-field">
                  <label>Show cat ears on your avatar?</label>
                  <div className="settings-radios">
                    <label className="settings-radio-opt">
                      <input
                        type="radio"
                        name="catEars"
                        checked={catEars}
                        onChange={() => setCatEars(true)}
                      />
                      <span>Yes</span>
                    </label>
                    <label className="settings-radio-opt">
                      <input
                        type="radio"
                        name="catEars"
                        checked={!catEars}
                        onChange={() => setCatEars(false)}
                      />
                      <span>No</span>
                    </label>
                  </div>
                </div>

                {accountMsg && <div className="settings-notice">{accountMsg}</div>}

                <div>
                  <button type="submit" className="settings-gray-btn" disabled={busy}>
                    Save my Changes
                  </button>
                </div>

                <div style={{ marginTop: 18 }}>
                  <button
                    type="button"
                    className="settings-delete-link"
                    onClick={handleDeleteAccount}
                    disabled={busy}
                  >
                    I want to delete my account
                  </button>
                </div>
              </form>
            )}

            {tab === 'password' && (
              <form onSubmit={submitPasswordChange} className="settings-form">
                <p className="settings-intro">
                  After changing your password, you will be prompted to log back in.
                </p>

                <div className="settings-field">
                  <label htmlFor="old-pw">Old password:</label>
                  <input
                    id="old-pw"
                    type="password"
                    className="settings-input"
                    value={oldPw}
                    onChange={(e) => setOldPw(e.target.value)}
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="new-pw">New password:</label>
                  <input
                    id="new-pw"
                    type="password"
                    className="settings-input"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="confirm-pw">New password confirmation:</label>
                  <input
                    id="confirm-pw"
                    type="password"
                    className="settings-input"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    required
                  />
                </div>

                {pwErr && <div className="auth-error-msg">{pwErr}</div>}
                {pwMsg && <div className="settings-notice">{pwMsg}</div>}

                <div>
                  <button type="submit" className="settings-gray-btn" disabled={busy}>
                    Change Password
                  </button>
                </div>
              </form>
            )}

            {tab === 'email' && (
              <div className="settings-form">
                {currentUser.emailVerified ? (
                  <h2 className="settings-email-confirmed">Your email address is confirmed</h2>
                ) : (
                  <>
                    <h2 className="settings-email-unconfirmed">Your email address is unconfirmed</h2>
                    <p className="settings-intro">
                      If you want to share and comment, simply click the link in the email sent to you at:
                    </p>
                  </>
                )}

                <div className="settings-field">
                  <label>Current Email Address</label>
                  <div className="settings-static-val">{currentUser.email || 'None'}</div>
                </div>

                {!currentUser.emailVerified && (
                  <form onSubmit={submitResend} className="settings-subform">
                    <p className="settings-intro">
                      Can&apos;t find the confirmation email? Check your spam folder, or resend below:
                    </p>
                    <div className="settings-field">
                      <label htmlFor="resend-pw">Confirm password:</label>
                      <input
                        id="resend-pw"
                        type="password"
                        className="settings-input"
                        value={resendPw}
                        onChange={(e) => setResendPw(e.target.value)}
                      />
                    </div>
                    <div>
                      <button type="submit" className="settings-orange-btn" disabled={busy}>
                        Resend
                      </button>
                    </div>
                  </form>
                )}

                <hr className="settings-divider" />

                <form onSubmit={submitChangeEmail} className="settings-subform">
                  <h2 className="settings-subheading">Change your email address</h2>

                  <div className="settings-field">
                    <label>Current Email</label>
                    <div className="settings-static-val">{currentUser.email || 'None'}</div>
                  </div>

                  <div className="settings-field">
                    <label htmlFor="new-email">Type new Email:</label>
                    <input
                      id="new-email"
                      type="email"
                      className="settings-input"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="settings-field">
                    <label htmlFor="change-email-pw">Confirm password:</label>
                    <input
                      id="change-email-pw"
                      type="password"
                      className="settings-input"
                      value={changeEmailPw}
                      onChange={(e) => setChangeEmailPw(e.target.value)}
                      required
                    />
                  </div>

                  {emailErr && <div className="auth-error-msg">{emailErr}</div>}
                  {emailMsg && <div className="settings-notice">{emailMsg}</div>}

                  <div>
                    <button type="submit" className="settings-gray-btn" disabled={busy}>
                      Change Email
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
