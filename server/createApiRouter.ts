import express, {
  type Request,
  type Response,
  type NextFunction,
  type Router,
} from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { put, del } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Keep session tokens valid across Vercel Serverless Lambda cold starts whenever server secrets exist
function resolveSessionSecret(): string {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit) return explicit;

  const envMaterial = [
    process.env.ADMIN_PASSCODE?.trim() || '',
    process.env.BLOB_READ_WRITE_TOKEN?.trim() || '',
  ]
    .filter(Boolean)
    .join(':');

  if (envMaterial) {
    return crypto
      .createHmac('sha256', 'decmar-andrade-session-v1')
      .update(envMaterial)
      .digest('hex');
  }

  return crypto.randomBytes(32).toString('hex');
}

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/webp',
  'image/jpeg',
  'image/png',
  'image/avif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const ALLOWED_FOLDERS = new Set([
  'properties',
  'brand',
  'developments',
  'landingpages',
  'media',
]);

function loadFirebaseConfig(): Record<string, any> | null {
  const candidates = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(__dirname, 'firebase-applet-config.json'),
    path.resolve(__dirname, '..', 'firebase-applet-config.json'),
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        return JSON.parse(fs.readFileSync(candidate, 'utf8'));
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

let firestoreDb: ReturnType<typeof getFirestore> | null = null;
try {
  const firebaseConfig = loadFirebaseConfig();
  if (firebaseConfig) {
    const existingApp = getApps().find((a) => a.name === 'server-admin-store');
    const fbApp =
      existingApp || initializeApp(firebaseConfig, 'server-admin-store');
    firestoreDb = firebaseConfig.firestoreDatabaseId
      ? getFirestore(fbApp, firebaseConfig.firestoreDatabaseId)
      : getFirestore(fbApp);
  }
} catch (err) {
  console.warn('Server Firestore store unavailable:', err);
}

interface StoredAdminHash {
  salt: string;
  hash: string;
}

let memoryAdminHash: StoredAdminHash | null = null;

function withTimeout<T>(promise: Promise<T>, ms = 2000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Store timeout')), ms)
    ),
  ]);
}

async function getClaimedAdminHash(): Promise<StoredAdminHash | null> {
  if (memoryAdminHash) return memoryAdminHash;
  if (!firestoreDb) return null;
  try {
    const snap = await withTimeout(
      getDoc(doc(firestoreDb, 'settings', 'admin_auth')),
      2000
    );
    if (snap.exists()) {
      const data = snap.data() as StoredAdminHash;
      if (data?.salt && data?.hash) {
        memoryAdminHash = { salt: data.salt, hash: data.hash };
        return memoryAdminHash;
      }
    }
  } catch {
    // Offline fallback stays in memory
  }
  return null;
}

async function saveClaimedAdminHash(record: StoredAdminHash): Promise<void> {
  memoryAdminHash = record;
  if (!firestoreDb) return;
  try {
    await withTimeout(
      setDoc(
        doc(firestoreDb, 'settings', 'admin_auth'),
        {
          salt: record.salt,
          hash: record.hash,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ),
      2000
    );
  } catch {
    // Keep memory state even if Firestore is offline
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueSessionToken(): string {
  const secret = resolveSessionSecret();
  const exp = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp, nonce })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const secret = resolveSessionSecret();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    );
    return (
      parsed?.role === 'admin' &&
      typeof parsed?.exp === 'number' &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !verifySessionToken(match[1])) {
    res.status(401).json({
      error: 'Sessão administrativa expirada ou não autenticada.',
    });
    return;
  }
  next();
}

function sanitizeFilename(rawName: string, contentType: string): string {
  const extFromType =
    contentType === 'image/webp'
      ? '.webp'
      : contentType === 'image/jpeg'
      ? '.jpg'
      : contentType === 'image/png'
      ? '.png'
      : contentType === 'image/avif'
      ? '.avif'
      : contentType === 'video/mp4'
      ? '.mp4'
      : contentType === 'video/webm'
      ? '.webm'
      : contentType === 'video/quicktime'
      ? '.mov'
      : '';

  const decoded = (() => {
    try {
      return decodeURIComponent(rawName || 'media');
    } catch {
      return rawName || 'media';
    }
  })();

  const base = path
    .basename(decoded)
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 64);

  return `${base || 'media'}${extFromType}`;
}

function isAllowedVercelBlobUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.endsWith('.public.blob.vercel-storage.com')
    );
  } catch {
    return false;
  }
}

function isAllowedClientPathname(pathname: string): boolean {
  const normalized = pathname.replace(/^\/+/, '');
  const parts = normalized.split('/');
  if (parts.length < 3) return false;
  if (parts[0] !== 'decmar-imoveis') return false;
  if (!ALLOWED_FOLDERS.has(parts[1])) return false;
  return !normalized.includes('..');
}

export function createApiRouter(): Router {
  const router = express.Router();
  const jsonParser = express.json({ limit: '1mb' });

  router.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      blobConfigured: !!process.env.BLOB_READ_WRITE_TOKEN?.trim(),
      firestoreConnected: !!firestoreDb,
    });
  });

  router.get('/api/admin/status', async (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const claimed = envPasscode ? true : !!(await getClaimedAdminHash());
    res.json({
      configured: claimed,
      blobConfigured: !!process.env.BLOB_READ_WRITE_TOKEN?.trim(),
      envPasswordActive: !!envPasscode,
    });
  });

  router.post('/api/admin/setup', jsonParser, async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(403).json({
        error:
          'A senha administrativa já está definida nas configurações do servidor.',
      });
      return;
    }

    const existing = await getClaimedAdminHash();
    if (existing) {
      res.status(403).json({
        error:
          'A senha inicial do painel já foi configurada. Faça login normalmente.',
      });
      return;
    }

    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'Defina uma senha com pelo menos 6 caracteres.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    await saveClaimedAdminHash({ salt, hash });

    const token = issueSessionToken();
    res.status(201).json({ token, expiresIn: SESSION_TTL_MS });
  });

  router.post('/api/admin/login', jsonParser, async (req, res) => {
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Informe a senha de acesso.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (safeEqualStrings(password, envPasscode)) {
        res.json({ token: issueSessionToken(), expiresIn: SESSION_TTL_MS });
        return;
      }
      res.status(401).json({ error: 'Senha incorreta.' });
      return;
    }

    const claimed = await getClaimedAdminHash();
    if (!claimed) {
      res.status(409).json({
        error: 'Nenhuma senha configurada ainda. Defina a senha inicial.',
        needsSetup: true,
      });
      return;
    }

    const attemptHash = hashPassword(password, claimed.salt);
    if (safeEqualStrings(attemptHash, claimed.hash)) {
      res.json({ token: issueSessionToken(), expiresIn: SESSION_TTL_MS });
      return;
    }

    res.status(401).json({ error: 'Senha incorreta.' });
  });

  router.get('/api/blob/status', requireAdmin, (_req, res) => {
    res.json({
      configured: !!process.env.BLOB_READ_WRITE_TOKEN?.trim(),
    });
  });

  // Direct serverless pass for compressed WebP photos / brand assets (< 4 MB)
  router.post(
    '/api/blob/upload',
    requireAdmin,
    express.raw({
      type: ['image/*', 'video/*', 'application/octet-stream'],
      limit: '6mb',
    }),
    async (req, res) => {
      try {
        const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
        if (!blobToken) {
          res.status(503).json({
            error:
              'Vercel Blob não configurado: adicione a variável BLOB_READ_WRITE_TOKEN nas variáveis de ambiente da Vercel.',
          });
          return;
        }

        const contentType = String(req.headers['content-type'] || '')
          .split(';')[0]
          .trim()
          .toLowerCase();

        if (!ALLOWED_UPLOAD_MIME_TYPES.has(contentType)) {
          res.status(400).json({
            error: `Formato não suportado (${contentType}). Envie imagens WebP, JPEG, PNG ou vídeos MP4/WebM.`,
          });
          return;
        }

        const body = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0) {
          res.status(400).json({ error: 'Arquivo vazio ou inválido.' });
          return;
        }

        const rawFolder = String(req.headers['x-upload-folder'] || 'properties')
          .trim()
          .toLowerCase();
        const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'properties';

        const rawFilename = String(req.headers['x-file-name'] || 'upload');
        const safeName = sanitizeFilename(rawFilename, contentType);
        const pathname = `decmar-imoveis/${folder}/${Date.now()}-${safeName}`;

        const blob = await put(pathname, body, {
          access: 'public',
          token: blobToken,
          contentType,
          addRandomSuffix: true,
        });

        res.json({
          url: blob.url,
          pathname: blob.pathname,
          contentType: blob.contentType,
          size: body.length,
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Erro ao enviar arquivo para o Vercel Blob.';
        console.error('Vercel Blob upload error:', err);
        res.status(500).json({ error: message });
      }
    }
  );

  // Client direct-to-Blob token exchange for large videos (up to 60 MB), bypassing Vercel 4.5MB limit
  router.post('/api/blob/client-upload', jsonParser, async (req, res) => {
    const body = req.body as HandleUploadBody;
    if (body?.type !== 'blob.upload-completed') {
      const authHeader = req.headers.authorization || '';
      const match = authHeader.match(/^Bearer\s+(.+)$/i);
      if (!match || !verifySessionToken(match[1])) {
        res.status(401).json({
          error: 'Sessão administrativa expirada ou não autenticada.',
        });
        return;
      }
    }

    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (!blobToken) {
      res.status(503).json({
        error:
          'Vercel Blob não configurado: adicione a variável BLOB_READ_WRITE_TOKEN nas variáveis de ambiente da Vercel.',
      });
      return;
    }

    try {
      const jsonResponse = await handleUpload({
        token: blobToken,
        body,
        request: req,
        onBeforeGenerateToken: async (pathname) => {
          if (!isAllowedClientPathname(pathname)) {
            throw new Error('Caminho de destino inválido para upload.');
          }
          return {
            allowedContentTypes: Array.from(ALLOWED_UPLOAD_MIME_TYPES),
            maximumSizeInBytes: 60 * 1024 * 1024,
            addRandomSuffix: true,
          };
        },
      });

      res.json(jsonResponse);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Erro ao autorizar upload direto no Vercel Blob.';
      res.status(400).json({ error: message });
    }
  });

  router.post('/api/blob/delete', requireAdmin, jsonParser, async (req, res) => {
    try {
      const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
      if (!blobToken) {
        res.status(503).json({
          error: 'BLOB_READ_WRITE_TOKEN não configurado.',
        });
        return;
      }

      const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!url || !isAllowedVercelBlobUrl(url)) {
        res.status(400).json({ error: 'URL do Vercel Blob inválida.' });
        return;
      }

      await del(url, { token: blobToken });
      res.json({ ok: true });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Erro ao remover mídia.';
      res.status(500).json({ error: message });
    }
  });

  return router;
}
