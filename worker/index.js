import { createDefaultPortfolio } from '../server/seedData.mjs';

const SESSION_COOKIE_NAME = 'srinavin_owner_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const PBKDF2_ITERATIONS = 100000;
const CHUNK_BYTES = 384 * 1024; // ~512 KB base64 per D1 row
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB per file

const MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  }
  return out;
}

function buildCookieHeader(token, maxAgeMs, isSecure) {
  const maxAgeSec = Math.floor(maxAgeMs / 1000);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

function clearCookieHeader(isSecure) {
  const parts = [`${SESSION_COOKIE_NAME}=`, 'HttpOnly', 'SameSite=Lax', 'Path=/', 'Max-Age=0'];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex) {
  const len = Math.floor(hex.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToBase64(bytes) {
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

function base64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

async function hashPassword(password, saltHex, iterations = PBKDF2_ITERATIONS) {
  const saltBytes = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    key,
    256
  );
  return {
    salt: bytesToHex(saltBytes),
    hash: bytesToHex(new Uint8Array(bits)),
    iterations,
  };
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyPassword(password, authRow) {
  if (!password || !authRow?.salt || !authRow?.hash) return false;
  const iterations = Number(authRow.iterations || PBKDF2_ITERATIONS);
  const derived = await hashPassword(password, authRow.salt, iterations);
  return timingSafeEqualHex(derived.hash, authRow.hash);
}

function randomHex(byteLen = 16) {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(byteLen)));
}

function extOf(filename) {
  const idx = (filename || '').lastIndexOf('.');
  return idx === -1 ? '' : filename.slice(idx).toLowerCase();
}

function sanitizeBase(filename) {
  const ext = extOf(filename);
  const base = (filename || 'file').slice(0, ext ? -ext.length : undefined);
  return (
    base
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 42) || 'asset'
  );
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

async function getPortfolio(env) {
  const row = await env.DB.prepare('SELECT data_json FROM portfolio_state WHERE id = ?')
    .bind('main')
    .first();
  if (row?.data_json) {
    try {
      return JSON.parse(row.data_json);
    } catch {
      // fall through to seed
    }
  }
  const seed = createDefaultPortfolio();
  await savePortfolio(env, seed);
  return seed;
}

async function savePortfolio(env, portfolio) {
  portfolio.updatedAt = new Date().toISOString();
  await env.DB.prepare(
    'INSERT INTO portfolio_state (id, data_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at'
  )
    .bind('main', JSON.stringify(portfolio), portfolio.updatedAt)
    .run();
  return portfolio;
}

async function getOwnerAuth(env) {
  return env.DB.prepare(
    'SELECT id, username, display_name, salt, hash, iterations, updated_at FROM owner_auth WHERE id = ?'
  )
    .bind('owner')
    .first();
}

async function getSession(env, request) {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    'SELECT token_hash, username, expires_at FROM sessions WHERE token_hash = ?'
  )
    .bind(tokenHash)
    .first();
  if (!row) return null;
  if (row.expires_at <= Date.now()) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
    return null;
  }
  return { ...row, tokenHash };
}

async function createSession(env, username) {
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  await env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now).run();
  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, username, created_at, expires_at) VALUES (?, ?, ?, ?)'
  )
    .bind(tokenHash, username, now, now + SESSION_TTL_MS)
    .run();
  return { token, maxAge: SESSION_TTL_MS };
}

async function saveUploadFile(env, file, subFolder, allowedExts) {
  const ext = extOf(file.name);
  if (!allowedExts.includes(ext)) {
    throw new Error(`Unsupported file type (${ext || 'unknown'}). Allowed: ${allowedExts.join(', ')}`);
  }
  const buf = new Uint8Array(await file.arrayBuffer());
  if (buf.byteLength === 0) throw new Error('Uploaded file is empty.');
  if (buf.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error('File exceeds 10 MB limit for cloud storage.');
  }

  const key = `${subFolder}/${sanitizeBase(file.name)}-${Date.now()}-${randomHex(4)}${ext}`;
  const contentType = MIME_BY_EXT[ext] || file.type || 'application/octet-stream';
  const chunkCount = Math.ceil(buf.byteLength / CHUNK_BYTES);
  const now = new Date().toISOString();

  await env.DB.prepare(
    'INSERT INTO uploads (key, content_type, original_filename, size, chunk_count, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(key, contentType, file.name || 'file', buf.byteLength, chunkCount, now)
    .run();

  for (let i = 0; i < chunkCount; i++) {
    const start = i * CHUNK_BYTES;
    const slice = buf.subarray(start, Math.min(buf.byteLength, start + CHUNK_BYTES));
    await env.DB.prepare('INSERT INTO upload_chunks (key, idx, data_b64) VALUES (?, ?, ?)')
      .bind(key, i, bytesToBase64(slice))
      .run();
  }

  return {
    publicUrl: `/uploads/dynamic/${key}`,
    originalFilename: file.name || 'file',
    size: buf.byteLength,
    ext,
  };
}

async function deleteDynamicUpload(env, publicUrl) {
  if (!publicUrl || typeof publicUrl !== 'string' || !publicUrl.startsWith('/uploads/dynamic/')) {
    return;
  }
  const key = publicUrl.slice('/uploads/dynamic/'.length);
  await env.DB.prepare('DELETE FROM upload_chunks WHERE key = ?').bind(key).run();
  await env.DB.prepare('DELETE FROM uploads WHERE key = ?').bind(key).run();
}

async function serveDynamicUpload(env, pathname) {
  const key = pathname.slice('/uploads/dynamic/'.length);
  if (!key || key.includes('..')) {
    return new Response('Not found', { status: 404 });
  }
  const meta = await env.DB.prepare(
    'SELECT key, content_type, original_filename, size FROM uploads WHERE key = ?'
  )
    .bind(key)
    .first();
  if (!meta) return new Response('Not found', { status: 404 });

  const chunks = await env.DB.prepare(
    'SELECT data_b64 FROM upload_chunks WHERE key = ? ORDER BY idx ASC'
  )
    .bind(key)
    .all();

  const decoded = (chunks.results || []).map((row) => base64ToBytes(row.data_b64));
  const totalLen = decoded.reduce((sum, arr) => sum + arr.byteLength, 0);
  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const arr of decoded) {
    out.set(arr, offset);
    offset += arr.byteLength;
  }

  return new Response(out, {
    status: 200,
    headers: {
      'Content-Type': meta.content_type,
      'Content-Length': String(out.byteLength),
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();
    const isSecure = url.protocol === 'https:';

    try {
      // Serve dynamic owner-uploaded files stored in D1
      if (pathname.startsWith('/uploads/dynamic/') && (method === 'GET' || method === 'HEAD')) {
        return await serveDynamicUpload(env, pathname);
      }

      // ---- PUBLIC API ----
      if (pathname === '/api/health' && method === 'GET') {
        return jsonResponse({ ok: true, service: 'srinavin-portfolio-edge' });
      }

      if (pathname === '/api/portfolio' && method === 'GET') {
        return jsonResponse(await getPortfolio(env));
      }

      if (pathname === '/api/contact' && method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const name = String(body.name || '').trim().slice(0, 120);
        const email = String(body.email || '').trim().slice(0, 160);
        const subject = String(body.subject || '').trim().slice(0, 180);
        const message = String(body.message || '').trim().slice(0, 3000);
        if (!name || !email || !message) {
          return jsonResponse({ error: 'Name, email, and message are required.' }, 400);
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return jsonResponse({ error: 'Please provide a valid email address.' }, 400);
        }
        const id = `msg-${Date.now()}-${randomHex(3)}`;
        await env.DB.prepare(
          'INSERT INTO messages (id, name, email, subject, message, read, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
        )
          .bind(id, name, email, subject || 'Portfolio Inquiry', message, new Date().toISOString())
          .run();
        return jsonResponse({ ok: true, id }, 201);
      }

      // ---- AUTH API ----
      if (pathname === '/api/auth/me' && method === 'GET') {
        const session = await getSession(env, request);
        if (!session) return jsonResponse({ authenticated: false });
        const auth = await getOwnerAuth(env);
        return jsonResponse({
          authenticated: true,
          username: session.username,
          displayName: auth?.display_name || 'R. Srinavin',
        });
      }

      if (pathname === '/api/auth/login' && method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const username = String(body.username || '').trim();
        const password = String(body.password || '');
        if (!username || !password) {
          return jsonResponse({ error: 'Username and password are required.' }, 400);
        }
        const auth = await getOwnerAuth(env);
        if (!auth) {
          return jsonResponse({ error: 'Owner account not initialized.' }, 503);
        }
        const userOk = username.toLowerCase() === String(auth.username).toLowerCase();
        const passOk = await verifyPassword(password, auth);
        if (!userOk || !passOk) {
          return jsonResponse({ error: 'Invalid Owner ID username or password.' }, 401);
        }
        const { token, maxAge } = await createSession(env, auth.username);
        return jsonResponse(
          {
            authenticated: true,
            username: auth.username,
            displayName: auth.display_name || 'R. Srinavin',
          },
          200,
          { 'Set-Cookie': buildCookieHeader(token, maxAge, isSecure) }
        );
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        const cookies = parseCookies(request.headers.get('Cookie'));
        const token = cookies[SESSION_COOKIE_NAME];
        if (token) {
          const tokenHash = await sha256Hex(token);
          await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
        }
        return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearCookieHeader(isSecure) });
      }

      // ---- PROTECTED OWNER API ----
      if (pathname.startsWith('/api/admin/')) {
        const session = await getSession(env, request);
        if (!session) {
          return jsonResponse({ error: 'Owner authentication required.' }, 401);
        }

        if (pathname === '/api/admin/change-credentials' && method === 'POST') {
          const body = await request.json().catch(() => ({}));
          const currentPassword = String(body.currentPassword || '');
          const newUsername = String(body.newUsername || '').trim();
          const newPassword = String(body.newPassword || '');
          const auth = await getOwnerAuth(env);
          if (!auth || !(await verifyPassword(currentPassword, auth))) {
            return jsonResponse({ error: 'Current password is incorrect.' }, 401);
          }
          if (!newUsername && !newPassword) {
            return jsonResponse({ error: 'Provide a new username or password.' }, 400);
          }
          if (newPassword && newPassword.length < 6) {
            return jsonResponse({ error: 'New password must be at least 6 characters.' }, 400);
          }
          if (newUsername && newUsername.length < 3) {
            return jsonResponse({ error: 'Username must be at least 3 characters.' }, 400);
          }
          const finalUser = newUsername || auth.username;
          const pwData = newPassword
            ? await hashPassword(newPassword)
            : { salt: auth.salt, hash: auth.hash, iterations: auth.iterations };
          await env.DB.prepare(
            'UPDATE owner_auth SET username = ?, salt = ?, hash = ?, iterations = ?, updated_at = ? WHERE id = ?'
          )
            .bind(
              finalUser,
              pwData.salt,
              pwData.hash,
              pwData.iterations,
              new Date().toISOString(),
              'owner'
            )
            .run();
          await env.DB.prepare('DELETE FROM sessions').run();
          const { token, maxAge } = await createSession(env, finalUser);
          return jsonResponse({ ok: true, username: finalUser }, 200, {
            'Set-Cookie': buildCookieHeader(token, maxAge, isSecure),
          });
        }

        if (pathname === '/api/admin/portfolio' && method === 'PUT') {
          const patch = await request.json().catch(() => ({}));
          const current = await getPortfolio(env);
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
              if (key === 'profile') next.profile = { ...current.profile, ...patch.profile };
              else if (key === 'social') next.social = { ...current.social, ...patch.social };
              else if (key === 'resume') next.resume = { ...current.resume, ...patch.resume };
              else next[key] = patch[key];
            }
          }
          await savePortfolio(env, next);
          return jsonResponse(next);
        }

        if (pathname === '/api/admin/profile-photo' && method === 'POST') {
          const form = await request.formData();
          const file = form.get('photo');
          if (!(file instanceof File)) {
            return jsonResponse({ error: 'Please select an image file.' }, 400);
          }
          const saved = await saveUploadFile(env, file, 'profile', ['.jpg', '.jpeg', '.png', '.webp']);
          const current = await getPortfolio(env);
          const prevUrl = current.profile?.photoUrl;
          current.profile = { ...current.profile, photoUrl: saved.publicUrl };
          await savePortfolio(env, current);
          if (prevUrl && prevUrl !== saved.publicUrl) await deleteDynamicUpload(env, prevUrl);
          return jsonResponse({ ok: true, photoUrl: saved.publicUrl, portfolio: current });
        }

        if (pathname === '/api/admin/certificates' && method === 'POST') {
          const form = await request.formData();
          const file = form.get('file');
          if (!(file instanceof File)) {
            return jsonResponse({ error: 'Certificate file (PDF or image) is required.' }, 400);
          }
          const title = String(form.get('title') || '').trim();
          const issuer = String(form.get('issuer') || '').trim();
          if (!title || !issuer) {
            return jsonResponse({ error: 'Title and issuer are required.' }, 400);
          }
          const saved = await saveUploadFile(env, file, 'certificates', [
            '.pdf',
            '.jpg',
            '.jpeg',
            '.png',
            '.webp',
          ]);
          const portfolio = await getPortfolio(env);
          const cert = {
            id: `cert-${Date.now()}-${randomHex(3)}`,
            title,
            subtitle: String(form.get('subtitle') || 'Certificate').trim(),
            issuer,
            platform: String(form.get('platform') || '').trim(),
            category: String(form.get('category') || 'Technology').trim(),
            issueDate: String(form.get('issueDate') || '').trim(),
            duration: String(form.get('duration') || '').trim(),
            credentialId: String(form.get('credentialId') || '').trim(),
            validationCode: String(form.get('validationCode') || '').trim(),
            grade: String(form.get('grade') || '').trim(),
            description: String(form.get('description') || '').trim(),
            skills: parseJsonField(form.get('skills'), [])
              .map((s) => String(s).trim())
              .filter(Boolean),
            highlights: parseJsonField(form.get('highlights'), [])
              .map((s) => String(s).trim())
              .filter(Boolean),
            marksBreakdown: parseJsonField(form.get('marksBreakdown'), null),
            featured: String(form.get('featured') || 'true') === 'true',
            fileUrl: saved.publicUrl,
            fileType: saved.ext === '.pdf' ? 'pdf' : 'image',
            originalFilename: saved.originalFilename,
            createdAt: new Date().toISOString(),
          };
          portfolio.certificates = [cert, ...(portfolio.certificates || [])];
          await savePortfolio(env, portfolio);
          return jsonResponse({ ok: true, certificate: cert, portfolio }, 201);
        }

        const certMatch = pathname.match(/^\/api\/admin\/certificates\/([^/]+)$/);
        if (certMatch) {
          const id = decodeURIComponent(certMatch[1]);
          const portfolio = await getPortfolio(env);
          const idx = (portfolio.certificates || []).findIndex((c) => c.id === id);
          if (idx === -1) return jsonResponse({ error: 'Certificate not found.' }, 404);

          if (method === 'PUT') {
            const form = await request.formData();
            const existing = portfolio.certificates[idx];
            const updated = {
              ...existing,
              title: form.has('title') ? String(form.get('title') || '').trim() : existing.title,
              subtitle: form.has('subtitle')
                ? String(form.get('subtitle') || '').trim()
                : existing.subtitle,
              issuer: form.has('issuer') ? String(form.get('issuer') || '').trim() : existing.issuer,
              platform: form.has('platform')
                ? String(form.get('platform') || '').trim()
                : existing.platform,
              category: form.has('category')
                ? String(form.get('category') || '').trim()
                : existing.category,
              issueDate: form.has('issueDate')
                ? String(form.get('issueDate') || '').trim()
                : existing.issueDate,
              duration: form.has('duration')
                ? String(form.get('duration') || '').trim()
                : existing.duration,
              credentialId: form.has('credentialId')
                ? String(form.get('credentialId') || '').trim()
                : existing.credentialId,
              validationCode: form.has('validationCode')
                ? String(form.get('validationCode') || '').trim()
                : existing.validationCode,
              grade: form.has('grade') ? String(form.get('grade') || '').trim() : existing.grade,
              description: form.has('description')
                ? String(form.get('description') || '').trim()
                : existing.description,
              skills: form.has('skills')
                ? parseJsonField(form.get('skills'), existing.skills)
                : existing.skills,
              highlights: form.has('highlights')
                ? parseJsonField(form.get('highlights'), existing.highlights)
                : existing.highlights,
              featured: form.has('featured')
                ? String(form.get('featured')) === 'true'
                : existing.featured,
              updatedAt: new Date().toISOString(),
            };
            const file = form.get('file');
            if (file instanceof File && file.size > 0) {
              const saved = await saveUploadFile(env, file, 'certificates', [
                '.pdf',
                '.jpg',
                '.jpeg',
                '.png',
                '.webp',
              ]);
              const prevUrl = existing.fileUrl;
              updated.fileUrl = saved.publicUrl;
              updated.fileType = saved.ext === '.pdf' ? 'pdf' : 'image';
              updated.originalFilename = saved.originalFilename;
              if (prevUrl && prevUrl !== saved.publicUrl) await deleteDynamicUpload(env, prevUrl);
            }
            portfolio.certificates[idx] = updated;
            await savePortfolio(env, portfolio);
            return jsonResponse({ ok: true, certificate: updated, portfolio });
          }

          if (method === 'DELETE') {
            const [removed] = portfolio.certificates.splice(idx, 1);
            await savePortfolio(env, portfolio);
            await deleteDynamicUpload(env, removed.fileUrl);
            return jsonResponse({ ok: true, portfolio });
          }
        }

        if (pathname === '/api/admin/resume' && method === 'POST') {
          const form = await request.formData();
          const portfolio = await getPortfolio(env);
          const prevUrl = portfolio.resume?.pdfUrl || '';
          const nextResume = {
            ...portfolio.resume,
            headline: form.has('headline')
              ? String(form.get('headline') || '').trim()
              : portfolio.resume?.headline,
            summary: form.has('summary')
              ? String(form.get('summary') || '').trim()
              : portfolio.resume?.summary,
            versionLabel: form.has('versionLabel')
              ? String(form.get('versionLabel') || '').trim()
              : portfolio.resume?.versionLabel || 'Latest Edition',
            updatedAt: new Date().toISOString(),
          };
          const file = form.get('file');
          if (file instanceof File && file.size > 0) {
            const saved = await saveUploadFile(env, file, 'resume', ['.pdf']);
            nextResume.pdfUrl = saved.publicUrl;
            nextResume.originalFilename = saved.originalFilename;
            nextResume.fileSize = saved.size;
            if (prevUrl && prevUrl !== saved.publicUrl) await deleteDynamicUpload(env, prevUrl);
          }
          portfolio.resume = nextResume;
          await savePortfolio(env, portfolio);
          return jsonResponse({ ok: true, resume: nextResume, portfolio });
        }

        if (pathname === '/api/admin/resume/file' && method === 'DELETE') {
          const portfolio = await getPortfolio(env);
          const prevUrl = portfolio.resume?.pdfUrl;
          portfolio.resume = {
            ...portfolio.resume,
            pdfUrl: '',
            originalFilename: '',
            fileSize: 0,
            updatedAt: new Date().toISOString(),
          };
          await savePortfolio(env, portfolio);
          await deleteDynamicUpload(env, prevUrl);
          return jsonResponse({ ok: true, resume: portfolio.resume, portfolio });
        }

        if (pathname === '/api/admin/projects' && method === 'POST') {
          const form = await request.formData();
          const title = String(form.get('title') || '').trim();
          if (!title) return jsonResponse({ error: 'Project title is required.' }, 400);
          let imageUrl = '';
          const file = form.get('image');
          if (file instanceof File && file.size > 0) {
            const saved = await saveUploadFile(env, file, 'projects', [
              '.jpg',
              '.jpeg',
              '.png',
              '.webp',
            ]);
            imageUrl = saved.publicUrl;
          }
          const portfolio = await getPortfolio(env);
          const project = {
            id: `proj-${Date.now()}-${randomHex(3)}`,
            title,
            tagline: String(form.get('tagline') || '').trim(),
            description: String(form.get('description') || '').trim(),
            category: String(form.get('category') || 'Software').trim(),
            status: String(form.get('status') || 'Completed').trim(),
            techStack: parseJsonField(form.get('techStack'), [])
              .map((s) => String(s).trim())
              .filter(Boolean),
            repoUrl: String(form.get('repoUrl') || '').trim(),
            liveUrl: String(form.get('liveUrl') || '').trim(),
            imageUrl,
            featured: String(form.get('featured') || 'true') === 'true',
            createdAt: new Date().toISOString(),
          };
          portfolio.projects = [project, ...(portfolio.projects || [])];
          await savePortfolio(env, portfolio);
          return jsonResponse({ ok: true, project, portfolio }, 201);
        }

        const projMatch = pathname.match(/^\/api\/admin\/projects\/([^/]+)$/);
        if (projMatch) {
          const id = decodeURIComponent(projMatch[1]);
          const portfolio = await getPortfolio(env);
          const idx = (portfolio.projects || []).findIndex((p) => p.id === id);
          if (idx === -1) return jsonResponse({ error: 'Project not found.' }, 404);
          if (method === 'DELETE') {
            const [removed] = portfolio.projects.splice(idx, 1);
            await savePortfolio(env, portfolio);
            await deleteDynamicUpload(env, removed.imageUrl);
            return jsonResponse({ ok: true, portfolio });
          }
        }

        if (pathname === '/api/admin/messages' && method === 'GET') {
          const res = await env.DB.prepare(
            'SELECT id, name, email, subject, message, read, created_at FROM messages ORDER BY created_at DESC'
          ).all();
          return jsonResponse(
            (res.results || []).map((m) => ({
              id: m.id,
              name: m.name,
              email: m.email,
              subject: m.subject,
              message: m.message,
              read: Boolean(m.read),
              createdAt: m.created_at,
            }))
          );
        }

        const readMatch = pathname.match(/^\/api\/admin\/messages\/([^/]+)\/read$/);
        if (readMatch && method === 'PATCH') {
          const id = decodeURIComponent(readMatch[1]);
          const body = await request.json().catch(() => ({}));
          await env.DB.prepare('UPDATE messages SET read = ? WHERE id = ?')
            .bind(body.read ? 1 : 0, id)
            .run();
          return jsonResponse({ ok: true });
        }

        const msgMatch = pathname.match(/^\/api\/admin\/messages\/([^/]+)$/);
        if (msgMatch && method === 'DELETE') {
          const id = decodeURIComponent(msgMatch[1]);
          await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
          return jsonResponse({ ok: true });
        }

        return jsonResponse({ error: 'Not found.' }, 404);
      }

      // Everything else goes to Static Assets (SPA fallback enabled)
      return env.ASSETS.fetch(request);
    } catch (err) {
      return jsonResponse({ error: err instanceof Error ? err.message : 'Server error.' }, 400);
    }
  },
};
