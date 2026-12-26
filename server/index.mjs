import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import {
  SESSION_COOKIE_NAME,
  SessionStore,
  RateLimiter,
  atomicWriteJson,
  ensureAuthFile,
  hashPassword,
  readJsonOrDefault,
  verifyPassword,
} from './auth.mjs';
import { createDefaultPortfolio } from './seedData.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const PORTFOLIO_FILE = path.join(DATA_DIR, 'portfolio.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

for (const sub of ['profile', 'certificates', 'resume', 'projects']) {
  fs.mkdirSync(path.join(UPLOADS_DIR, sub), { recursive: true });
}
fs.mkdirSync(DATA_DIR, { recursive: true });

// Ensure seed data exists
ensureAuthFile(AUTH_FILE);
if (!fs.existsSync(PORTFOLIO_FILE)) {
  atomicWriteJson(PORTFOLIO_FILE, createDefaultPortfolio());
}
if (!fs.existsSync(MESSAGES_FILE)) {
  atomicWriteJson(MESSAGES_FILE, []);
}

const sessionStore = new SessionStore(SESSIONS_FILE);
const loginLimiter = new RateLimiter({ windowMs: 15 * 60_000, max: 15 });
const contactLimiter = new RateLimiter({ windowMs: 10 * 60_000, max: 8 });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '4mb' }));
app.use(cookieParser());

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve uploaded files safely
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (filePath.toLowerCase().endsWith('.pdf')) {
        res.setHeader('Content-Type', 'application/pdf');
      }
    },
  })
);

function getPortfolio() {
  return readJsonOrDefault(PORTFOLIO_FILE, createDefaultPortfolio());
}

function savePortfolio(portfolio) {
  portfolio.updatedAt = new Date().toISOString();
  atomicWriteJson(PORTFOLIO_FILE, portfolio);
  return portfolio;
}

function getMessages() {
  return readJsonOrDefault(MESSAGES_FILE, []);
}

function saveMessages(messages) {
  atomicWriteJson(MESSAGES_FILE, messages);
}

function safeUnlinkUpload(publicUrl) {
  if (!publicUrl || typeof publicUrl !== 'string' || !publicUrl.startsWith('/uploads/')) return;
  const rel = publicUrl.replace(/^\/uploads\//, '');
  const full = path.resolve(UPLOADS_DIR, rel);
  if (!full.startsWith(UPLOADS_DIR)) return;
  try {
    if (fs.existsSync(full)) fs.unlinkSync(full);
  } catch {
    // ignore cleanup failures
  }
}

function createUploader(subFolder, allowedExts) {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dest = path.join(UPLOADS_DIR, subFolder);
      fs.mkdirSync(dest, { recursive: true });
      cb(null, dest);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const base = path
        .basename(file.originalname || 'file', ext)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 42);
      const unique = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      cb(null, `${base || 'asset'}-${unique}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedExts.includes(ext)) {
        cb(new Error(`Unsupported file type (${ext}). Allowed: ${allowedExts.join(', ')}`));
        return;
      }
      cb(null, true);
    },
  });
}

const uploadProfile = createUploader('profile', ['.jpg', '.jpeg', '.png', '.webp']);
const uploadCertificate = createUploader('certificates', ['.pdf', '.jpg', '.jpeg', '.png', '.webp']);
const uploadResume = createUploader('resume', ['.pdf']);
const uploadProject = createUploader('projects', ['.jpg', '.jpeg', '.png', '.webp']);

function requireOwner(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  const session = sessionStore.get(token);
  if (!session) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  req.ownerSession = session;
  next();
}

function parseJsonField(val, fallback) {
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val ?? fallback;
}

// ---------- PUBLIC ROUTES ----------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'srinavin-portfolio-api' });
});

app.get('/api/portfolio', (_req, res) => {
  res.json(getPortfolio());
});

app.post('/api/contact', (req, res) => {
  const key = req.ip || 'unknown';
  const rate = contactLimiter.check(key);
  if (!rate.allowed) {
    res.status(429).json({ error: `Too many messages sent. Try again in ${rate.retryAfterSec}s.` });
    return;
  }

  const name = String(req.body?.name || '').trim().slice(0, 120);
  const email = String(req.body?.email || '').trim().slice(0, 160);
  const subject = String(req.body?.subject || '').trim().slice(0, 180);
  const message = String(req.body?.message || '').trim().slice(0, 3000);

  if (!name || !email || !message) {
    res.status(400).json({ error: 'Name, email, and message are required.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }

  const messages = getMessages();
  const entry = {
    id: `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name,
    email,
    subject: subject || 'Portfolio Inquiry',
    message,
    read: false,
    createdAt: new Date().toISOString(),
  };
  messages.unshift(entry);
  saveMessages(messages);
  res.status(201).json({ ok: true, id: entry.id });
});

// ---------- AUTH ROUTES ----------

app.get('/api/auth/me', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  const session = sessionStore.get(token);
  if (!session) {
    res.json({ authenticated: false });
    return;
  }
  const auth = readJsonOrDefault(AUTH_FILE, {});
  res.json({
    authenticated: true,
    username: session.username,
    displayName: auth.displayName || 'R. Srinavin',
  });
});

app.post('/api/auth/login', (req, res) => {
  const key = req.ip || 'unknown';
  const rate = loginLimiter.check(key);
  if (!rate.allowed) {
    res.status(429).json({
      error: `Too many login attempts. Please wait ${rate.retryAfterSec} seconds.`,
    });
    return;
  }

  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const auth = ensureAuthFile(AUTH_FILE);
  const usernameMatches = username.toLowerCase() === String(auth.username).toLowerCase();
  const passwordMatches = verifyPassword(password, auth.salt, auth.hash);

  if (!usernameMatches || !passwordMatches) {
    res.status(401).json({ error: 'Invalid Owner ID username or password.' });
    return;
  }

  loginLimiter.reset(key);
  const { token, maxAge } = sessionStore.create(auth.username);
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && req.secure,
    maxAge,
    path: '/',
  });

  res.json({
    authenticated: true,
    username: auth.username,
    displayName: auth.displayName || 'R. Srinavin',
  });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  sessionStore.revoke(token);
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

// ---------- PROTECTED OWNER ROUTES ----------

app.post('/api/admin/change-credentials', requireOwner, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newUsername = String(req.body?.newUsername || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  const auth = ensureAuthFile(AUTH_FILE);
  if (!verifyPassword(currentPassword, auth.salt, auth.hash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  if (!newUsername && !newPassword) {
    res.status(400).json({ error: 'Provide a new username or password.' });
    return;
  }
  if (newPassword && newPassword.length < 6) {
    res.status(400).json({ error: 'New password must be at least 6 characters.' });
    return;
  }
  if (newUsername && newUsername.length < 3) {
    res.status(400).json({ error: 'Username must be at least 3 characters.' });
    return;
  }

  const next = { ...auth, updatedAt: new Date().toISOString() };
  if (newUsername) next.username = newUsername;
  if (newPassword) {
    const { salt, hash } = hashPassword(newPassword);
    next.salt = salt;
    next.hash = hash;
  }
  atomicWriteJson(AUTH_FILE, next);

  // Rotate sessions and issue fresh cookie
  sessionStore.revokeAll();
  const { token, maxAge } = sessionStore.create(next.username);
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && req.secure,
    maxAge,
    path: '/',
  });

  res.json({ ok: true, username: next.username });
});

app.put('/api/admin/portfolio', requireOwner, (req, res) => {
  const current = getPortfolio();
  const patch = req.body || {};

  const allowedKeys = [
    'profile',
    'social',
    'education',
    'skills',
    'interests',
    'careerGoals',
    'resume',
  ];

  const next = { ...current };
  for (const key of allowedKeys) {
    if (patch[key] !== undefined) {
      if (key === 'profile') {
        next.profile = { ...current.profile, ...patch.profile };
      } else if (key === 'social') {
        next.social = { ...current.social, ...patch.social };
      } else if (key === 'resume') {
        next.resume = { ...current.resume, ...patch.resume };
      } else {
        next[key] = patch[key];
      }
    }
  }

  savePortfolio(next);
  res.json(next);
});

app.post('/api/admin/profile-photo', requireOwner, uploadProfile.single('photo'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Please select an image file.' });
    return;
  }
  const current = getPortfolio();
  const prevUrl = current.profile?.photoUrl;
  const newUrl = `/uploads/profile/${req.file.filename}`;
  current.profile = { ...current.profile, photoUrl: newUrl };
  savePortfolio(current);
  if (prevUrl && prevUrl !== newUrl) {
    safeUnlinkUpload(prevUrl);
  }
  res.json({ ok: true, photoUrl: newUrl, portfolio: current });
});

// Certificates CRUD
app.post('/api/admin/certificates', requireOwner, uploadCertificate.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Certificate file (PDF or image) is required.' });
    return;
  }
  const body = req.body || {};
  const title = String(body.title || '').trim();
  const issuer = String(body.issuer || '').trim();
  if (!title || !issuer) {
    safeUnlinkUpload(`/uploads/certificates/${req.file.filename}`);
    res.status(400).json({ error: 'Title and issuer are required.' });
    return;
  }

  const ext = path.extname(req.file.filename).toLowerCase();
  const fileType = ext === '.pdf' ? 'pdf' : 'image';
  const portfolio = getPortfolio();
  const cert = {
    id: `cert-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title,
    subtitle: String(body.subtitle || 'Certificate').trim(),
    issuer,
    platform: String(body.platform || '').trim(),
    category: String(body.category || 'Technology').trim(),
    issueDate: String(body.issueDate || '').trim(),
    duration: String(body.duration || '').trim(),
    credentialId: String(body.credentialId || '').trim(),
    validationCode: String(body.validationCode || '').trim(),
    grade: String(body.grade || '').trim(),
    description: String(body.description || '').trim(),
    skills: parseJsonField(body.skills, [])
      .map((s) => String(s).trim())
      .filter(Boolean),
    highlights: parseJsonField(body.highlights, [])
      .map((s) => String(s).trim())
      .filter(Boolean),
    marksBreakdown: parseJsonField(body.marksBreakdown, null),
    featured: String(body.featured || 'true') === 'true',
    fileUrl: `/uploads/certificates/${req.file.filename}`,
    fileType,
    originalFilename: req.file.originalname,
    createdAt: new Date().toISOString(),
  };

  portfolio.certificates = [cert, ...(portfolio.certificates || [])];
  savePortfolio(portfolio);
  res.status(201).json({ ok: true, certificate: cert, portfolio });
});

app.put(
  '/api/admin/certificates/:id',
  requireOwner,
  uploadCertificate.single('file'),
  (req, res) => {
    const { id } = req.params;
    const portfolio = getPortfolio();
    const idx = (portfolio.certificates || []).findIndex((c) => c.id === id);
    if (idx === -1) {
      if (req.file) safeUnlinkUpload(`/uploads/certificates/${req.file.filename}`);
      res.status(404).json({ error: 'Certificate not found.' });
      return;
    }

    const existing = portfolio.certificates[idx];
    const body = req.body || {};
    const updated = {
      ...existing,
      title: body.title !== undefined ? String(body.title).trim() : existing.title,
      subtitle: body.subtitle !== undefined ? String(body.subtitle).trim() : existing.subtitle,
      issuer: body.issuer !== undefined ? String(body.issuer).trim() : existing.issuer,
      platform: body.platform !== undefined ? String(body.platform).trim() : existing.platform,
      category: body.category !== undefined ? String(body.category).trim() : existing.category,
      issueDate: body.issueDate !== undefined ? String(body.issueDate).trim() : existing.issueDate,
      duration: body.duration !== undefined ? String(body.duration).trim() : existing.duration,
      credentialId:
        body.credentialId !== undefined ? String(body.credentialId).trim() : existing.credentialId,
      validationCode:
        body.validationCode !== undefined
          ? String(body.validationCode).trim()
          : existing.validationCode,
      grade: body.grade !== undefined ? String(body.grade).trim() : existing.grade,
      description:
        body.description !== undefined ? String(body.description).trim() : existing.description,
      skills: body.skills !== undefined ? parseJsonField(body.skills, existing.skills) : existing.skills,
      highlights:
        body.highlights !== undefined
          ? parseJsonField(body.highlights, existing.highlights)
          : existing.highlights,
      featured:
        body.featured !== undefined ? String(body.featured) === 'true' : existing.featured,
      updatedAt: new Date().toISOString(),
    };

    if (req.file) {
      const prevUrl = existing.fileUrl;
      const ext = path.extname(req.file.filename).toLowerCase();
      updated.fileUrl = `/uploads/certificates/${req.file.filename}`;
      updated.fileType = ext === '.pdf' ? 'pdf' : 'image';
      updated.originalFilename = req.file.originalname;
      if (prevUrl && prevUrl !== updated.fileUrl) safeUnlinkUpload(prevUrl);
    }

    portfolio.certificates[idx] = updated;
    savePortfolio(portfolio);
    res.json({ ok: true, certificate: updated, portfolio });
  }
);

app.delete('/api/admin/certificates/:id', requireOwner, (req, res) => {
  const { id } = req.params;
  const portfolio = getPortfolio();
  const idx = (portfolio.certificates || []).findIndex((c) => c.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Certificate not found.' });
    return;
  }
  const [removed] = portfolio.certificates.splice(idx, 1);
  savePortfolio(portfolio);
  safeUnlinkUpload(removed.fileUrl);
  res.json({ ok: true, portfolio });
});

// Resume Upload / Replace / Remove
app.post('/api/admin/resume', requireOwner, uploadResume.single('file'), (req, res) => {
  const portfolio = getPortfolio();
  const body = req.body || {};
  const prevUrl = portfolio.resume?.pdfUrl || '';

  const nextResume = {
    ...portfolio.resume,
    headline: body.headline !== undefined ? String(body.headline).trim() : portfolio.resume?.headline,
    summary: body.summary !== undefined ? String(body.summary).trim() : portfolio.resume?.summary,
    versionLabel:
      body.versionLabel !== undefined
        ? String(body.versionLabel).trim()
        : portfolio.resume?.versionLabel || 'Latest Edition',
    updatedAt: new Date().toISOString(),
  };

  if (req.file) {
    nextResume.pdfUrl = `/uploads/resume/${req.file.filename}`;
    nextResume.originalFilename = req.file.originalname;
    nextResume.fileSize = req.file.size;
    if (prevUrl && prevUrl !== nextResume.pdfUrl) {
      safeUnlinkUpload(prevUrl);
    }
  }

  portfolio.resume = nextResume;
  savePortfolio(portfolio);
  res.json({ ok: true, resume: nextResume, portfolio });
});

app.delete('/api/admin/resume/file', requireOwner, (req, res) => {
  const portfolio = getPortfolio();
  const prevUrl = portfolio.resume?.pdfUrl;
  portfolio.resume = {
    ...portfolio.resume,
    pdfUrl: '',
    originalFilename: '',
    fileSize: 0,
    updatedAt: new Date().toISOString(),
  };
  savePortfolio(portfolio);
  safeUnlinkUpload(prevUrl);
  res.json({ ok: true, resume: portfolio.resume, portfolio });
});

// Projects CRUD
app.post('/api/admin/projects', requireOwner, uploadProject.single('image'), (req, res) => {
  const body = req.body || {};
  const title = String(body.title || '').trim();
  if (!title) {
    if (req.file) safeUnlinkUpload(`/uploads/projects/${req.file.filename}`);
    res.status(400).json({ error: 'Project title is required.' });
    return;
  }
  const portfolio = getPortfolio();
  const project = {
    id: `proj-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title,
    tagline: String(body.tagline || '').trim(),
    description: String(body.description || '').trim(),
    category: String(body.category || 'Software').trim(),
    status: String(body.status || 'Completed').trim(),
    techStack: parseJsonField(body.techStack, [])
      .map((s) => String(s).trim())
      .filter(Boolean),
    repoUrl: String(body.repoUrl || '').trim(),
    liveUrl: String(body.liveUrl || '').trim(),
    imageUrl: req.file ? `/uploads/projects/${req.file.filename}` : '',
    featured: String(body.featured || 'true') === 'true',
    createdAt: new Date().toISOString(),
  };
  portfolio.projects = [project, ...(portfolio.projects || [])];
  savePortfolio(portfolio);
  res.status(201).json({ ok: true, project, portfolio });
});

app.put('/api/admin/projects/:id', requireOwner, uploadProject.single('image'), (req, res) => {
  const { id } = req.params;
  const portfolio = getPortfolio();
  const idx = (portfolio.projects || []).findIndex((p) => p.id === id);
  if (idx === -1) {
    if (req.file) safeUnlinkUpload(`/uploads/projects/${req.file.filename}`);
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const existing = portfolio.projects[idx];
  const body = req.body || {};
  const updated = {
    ...existing,
    title: body.title !== undefined ? String(body.title).trim() : existing.title,
    tagline: body.tagline !== undefined ? String(body.tagline).trim() : existing.tagline,
    description:
      body.description !== undefined ? String(body.description).trim() : existing.description,
    category: body.category !== undefined ? String(body.category).trim() : existing.category,
    status: body.status !== undefined ? String(body.status).trim() : existing.status,
    techStack:
      body.techStack !== undefined
        ? parseJsonField(body.techStack, existing.techStack)
        : existing.techStack,
    repoUrl: body.repoUrl !== undefined ? String(body.repoUrl).trim() : existing.repoUrl,
    liveUrl: body.liveUrl !== undefined ? String(body.liveUrl).trim() : existing.liveUrl,
    featured: body.featured !== undefined ? String(body.featured) === 'true' : existing.featured,
  };
  if (req.file) {
    const prev = existing.imageUrl;
    updated.imageUrl = `/uploads/projects/${req.file.filename}`;
    if (prev && prev !== updated.imageUrl) safeUnlinkUpload(prev);
  }
  portfolio.projects[idx] = updated;
  savePortfolio(portfolio);
  res.json({ ok: true, project: updated, portfolio });
});

app.delete('/api/admin/projects/:id', requireOwner, (req, res) => {
  const { id } = req.params;
  const portfolio = getPortfolio();
  const idx = (portfolio.projects || []).findIndex((p) => p.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const [removed] = portfolio.projects.splice(idx, 1);
  savePortfolio(portfolio);
  safeUnlinkUpload(removed.imageUrl);
  res.json({ ok: true, portfolio });
});

// Messages Inbox
app.get('/api/admin/messages', requireOwner, (_req, res) => {
  res.json(getMessages());
});

app.patch('/api/admin/messages/:id/read', requireOwner, (req, res) => {
  const { id } = req.params;
  const messages = getMessages();
  const item = messages.find((m) => m.id === id);
  if (!item) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  item.read = Boolean(req.body?.read);
  saveMessages(messages);
  res.json({ ok: true, message: item });
});

app.delete('/api/admin/messages/:id', requireOwner, (req, res) => {
  const { id } = req.params;
  const messages = getMessages().filter((m) => m.id !== id);
  saveMessages(messages);
  res.json({ ok: true });
});

// Multer / general error handler
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    res.status(400).json({ error: `Upload error: ${err.message}` });
    return;
  }
  if (err) {
    res.status(400).json({ error: err.message || 'Request failed.' });
    return;
  }
  res.status(500).json({ error: 'Internal server error.' });
});

// Serve production frontend build if present
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`SRINAVIN Portfolio server listening on http://localhost:${PORT}`);
});
