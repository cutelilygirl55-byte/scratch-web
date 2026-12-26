import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updatePassword,
  updateProfile,
  verifyBeforeUpdateEmail
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

export function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email
        })) || []
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function normalizeLocalhostForAuth() {
  if (typeof window === 'undefined') return false;
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return true;
  }
  return false;
}

export function isEmbeddedIframe() {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export async function signInWithGooglePopup() {
  if (normalizeLocalhostForAuth()) return null;
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInWithApplePopup() {
  if (normalizeLocalhostForAuth()) return null;
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

function toAuthEmail(usernameOrEmail) {
  const cleaned = String(usernameOrEmail || '').trim();
  if (cleaned.includes('@')) return cleaned.toLowerCase();
  const safe = cleaned.toLowerCase().replace(/[^a-z0-9._-]/g, '');
  if (!safe) throw new Error('Please enter a valid username.');
  return `${safe}@scratch-web.local`;
}

export async function signInWithUsernamePassword(usernameOrEmail, password) {
  let email;
  const cleaned = String(usernameOrEmail || '').trim();
  if (cleaned.includes('@')) {
    email = cleaned.toLowerCase();
  } else {
    try {
      const res = await fetch(`/api/auth/resolve-username?username=${encodeURIComponent(cleaned)}`);
      const data = res.ok ? await res.json() : null;
      email = data?.email || toAuthEmail(cleaned);
    } catch {
      email = toAuthEmail(cleaned);
    }
  }
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signUpWithUsernamePassword(username, password, realEmail = '') {
  const displayName = String(username || '').trim().replace(/\s+/g, '');
  if (displayName.length < 3) {
    throw new Error('Username must be at least 3 characters.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  const email = realEmail && realEmail.includes('@') ? realEmail.trim().toLowerCase() : toAuthEmail(displayName);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  try {
    const token = await cred.user.getIdToken();
    await fetch('/api/auth/register-username', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ username: displayName })
    });
  } catch {
    // Non-blocking
  }
  if (realEmail && realEmail.includes('@')) {
    try {
      const token = await cred.user.getIdToken();
      await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({})
      });
    } catch {
      // Non-blocking
    }
  }
  return cred.user;
}

export async function resendVerificationEmail() {
  if (!auth.currentUser) throw new Error('Not signed in');
  const token = await auth.currentUser.getIdToken();
  const res = await fetch('/api/auth/send-verification', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({})
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'Could not send verification email.');
}

export async function sendPasswordResetForUser(usernameOrEmail) {
  const cleaned = String(usernameOrEmail || '').trim();
  if (!cleaned) throw new Error('Enter your username or email first.');
  let email = cleaned;
  if (!cleaned.includes('@')) {
    const res = await fetch(`/api/auth/resolve-username?username=${encodeURIComponent(cleaned)}`);
    const data = res.ok ? await res.json() : null;
    email = data?.email || toAuthEmail(cleaned);
  }
  await sendPasswordResetEmail(auth, email);
}

export async function changeUserPassword(oldPassword, newPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Please sign in first.');
  const cred = EmailAuthProvider.credential(user.email, oldPassword);
  await reauthenticateWithCredential(user, cred);
  await updatePassword(user, newPassword);
}

export async function changeUserEmail(newEmail, currentPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Please sign in first.');
  const cred = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, cred);
  const token = await user.getIdToken();
  const res = await fetch('/api/auth/send-verification', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ newEmail: newEmail.trim().toLowerCase() })
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'Could not send verification email.');
}

export async function deleteCurrentUserAccount() {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in.');
  await deleteUser(user);
}
