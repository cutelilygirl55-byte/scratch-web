const fs = require('fs');
const path = require('path');
const express = require('express');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
);

const {
  SEED_USERS,
  SEED_PROJECTS,
  SEED_STUDIOS,
  SEED_COMMENTS,
  SEED_NEWS
} = require('./server/seedData');

const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({ projectId: firebaseConfig.projectId });

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const app = express();
const PUBLIC_DIR = path.join(__dirname, 'public');
const DIST_DIR = path.join(__dirname, 'dist');

// Raw body parser for Scratch binary asset uploads BEFORE express.json()
app.post(
  '/api/assets/:md5ext',
  express.raw({ type: '*/*', limit: '900kb' }),
  async (req, res) => {
    try {
      const user = await verifyBearerToken(req);
      if (!user) {
        return res.status(401).json({ status: 'error', code: 'Unauthorized' });
      }
      const { md5ext } = req.params;
      if (!/^[a-f0-9]{32}\.(svg|png|jpg|jpeg|wav|mp3)$/i.test(md5ext)) {
        return res.status(400).json({ status: 'error', code: 'InvalidAssetId' });
      }
      const buf = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(req.body || '');
      if (buf.length === 0 || buf.length > 700 * 1024) {
        return res.status(413).json({ status: 'error', code: 'AssetTooLarge' });
      }
      const ext = md5ext.split('.').pop().toLowerCase();
      const mimeMap = {
        svg: 'image/svg+xml',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        wav: 'audio/wav',
        mp3: 'audio/mpeg'
      };
      await adminDb.collection('project_assets').doc(md5ext).set({
        md5ext,
        contentType: mimeMap[ext] || 'application/octet-stream',
        dataBase64: buf.toString('base64'),
        ownerId: user.uid,
        createdAt: new Date().toISOString()
      });
      return res.json({ status: 'ok', 'content-name': md5ext });
    } catch (err) {
      console.error('Asset upload error:', err.message);
      return res.status(500).json({ status: 'error', code: 'ServerError' });
    }
  }
);

app.use(express.json({ limit: '2mb' }));

async function verifyBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const idToken = header.slice(7).trim();
  if (!idToken) return null;
  try {
    return await adminAuth.verifyIdToken(idToken);
  } catch {
    return null;
  }
}

// No fake/demo content: purge any previously seeded demo docs once, then only real user content is shown.
let seedPromise = null;
async function ensureSeeded() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const batch = adminDb.batch();
      const purge = [
        ['users', SEED_USERS],
        ['projects', SEED_PROJECTS],
        ['studios', SEED_STUDIOS],
        ['comments', SEED_COMMENTS],
        ['news', SEED_NEWS]
      ];
      for (const [col, list] of purge) {
        for (const item of list) batch.delete(adminDb.collection(col).doc(item.id));
      }
      await batch.commit();
    } catch (err) {
      console.error('Demo purge warning:', err.message);
    }
  })();
  return seedPromise;
}

app.get('/api/health', async (_req, res) => {
  await ensureSeeded();
  res.json({ ok: true });
});

app.get('/api/auth/resolve-username', async (req, res) => {
  try {
    const raw = String(req.query.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!raw) return res.status(400).json({ error: 'Invalid username' });
    const snap = await adminDb.collection('usernames').doc(raw).get();
    if (snap.exists && snap.data().email) {
      return res.json({ email: snap.data().email });
    }
    return res.json({ email: `${raw}@scratch-web.local` });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register-username', async (req, res) => {
  try {
    const caller = await verifyBearerToken(req);
    if (!caller) return res.status(401).json({ error: 'Unauthorized' });
    const raw = String(req.body?.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!raw || !caller.email) return res.status(400).json({ error: 'Invalid username or email' });
    await adminDb.collection('usernames').doc(raw).set(
      {
        uid: caller.uid,
        username: String(req.body?.username || '').trim(),
        email: caller.email,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/send-verification', async (req, res) => {
  try {
    const caller = await verifyBearerToken(req);
    if (!caller) return res.status(401).json({ error: 'Unauthorized' });
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Email service not configured.' });
    }
    const requestedEmail = String(req.body?.newEmail || '').trim().toLowerCase();
    const targetEmail = requestedEmail && requestedEmail.includes('@') ? requestedEmail : caller.email;
    if (!targetEmail || !targetEmail.includes('@') || targetEmail.endsWith('@scratch-web.local')) {
      return res.status(400).json({ error: 'Please set a real email address first.' });
    }

    const origin = req.headers.origin || 'https://scratch.cloud.run';
    let verifyLink;
    if (requestedEmail && requestedEmail !== caller.email) {
      verifyLink = await adminAuth.generateVerifyAndChangeEmailLink(caller.email, requestedEmail, {
        url: origin
      });
    } else {
      verifyLink = await adminAuth.generateEmailVerificationLink(targetEmail, {
        url: origin
      });
    }

    const fromAddr = process.env.RESEND_FROM || 'Scratch Web <onboarding@resend.dev>';
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [targetEmail],
        subject: 'Confirm your email address',
        html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #d9d9d9; border-radius: 10px; overflow: hidden;">
            <div style="background: #855cd6; padding: 18px 24px; color: #ffffff; font-size: 20px; font-weight: 700;">
              Confirm your email
            </div>
            <div style="padding: 24px; color: #575e75; line-height: 1.6;">
              <p>Hi ${caller.name || 'Scratcher'},</p>
              <p>Click the button below to confirm your email address (<strong>${targetEmail}</strong>):</p>
              <p style="margin: 24px 0;">
                <a href="${verifyLink}" style="background: #855cd6; color: #ffffff; text-decoration: none; padding: 12px 22px; border-radius: 6px; font-weight: 700; display: inline-block;">
                  Confirm my email address
                </a>
              </p>
              <p style="font-size: 13px; color: #8a8fa3;">If you didn't request this, you can safely ignore this email.</p>
            </div>
          </div>
        `
      })
    });
    const resendJson = await resendRes.json().catch(() => ({}));
    if (!resendRes.ok) {
      return res.status(resendRes.status).json({
        error: resendJson.message || 'Resend rejected the email.'
      });
    }
    return res.json({ ok: true, id: resendJson.id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Public read-only endpoints backed directly by Firestore for signed-out visitors
app.get('/api/public/catalog', async (_req, res) => {
  try {
    await ensureSeeded();
    const [projSnap, studioSnap, newsSnap] = await Promise.all([
      adminDb.collection('projects').where('isPublic', '==', true).limit(100).get(),
      adminDb.collection('studios').limit(50).get(),
      adminDb.collection('news').limit(20).get()
    ]);
    const projects = projSnap.docs
      .map((d) => {
        const data = d.data();
        const { projectJson, ...summary } = data;
        return { id: d.id, ...summary };
      })
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    const studios = studioSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => Number(b.followersCount || 0) - Number(a.followersCount || 0));
    const news = newsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
    return res.json({ projects, studios, news });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/public/projects/:id', async (req, res) => {
  try {
    await ensureSeeded();
    const snap = await adminDb.collection('projects').doc(req.params.id).get();
    if (!snap.exists || !snap.data().isPublic) {
      return res.status(404).json({ error: 'Not found' });
    }
    return res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/public/studios/:id', async (req, res) => {
  try {
    await ensureSeeded();
    const snap = await adminDb.collection('studios').doc(req.params.id).get();
    if (!snap.exists) return res.status(404).json({ error: 'Not found' });
    return res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/public/users/:id', async (req, res) => {
  try {
    await ensureSeeded();
    const [userSnap, favSnap] = await Promise.all([
      adminDb.collection('users').doc(req.params.id).get(),
      adminDb
        .collection('interactions')
        .where('ownerId', '==', req.params.id)
        .where('kind', '==', 'favorite')
        .limit(50)
        .get()
    ]);
    if (!userSnap.exists) return res.status(404).json({ error: 'Not found' });
    return res.json({
      profile: { id: userSnap.id, ...userSnap.data() },
      favoriteIds: favSnap.docs.map((d) => d.data().targetId)
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/public/comments', async (req, res) => {
  try {
    await ensureSeeded();
    const targetType = String(req.query.targetType || '');
    const targetId = String(req.query.targetId || '');
    if (!['project', 'studio', 'user'].includes(targetType) || !targetId) {
      return res.json({ comments: [] });
    }
    const snap = await adminDb
      .collection('comments')
      .where('targetType', '==', targetType)
      .where('targetId', '==', targetId)
      .limit(100)
      .get();
    const comments = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    return res.json({ comments });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Load Scratch 3.0 serialized VM JSON for the GUI player & editor
app.get('/api/projects/:id/sb3json', async (req, res) => {
  try {
    await ensureSeeded();
    const snap = await adminDb.collection('projects').doc(req.params.id).get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const data = snap.data();
    if (!data.isPublic) {
      const caller = await verifyBearerToken(req);
      if (!caller || caller.uid !== data.ownerId) {
        return res.status(403).json({ error: 'This project is currently unshared' });
      }
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(data.projectJson);
  } catch (err) {
    console.error('sb3json fetch error:', err.message);
    return res.status(500).json({ error: 'Failed to load project data' });
  }
});

// Deduplicated view counter for public projects
const recentViews = new Map();
app.post('/api/projects/:id/view', async (req, res) => {
  try {
    const projectId = req.params.id;
    const key = `${req.ip}:${projectId}`;
    const now = Date.now();
    if (recentViews.has(key) && now - recentViews.get(key) < 60_000) {
      return res.json({ counted: false });
    }
    recentViews.set(key, now);
    if (recentViews.size > 5000) recentViews.clear();

    const ref = adminDb.collection('projects').doc(projectId);
    const snap = await ref.get();
    if (!snap.exists || !snap.data().isPublic) {
      return res.status(404).json({ error: 'Not found' });
    }
    await ref.update({ viewsCount: FieldValue.increment(1) });
    return res.json({ counted: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Notify original project author & increment remixCount when someone remixes a public project
app.post('/api/projects/:id/remix-notify', async (req, res) => {
  try {
    const caller = await verifyBearerToken(req);
    if (!caller) return res.status(401).json({ error: 'Sign-in required' });

    const { remixProjectId, remixTitle, actorName, actorAvatar } = req.body || {};
    const origRef = adminDb.collection('projects').doc(req.params.id);
    const origSnap = await origRef.get();
    if (!origSnap.exists || !origSnap.data().isPublic) {
      return res.status(404).json({ error: 'Original project not found' });
    }
    const orig = origSnap.data();
    await origRef.update({ remixCount: FieldValue.increment(1) });

    if (orig.ownerId && orig.ownerId !== caller.uid) {
      await adminDb.collection('messages').add({
        recipientId: orig.ownerId,
        actorId: caller.uid,
        actorName: String(actorName || caller.name || 'Scratcher').slice(0, 80),
        actorAvatar: String(actorAvatar || caller.picture || '/images/emoji/meow.png').slice(0, 2048),
        type: 'remix',
        targetType: 'project',
        targetId: String(remixProjectId || req.params.id).slice(0, 128),
        targetTitle: String(remixTitle || orig.title).slice(0, 120),
        snippet: `remixed your project "${orig.title}"`,
        read: false,
        createdAt: new Date().toISOString()
      });
    }
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Atomic toggle for Loves, Favorites, Studio Follows, and User Follows
app.post('/api/interact', async (req, res) => {
  try {
    const caller = await verifyBearerToken(req);
    if (!caller) return res.status(401).json({ error: 'Sign-in required' });

    const { kind, targetId, actorName, actorAvatar } = req.body || {};
    const allowedKinds = ['love', 'favorite', 'follow_studio', 'follow_user'];
    if (!allowedKinds.includes(kind) || typeof targetId !== 'string' || !targetId.trim() || targetId.length > 128) {
      return res.status(400).json({ error: 'Invalid interaction parameters' });
    }

    const cleanTargetId = targetId.trim();
    const interactionId = `${caller.uid}_${kind}_${cleanTargetId}`;
    const interRef = adminDb.collection('interactions').doc(interactionId);

    const result = await adminDb.runTransaction(async (tx) => {
      const interSnap = await tx.get(interRef);
      let targetTitle = '';
      let recipientId = '';
      let targetType = 'project';

      if (kind === 'love' || kind === 'favorite') {
        const projRef = adminDb.collection('projects').doc(cleanTargetId);
        const projSnap = await tx.get(projRef);
        if (!projSnap.exists || (!projSnap.data().isPublic && projSnap.data().ownerId !== caller.uid)) {
          throw new Error('Project unavailable');
        }
        const proj = projSnap.data();
        targetTitle = proj.title;
        recipientId = proj.ownerId;
        targetType = 'project';
        const field = kind === 'love' ? 'lovesCount' : 'favoritesCount';
        const currentVal = Number(proj[field] || 0);
        const nextVal = interSnap.exists ? Math.max(0, currentVal - 1) : currentVal + 1;
        tx.update(projRef, { [field]: nextVal });
      } else if (kind === 'follow_studio') {
        const studioRef = adminDb.collection('studios').doc(cleanTargetId);
        const studioSnap = await tx.get(studioRef);
        if (!studioSnap.exists) throw new Error('Studio unavailable');
        const studio = studioSnap.data();
        targetTitle = studio.title;
        recipientId = studio.ownerId;
        targetType = 'studio';
        const currentVal = Number(studio.followersCount || 0);
        const nextVal = interSnap.exists ? Math.max(0, currentVal - 1) : currentVal + 1;
        tx.update(studioRef, { followersCount: nextVal });
      } else if (kind === 'follow_user') {
        const userRef = adminDb.collection('users').doc(cleanTargetId);
        const userSnap = await tx.get(userRef);
        targetTitle = userSnap.exists ? userSnap.data().username : 'Scratcher';
        recipientId = cleanTargetId;
        targetType = 'user';
      }

      if (interSnap.exists) {
        tx.delete(interRef);
        return { active: false };
      } else {
        const nowIso = new Date().toISOString();
        tx.set(interRef, {
          ownerId: caller.uid,
          kind,
          targetId: cleanTargetId,
          targetTitle: String(targetTitle).slice(0, 120),
          createdAt: nowIso
        });
        if (recipientId && recipientId !== caller.uid) {
          const msgRef = adminDb.collection('messages').doc();
          const msgType = kind === 'follow_studio' || kind === 'follow_user' ? 'follow' : kind;
          tx.set(msgRef, {
            recipientId,
            actorId: caller.uid,
            actorName: String(actorName || caller.name || 'Scratcher').slice(0, 80),
            actorAvatar: String(actorAvatar || caller.picture || '/images/emoji/meow.png').slice(0, 2048),
            type: msgType,
            targetType,
            targetId: cleanTargetId,
            targetTitle: String(targetTitle).slice(0, 120),
            snippet:
              kind === 'love'
                ? `loved your project "${targetTitle}"`
                : kind === 'favorite'
                  ? `favorited your project "${targetTitle}"`
                  : kind === 'follow_studio'
                    ? `is now following your studio "${targetTitle}"`
                    : 'is now following you on Scratch!',
            read: false,
            createdAt: nowIso
          });
        }
        return { active: true };
      }
    });

    return res.json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// Add a public project to an openToAll or owned studio
app.post('/api/studios/:id/add-project', async (req, res) => {
  try {
    const caller = await verifyBearerToken(req);
    if (!caller) return res.status(401).json({ error: 'Sign-in required' });

    const { projectId, action = 'add', actorName, actorAvatar } = req.body || {};
    if (typeof projectId !== 'string' || !projectId.trim()) {
      return res.status(400).json({ error: 'Missing projectId' });
    }
    const studioRef = adminDb.collection('studios').doc(req.params.id);
    const projRef = adminDb.collection('projects').doc(projectId.trim());
    const [studioSnap, projSnap] = await Promise.all([studioRef.get(), projRef.get()]);

    if (!studioSnap.exists) return res.status(404).json({ error: 'Studio not found' });
    if (!projSnap.exists || !projSnap.data().isPublic) {
      return res.status(400).json({ error: 'Only shared public projects can be added to a studio' });
    }

    const studio = studioSnap.data();
    const proj = projSnap.data();
    const isStudioOwner = studio.ownerId === caller.uid;
    const isProjOwner = proj.ownerId === caller.uid;

    if (action === 'remove') {
      if (!isStudioOwner && !isProjOwner) {
        return res.status(403).json({ error: 'Not authorized to remove from this studio' });
      }
      const nextIds = (studio.projectIds || []).filter((id) => id !== projectId.trim());
      await studioRef.update({ projectIds: nextIds, updatedAt: new Date().toISOString() });
      return res.json({ ok: true, projectIds: nextIds });
    }

    if (!isStudioOwner && !studio.openToAll) {
      return res.status(403).json({ error: 'Only the studio host can add projects to this studio' });
    }

    const currentIds = Array.isArray(studio.projectIds) ? studio.projectIds : [];
    if (currentIds.includes(projectId.trim())) {
      return res.json({ ok: true, projectIds: currentIds, alreadyAdded: true });
    }
    if (currentIds.length >= 200) {
      return res.status(400).json({ error: 'Studio has reached the 200 project limit' });
    }
    const nextIds = [projectId.trim(), ...currentIds];
    await studioRef.update({ projectIds: nextIds, updatedAt: new Date().toISOString() });

    if (proj.ownerId && proj.ownerId !== caller.uid) {
      await adminDb.collection('messages').add({
        recipientId: proj.ownerId,
        actorId: caller.uid,
        actorName: String(actorName || caller.name || 'Scratcher').slice(0, 80),
        actorAvatar: String(actorAvatar || caller.picture || '/images/emoji/meow.png').slice(0, 2048),
        type: 'follow',
        targetType: 'studio',
        targetId: req.params.id,
        targetTitle: studio.title,
        snippet: `added your project "${proj.title}" to studio "${studio.title}"`,
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    return res.json({ ok: true, projectIds: nextIds });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Deliver a comment inbox notification after a verified client comment write
app.post('/api/comments/notify', async (req, res) => {
  try {
    const caller = await verifyBearerToken(req);
    if (!caller) return res.status(401).json({ error: 'Sign-in required' });

    const { commentId } = req.body || {};
    if (!commentId || typeof commentId !== 'string') {
      return res.status(400).json({ error: 'Missing commentId' });
    }
    const commentSnap = await adminDb.collection('comments').doc(commentId).get();
    if (!commentSnap.exists || commentSnap.data().ownerId !== caller.uid) {
      return res.status(403).json({ error: 'Comment verification failed' });
    }
    const c = commentSnap.data();
    let recipientId = '';
    let targetTitle = '';
    if (c.targetType === 'project') {
      const p = await adminDb.collection('projects').doc(c.targetId).get();
      if (p.exists) {
        recipientId = p.data().ownerId;
        targetTitle = p.data().title;
      }
    } else if (c.targetType === 'studio') {
      const s = await adminDb.collection('studios').doc(c.targetId).get();
      if (s.exists) {
        recipientId = s.data().ownerId;
        targetTitle = s.data().title;
      }
    } else if (c.targetType === 'user') {
      recipientId = c.targetId;
      targetTitle = 'your profile';
    }

    if (recipientId && recipientId !== caller.uid) {
      await adminDb.collection('messages').add({
        recipientId,
        actorId: caller.uid,
        actorName: c.authorName,
        actorAvatar: c.authorAvatar,
        type: 'comment',
        targetType: c.targetType,
        targetId: c.targetId,
        targetTitle: String(targetTitle).slice(0, 120),
        snippet: String(c.content).slice(0, 240),
        read: false,
        createdAt: new Date().toISOString()
      });
    }
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Same-origin Scratch Asset Service (local static -> Firestore custom assets -> Scratch CDN cache proxy)
const assetMemoryCache = new Map();
async function serveScratchAsset(req, res) {
  const { md5ext } = req.params;
  if (!/^[a-zA-Z0-9._-]+$/.test(md5ext)) {
    return res.status(400).end();
  }

  // 1. Check bundled public/static/assets
  const localPath = path.join(PUBLIC_DIR, 'static', 'assets', md5ext);
  if (fs.existsSync(localPath)) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.sendFile(localPath);
  }

  // 2. Check in-memory LRU cache
  if (assetMemoryCache.has(md5ext)) {
    const cached = assetMemoryCache.get(md5ext);
    res.setHeader('Content-Type', cached.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(cached.buffer);
  }

  // 3. Check custom painted/recorded assets in Firestore
  try {
    const customDoc = await adminDb.collection('project_assets').doc(md5ext).get();
    if (customDoc.exists) {
      const d = customDoc.data();
      const buffer = Buffer.from(d.dataBase64, 'base64');
      res.setHeader('Content-Type', d.contentType || 'application/octet-stream');
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      return res.send(buffer);
    }
  } catch (err) {
    console.warn('Firestore asset lookup warning:', err.message);
  }

  // 4. Proxy official Scratch 3.0 Library CDN asset
  try {
    const upstream = await fetch(
      `https://cdn.assets.scratch.mit.edu/internalapi/asset/${encodeURIComponent(md5ext)}/get/`
    );
    if (!upstream.ok) {
      return res.status(upstream.status).end();
    }
    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
    const arrayBuf = await upstream.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);

    if (buffer.length < 512 * 1024) {
      if (assetMemoryCache.size > 250) {
        const oldestKey = assetMemoryCache.keys().next().value;
        assetMemoryCache.delete(oldestKey);
      }
      assetMemoryCache.set(md5ext, { contentType, buffer });
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(buffer);
  } catch (err) {
    console.error('Scratch CDN proxy error:', err.message);
    return res.status(502).end();
  }
}

app.get('/internalapi/asset/:md5ext/get/', serveScratchAsset);
app.get('/internalapi/asset/:md5ext/get', serveScratchAsset);
app.get('/api/assets/:md5ext/get/', serveScratchAsset);
app.get('/api/assets/:md5ext/get', serveScratchAsset);

// Resolve nested relative worker/chunk/blocks-media requests from sub-routes like /projects/:id/editor
app.use((req, res, next) => {
  const match = req.path.match(/\/(static\/(?:blocks-media|assets)\/.+|chunks\/.+|extension-worker\.js)$/);
  if (match && req.path !== `/${match[1]}`) {
    const candidate = path.join(PUBLIC_DIR, match[1]);
    if (candidate.startsWith(PUBLIC_DIR) && fs.existsSync(candidate)) {
      return res.sendFile(candidate);
    }
  }
  return next();
});

app.use(express.static(DIST_DIR));
app.use(express.static(PUBLIC_DIR));

app.get('*', async (_req, res) => {
  ensureSeeded();
  const distIndex = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(distIndex)) {
    return res.sendFile(distIndex);
  }
  return res.sendFile(path.join(__dirname, 'index.html'));
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  ensureSeeded();
  console.log(`Scratch server listening at http://localhost:${port}`);
});
