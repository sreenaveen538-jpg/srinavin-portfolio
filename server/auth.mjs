import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const SESSION_COOKIE_NAME = 'srinavin_owner_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password, salt, expectedHash) {
  if (typeof password !== 'string' || !salt || !expectedHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function atomicWriteJson(filePath, data) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function readJsonOrDefault(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

export function ensureAuthFile(authFilePath) {
  if (fs.existsSync(authFilePath)) {
    const existing = readJsonOrDefault(authFilePath, null);
    if (existing && existing.username && existing.salt && existing.hash) {
      return existing;
    }
  }
  const defaultUsername = process.env.OWNER_USERNAME || 'navin';
  const defaultPassword = process.env.OWNER_PASSWORD || 'navin123';
  const { salt, hash } = hashPassword(defaultPassword);
  const record = {
    username: defaultUsername,
    displayName: 'R. Srinavin',
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
  atomicWriteJson(authFilePath, record);
  return record;
}

export class SessionStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.sessions = readJsonOrDefault(filePath, {});
    this.prune();
  }

  prune() {
    const now = Date.now();
    let changed = false;
    for (const [token, info] of Object.entries(this.sessions)) {
      if (!info || info.expiresAt <= now) {
        delete this.sessions[token];
        changed = true;
      }
    }
    if (changed) this.persist();
  }

  persist() {
    atomicWriteJson(this.filePath, this.sessions);
  }

  create(username) {
    this.prune();
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    this.sessions[tokenHash] = {
      username,
      createdAt: Date.now(),
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    this.persist();
    return { token, maxAge: SESSION_TTL_MS };
  }

  get(token) {
    if (!token || typeof token !== 'string') return null;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const session = this.sessions[tokenHash];
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
      delete this.sessions[tokenHash];
      this.persist();
      return null;
    }
    return session;
  }

  revoke(token) {
    if (!token || typeof token !== 'string') return;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    if (this.sessions[tokenHash]) {
      delete this.sessions[tokenHash];
      this.persist();
    }
  }

  revokeAll() {
    this.sessions = {};
    this.persist();
  }
}

export class RateLimiter {
  constructor({ windowMs = 60_000, max = 10 } = {}) {
    this.windowMs = windowMs;
    this.max = max;
    this.hits = new Map();
  }

  check(key) {
    const now = Date.now();
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      return { allowed: true, retryAfterSec: 0 };
    }
    if (entry.count >= this.max) {
      return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
    }
    entry.count += 1;
    return { allowed: true, retryAfterSec: 0 };
  }

  reset(key) {
    this.hits.delete(key);
  }
}
