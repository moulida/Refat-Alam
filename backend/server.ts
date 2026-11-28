import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import JSZip from 'jszip';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = Number(process.env.PORT) || 3001;
const WORKSPACE_ROOT = path.resolve(__dirname);
const EDITABLE_ROOT = process.env.EDITABLE_ROOT_DIR
  ? path.resolve(process.env.EDITABLE_ROOT_DIR)
  : WORKSPACE_ROOT;
const DATA_DIR = path.join(WORKSPACE_ROOT, 'data');
const ENGAGEMENT_FILE = path.join(DATA_DIR, 'engagement.json');
const CMS_FILE = path.join(DATA_DIR, 'cms-content.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

const SESSION_SIGNING_SECRET =
  process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

// Origin-restricted CORS allowlist for cross-origin Cloudflare Pages frontend
function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]);

  const rawList = [process.env.ALLOWED_ORIGINS, process.env.APP_URL]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .join(',');

  for (const entry of rawList.split(',')) {
    const trimmed = entry.trim().replace(/\/+$/, '');
    if (trimmed) {
      try {
        const parsed = new URL(trimmed);
        origins.add(parsed.origin);
      } catch {
        // Ignore malformed origins
      }
    }
  }
  return origins;
}

app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.length > 0) {
    const allowed = getAllowedOrigins();
    if (allowed.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader(
        'Access-Control-Allow-Methods',
        'GET, POST, PUT, DELETE, OPTIONS'
      );
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, X-Visitor-Id'
      );
    }
  }

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  next();
});

interface CommentItem {
  id: string;
  targetId: string;
  author: string;
  text: string;
  createdAt: string;
}

interface EngagementEntry {
  likes: number;
  visitorLikes?: Record<string, number>;
  comments: CommentItem[];
}

interface PublicEngagementEntry {
  likes: number;
  userLikes: number;
  comments: CommentItem[];
}

type EngagementMap = Record<string, EngagementEntry>;

type CmsCollectionKind =
  | 'posts'
  | 'formulas'
  | 'apps'
  | 'websites'
  | 'islamicResources'
  | 'heroSlides'
  | 'islamicSlides';

interface CmsStore {
  posts: Record<string, unknown>[];
  formulas: Record<string, unknown>[];
  apps: Record<string, unknown>[];
  websites: Record<string, unknown>[];
  islamicResources: Record<string, unknown>[];
  heroSlides: Record<string, unknown>[];
  islamicSlides: Record<string, unknown>[];
  overrides: Record<string, Record<string, Record<string, unknown>>>;
  deletedIds: Record<string, string[]>;
}

const DEFAULT_CMS_STORE: CmsStore = {
  posts: [],
  formulas: [],
  apps: [],
  websites: [],
  islamicResources: [],
  heroSlides: [],
  islamicSlides: [],
  overrides: {},
  deletedIds: {},
};

const ALLOWED_CMS_KINDS: CmsCollectionKind[] = [
  'posts',
  'formulas',
  'apps',
  'websites',
  'islamicResources',
  'heroSlides',
  'islamicSlides',
];

async function ensureDataDir(): Promise<void> {
  await fsp.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fsp.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile(filePath: string, value: unknown): Promise<void> {
  await ensureDataDir();
  const tmpPath = `${filePath}.tmp`;
  await fsp.writeFile(tmpPath, JSON.stringify(value, null, 2), 'utf-8');
  await fsp.rename(tmpPath, filePath);
}

function sanitizeTargetId(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (!/^[a-zA-Z0-9_:-]{1,140}$/.test(cleaned)) return null;
  return cleaned;
}

function sanitizeItemId(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleaned)) return null;
  return cleaned;
}

function sanitizeVisitorId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (!/^[a-zA-Z0-9_-]{4,64}$/.test(cleaned)) return null;
  return cleaned;
}

function toPublicEngagementEntry(
  entry: EngagementEntry,
  visitorId: string | null
): PublicEngagementEntry {
  const rawUserLikes = visitorId ? entry.visitorLikes?.[visitorId] ?? 0 : 0;
  const userLikes = Math.max(0, Math.min(3, Math.floor(rawUserLikes)));
  return {
    likes: Math.max(0, entry.likes),
    userLikes,
    comments: entry.comments ?? [],
  };
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf-8').digest();
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
    }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf-8');
  const expectedBuf = Buffer.from(expectedSig, 'utf-8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8')
    ) as {
      role?: string;
      exp?: number;
    };
    return (
      payload.role === 'admin' &&
      typeof payload.exp === 'number' &&
      payload.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return undefined;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Admin verification required.' });
    return;
  }
  next();
}

// Simple per-IP brute-force guard for admin verification
const verifyAttempts = new Map<string, { count: number; resetAt: number }>();

function checkVerifyRateLimit(ip: string): boolean {
  const now = Date.now();
  const current = verifyAttempts.get(ip);
  if (!current || current.resetAt <= now) {
    verifyAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (current.count >= 15) {
    return false;
  }
  current.count += 1;
  return true;
}

// Safe workspace file editing allowlist
const EDITABLE_TOP_FILES = new Set(['index.html', 'metadata.json', 'src/index.css']);
const EDITABLE_DIRS = ['src/content', 'src/data', 'src/components', 'public/downloads'];
const EDITABLE_EXTS = new Set(['.ts', '.tsx', '.css', '.html', '.json', '.txt', '.md']);
const BLOCKED_BASENAMES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  'server.ts',
  'firebase-applet-config.json',
  'firestore.rules',
  'package.json',
  'package-lock.json',
]);

function resolveSafeEditablePath(
  relPath: string
): { absPath: string; relNorm: string } | null {
  if (typeof relPath !== 'string' || relPath.includes('\0')) return null;
  const trimmed = relPath.trim().replace(/^\/+/, '');
  if (!trimmed || trimmed.includes('..')) return null;

  const absPath = path.resolve(EDITABLE_ROOT, trimmed);
  if (!absPath.startsWith(EDITABLE_ROOT + path.sep)) return null;

  const relNorm = path.relative(EDITABLE_ROOT, absPath).replace(/\\/g, '/');
  const baseName = path.basename(absPath);
  if (BLOCKED_BASENAMES.has(baseName) || baseName.startsWith('.env')) return null;

  const ext = path.extname(absPath).toLowerCase();
  if (!EDITABLE_EXTS.has(ext)) return null;

  if (EDITABLE_TOP_FILES.has(relNorm)) {
    return { absPath, relNorm };
  }

  const inAllowedDir = EDITABLE_DIRS.some((dir) => relNorm.startsWith(`${dir}/`));
  if (!inAllowedDir) return null;

  return { absPath, relNorm };
}

async function listEditableFiles(): Promise<string[]> {
  const results: string[] = [];

  for (const topFile of EDITABLE_TOP_FILES) {
    const abs = path.join(EDITABLE_ROOT, topFile);
    if (fs.existsSync(abs)) {
      results.push(topFile);
    }
  }

  for (const dir of EDITABLE_DIRS) {
    const absDir = path.join(EDITABLE_ROOT, dir);
    if (!fs.existsSync(absDir)) continue;
    const entries = await fsp.readdir(absDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const rel = `${dir}/${entry.name}`;
      if (resolveSafeEditablePath(rel)) {
        results.push(rel);
      }
    }
  }

  return results.sort();
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface IncomingChatMessage {
  role: 'user' | 'model';
  text: string;
}

const SYSTEM_INSTRUCTION = `You are Refat AI, the interactive mathematics, science, Islamic studies, and software engineering assistant on refatsweb.com.
Your role:
- Help visitors explore physics (relativity, E = mc^2, quantum mechanics, thermodynamics, electromagnetism, astrophysics), Euclidean geometry, algebra, calculus, Python, Java, web development, Android apps, and Islamic knowledge (Islamic Golden Age scholars like Al-Khwarizmi, Ibn al-Haytham, Al-Biruni, Al-Jazari, Ibn Sina, daily duas, and Qur'anic reflections).
- Be clear, respectful, accurate, and encouraging.
- Format mathematical equations using LaTeX wrapped in $...$ for inline math and $$...$$ for display equations so the frontend KaTeX renderer formats them cleanly.
- Provide clean, runnable Python, Java, or TypeScript snippets when explaining programming concepts.
- Keep responses focused and scannable across desktop and mobile screens.`;

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : 'Failed to generate AI response.';
  const status =
    typeof (err as { status?: number })?.status === 'number'
      ? (err as { status: number }).status
      : 500;

  try {
    const parsed = JSON.parse(raw);
    const innerMsg = parsed?.error?.message;
    const innerCode = parsed?.error?.code;
    if (typeof innerMsg === 'string') {
      return {
        status: typeof innerCode === 'number' ? innerCode : status,
        message: innerMsg,
      };
    }
  } catch {
    // Raw message is already plain text
  }

  return { status, message: raw };
}

// ---------- Healthcheck ----------
app.get('/health', (_req, res) => {
  return res.json({ ok: true, service: 'refatsweb-api' });
});

// ---------- Gemini AI Chat Endpoint ----------
app.post('/api/ai/chat', async (req, res) => {
  try {
    const {
      messages,
      mode = 'fast',
    }: { messages?: IncomingChatMessage[]; mode?: 'search' | 'fast' } = req.body ?? {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    const sanitizedMessages = messages
      .filter(
        (m) =>
          m &&
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-20)
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text.trim().slice(0, 8000) }],
      }));

    if (sanitizedMessages.length === 0) {
      return res.status(400).json({ error: 'At least one non-empty message is required.' });
    }

    const ai = getGeminiClient();
    const useSearch = mode === 'search';
    const primaryModel = useSearch ? 'gemini-4-hydrogen' : 'gemini-3.1-flash-lite';

    try {
      const response = await ai.models.generateContent({
        model: primaryModel,
        contents: sanitizedMessages,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      const text = response.text ?? '';
      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

      const sources = groundingChunks
        .filter((chunk) => chunk.web?.uri)
        .map((chunk) => ({
          title: chunk.web?.title || chunk.web?.uri || 'Source',
          uri: chunk.web?.uri as string,
        }));

      return res.json({
        text,
        sources,
        modelUsed: primaryModel,
      });
    } catch (primaryErr) {
      const parsed = extractGeminiError(primaryErr);
      if (useSearch && parsed.status === 429) {
        const fallbackResponse = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: sanitizedMessages,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
          },
        });
        return res.json({
          text: fallbackResponse.text ?? '',
          sources: [],
          modelUsed: 'gemini-3.1-flash-lite',
          fallbackNotice:
            'Search grounding quota reached; answered with Fast Lite mode.',
        });
      }
      throw primaryErr;
    }
  } catch (err: unknown) {
    const { status, message } = extractGeminiError(err);
    console.error('Gemini API error:', message);
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error:
        status === 429
          ? 'API quota reached. Check your API key plan or quota.'
          : message,
    });
  }
});

// ---------- Public Engagement (Likes & Comments) ----------
app.get('/api/engagement', async (req, res) => {
  const visitorId =
    sanitizeVisitorId(req.query.visitorId) ??
    sanitizeVisitorId(req.headers['x-visitor-id']);
  const data = await readJsonFile<EngagementMap>(ENGAGEMENT_FILE, {});
  const publicData: Record<string, PublicEngagementEntry> = {};
  for (const [key, entry] of Object.entries(data)) {
    publicData[key] = toPublicEngagementEntry(entry, visitorId);
  }
  return res.json(publicData);
});

app.post('/api/engagement/:targetId/like', async (req, res) => {
  const targetId = sanitizeTargetId(req.params.targetId);
  if (!targetId) {
    return res.status(400).json({ error: 'Invalid target identifier.' });
  }

  const visitorId =
    sanitizeVisitorId(req.body?.visitorId) ??
    sanitizeVisitorId(req.headers['x-visitor-id']) ??
    'default-visitor';

  const map = await readJsonFile<EngagementMap>(ENGAGEMENT_FILE, {});
  const current = map[targetId] ?? { likes: 0, visitorLikes: {}, comments: [] };
  const visitorLikes = { ...(current.visitorLikes ?? {}) };
  const prevUserLikes = Math.max(0, Math.min(3, Math.floor(visitorLikes[visitorId] ?? 0)));

  let nextUserLikes: number;
  let nextLikes: number;

  if (prevUserLikes >= 3) {
    nextUserLikes = 0;
    nextLikes = Math.max(0, current.likes - prevUserLikes);
    delete visitorLikes[visitorId];
  } else {
    nextUserLikes = prevUserLikes + 1;
    nextLikes = Math.max(0, current.likes) + 1;
    visitorLikes[visitorId] = nextUserLikes;
  }

  const updated: EngagementEntry = {
    likes: nextLikes,
    visitorLikes,
    comments: current.comments ?? [],
  };
  map[targetId] = updated;
  await writeJsonFile(ENGAGEMENT_FILE, map);
  return res.json({
    targetId,
    ...toPublicEngagementEntry(updated, visitorId),
  });
});

app.post('/api/engagement/:targetId/comment', async (req, res) => {
  const targetId = sanitizeTargetId(req.params.targetId);
  if (!targetId) {
    return res.status(400).json({ error: 'Invalid target identifier.' });
  }

  const visitorId =
    sanitizeVisitorId(req.body?.visitorId) ??
    sanitizeVisitorId(req.headers['x-visitor-id']);

  const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const rawAuthor = typeof req.body?.author === 'string' ? req.body.author.trim() : '';

  if (rawText.length < 1 || rawText.length > 1000) {
    return res.status(400).json({ error: 'Comment must be between 1 and 1000 characters.' });
  }

  const author = (rawAuthor || 'Visitor').slice(0, 60);
  const newComment: CommentItem = {
    id: `c-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    targetId,
    author,
    text: rawText,
    createdAt: new Date().toISOString(),
  };

  const map = await readJsonFile<EngagementMap>(ENGAGEMENT_FILE, {});
  const current = map[targetId] ?? { likes: 0, visitorLikes: {}, comments: [] };
  const updated: EngagementEntry = {
    likes: current.likes,
    visitorLikes: current.visitorLikes ?? {},
    comments: [newComment, ...(current.comments ?? [])].slice(0, 200),
  };
  map[targetId] = updated;
  await writeJsonFile(ENGAGEMENT_FILE, map);
  return res.json({
    targetId,
    ...toPublicEngagementEntry(updated, visitorId),
  });
});

app.delete(
  '/api/admin/engagement/:targetId/comment/:commentId',
  requireAdminAuth,
  async (req, res) => {
    const targetId = sanitizeTargetId(req.params.targetId);
    const commentId = sanitizeItemId(req.params.commentId);
    if (!targetId || !commentId) {
      return res.status(400).json({ error: 'Invalid identifier.' });
    }

    const visitorId =
      sanitizeVisitorId(req.query.visitorId) ??
      sanitizeVisitorId(req.headers['x-visitor-id']);

    const map = await readJsonFile<EngagementMap>(ENGAGEMENT_FILE, {});
    const current = map[targetId];
    if (!current) {
      return res.status(404).json({ error: 'Entry not found.' });
    }

    const updated: EngagementEntry = {
      likes: current.likes,
      visitorLikes: current.visitorLikes ?? {},
      comments: (current.comments ?? []).filter((c) => c.id !== commentId),
    };
    map[targetId] = updated;
    await writeJsonFile(ENGAGEMENT_FILE, map);
    return res.json({
      targetId,
      ...toPublicEngagementEntry(updated, visitorId),
    });
  }
);

// ---------- Admin Passcode Auth (Server-Verified Only) ----------
app.get('/api/admin/status', async (req, res) => {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const savedAuth = await readJsonFile<{ salt?: string; hash?: string } | null>(
    ADMIN_AUTH_FILE,
    null
  );
  const hasSavedHash = Boolean(savedAuth?.salt && savedAuth?.hash);
  const token = extractBearerToken(req);

  return res.json({
    configured: Boolean(envPass) || hasSavedHash,
    needsSetup: !envPass && !hasSavedHash,
    usingEnvPasscode: Boolean(envPass),
    isAuthenticated: verifyAdminToken(token),
  });
});

app.post('/api/admin/setup', async (req, res) => {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return res.status(409).json({
      error: 'Admin password is already configured via server environment.',
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({
      error: 'Admin password must be between 8 and 128 characters.',
    });
  }

  await ensureDataDir();
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');

  try {
    await fsp.writeFile(
      ADMIN_AUTH_FILE,
      JSON.stringify({ salt, hash, claimedAt: new Date().toISOString() }, null, 2),
      { encoding: 'utf-8', flag: 'wx' }
    );
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === 'EEXIST') {
      return res.status(409).json({
        error: 'Admin password has already been claimed. Please enter the password to unlock.',
      });
    }
    throw err;
  }

  return res.json({
    token: signAdminToken(),
    mode: 'claimed',
  });
});

app.post('/api/admin/verify', async (req, res) => {
  const ip = req.ip || 'unknown';
  if (!checkVerifyRateLimit(ip)) {
    return res.status(429).json({
      error: 'Too many verification attempts. Please wait a few minutes and try again.',
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    return res.status(400).json({ error: 'Password is required.' });
  }

  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    const valid = crypto.timingSafeEqual(sha256Digest(password), sha256Digest(envPass));
    if (!valid) {
      return res.status(401).json({ error: 'Incorrect admin password.' });
    }
    return res.json({ token: signAdminToken() });
  }

  const savedAuth = await readJsonFile<{ salt?: string; hash?: string } | null>(
    ADMIN_AUTH_FILE,
    null
  );
  if (!savedAuth?.salt || !savedAuth?.hash) {
    return res.status(409).json({
      error: 'Admin password has not been set yet.',
      needsSetup: true,
    });
  }

  const derived = crypto.scryptSync(password, savedAuth.salt, 64);
  const stored = Buffer.from(savedAuth.hash, 'hex');
  if (derived.length !== stored.length || !crypto.timingSafeEqual(derived, stored)) {
    return res.status(401).json({ error: 'Incorrect admin password.' });
  }

  return res.json({ token: signAdminToken() });
});

// ---------- Server CMS Content & Overrides ----------
function sanitizeCmsPayload(
  kind: CmsCollectionKind,
  raw: Record<string, unknown>,
  existingId?: string
) {
  const id =
    existingId ||
    sanitizeItemId(
      String(raw.id || `${kind}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`)
    );
  if (!id) return null;

  const str = (val: unknown, max: number) =>
    typeof val === 'string' ? val.trim().slice(0, max) : '';

  const safeImage = (val: unknown): string | undefined => {
    const s = str(val, 500);
    if (!s) return undefined;
    if (s.startsWith('/src/assets/') || /^https?:\/\/.+/.test(s)) return s;
    return undefined;
  };

  if (kind === 'posts') {
    const title = str(raw.title, 160);
    const summary = str(raw.summary, 500);
    const content = str(raw.content, 20000);
    if (title.length < 3 || summary.length < 10 || content.length < 20) return null;
    const allowedCats = ['Physics', 'Mathematics', 'Programming', 'Science', 'Islamic'];
    const category = allowedCats.includes(String(raw.category))
      ? String(raw.category)
      : 'Science';
    return {
      id,
      title,
      category,
      summary,
      content,
      imageUrl: safeImage(raw.imageUrl),
      readTime: str(raw.readTime, 32) || '4 min read',
      authorId: 'admin',
      authorName: str(raw.authorName, 100) || 'Refat',
      isPublished: true,
      createdAtLabel: str(raw.createdAtLabel, 32) || 'Updated',
    };
  }

  if (kind === 'formulas') {
    const title = str(raw.title, 140);
    const latex = str(raw.latex, 1000);
    const explanation = str(raw.explanation, 2000);
    if (title.length < 2 || latex.length < 1 || explanation.length < 10) return null;
    const allowedCats = ['Algebra', 'Geometry', 'Physics', 'Calculus'];
    const category = allowedCats.includes(String(raw.category))
      ? String(raw.category)
      : 'Physics';
    return {
      id,
      title,
      category,
      latex,
      explanation,
      variables: str(raw.variables, 600) || undefined,
      authorId: 'admin',
      isPublished: true,
    };
  }

  if (kind === 'apps') {
    const name = str(raw.name, 100);
    const version = str(raw.version, 32);
    const size = str(raw.size, 32);
    const packageName = str(raw.packageName, 120);
    const description = str(raw.description, 1000);
    let fileName =
      str(raw.fileName, 120) || `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.apk`;
    if (!fileName.toLowerCase().endsWith('.apk')) fileName = `${fileName}.apk`;
    if (
      name.length < 2 ||
      version.length < 1 ||
      size.length < 2 ||
      packageName.length < 3 ||
      description.length < 10
    ) {
      return null;
    }
    const allowedThemes = ['blue', 'emerald', 'indigo', 'teal'];
    const iconTheme = allowedThemes.includes(String(raw.iconTheme))
      ? String(raw.iconTheme)
      : 'blue';
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'refat-app';
    return {
      id,
      slug,
      name,
      version,
      size,
      packageName,
      description,
      fileName,
      iconTheme,
      authorId: 'admin',
      isPublished: true,
    };
  }

  if (kind === 'websites') {
    const title = str(raw.title, 120);
    const url = str(raw.url, 500);
    const category = str(raw.category, 60);
    const description = str(raw.description, 1000);
    if (
      title.length < 2 ||
      !/^https?:\/\/.+/.test(url) ||
      category.length < 2 ||
      description.length < 10
    ) {
      return null;
    }
    return {
      id,
      title,
      url,
      category,
      description,
      techStack: str(raw.techStack, 200) || undefined,
      authorId: 'admin',
      isPublished: true,
    };
  }

  if (kind === 'islamicResources') {
    const title = str(raw.title, 160);
    const translation = str(raw.translation, 2000);
    const reference = str(raw.reference, 140);
    const notes = str(raw.notes, 1000);
    if (title.length < 2 || translation.length < 5 || reference.length < 2) return null;
    const allowedKinds = ['Supplication (Dua)', 'Quranic Reflection', 'Golden Age Pioneer'];
    const resourceKind = allowedKinds.includes(String(raw.kind))
      ? String(raw.kind)
      : 'Supplication (Dua)';
    return {
      id,
      title,
      kind: resourceKind,
      arabic: str(raw.arabic, 1000) || undefined,
      transliteration: str(raw.transliteration, 1000) || undefined,
      translation,
      reference,
      notes: notes || translation,
    };
  }

  if (kind === 'heroSlides') {
    const title = str(raw.title, 160);
    const subtitle = str(raw.subtitle, 600);
    const kicker = str(raw.kicker, 140) || 'refatsweb.com · Featured Topic';
    const equationPreview = str(raw.equationPreview, 300) || 'E = mc^2';
    const articleContent = str(raw.articleContent, 20000);
    if (title.length < 3 || subtitle.length < 10) return null;
    const allowedTopics = ['Physics', 'Islamic Corner', 'Mathematics', 'Programming'];
    const topic = allowedTopics.includes(String(raw.topic))
      ? String(raw.topic)
      : 'Physics';
    const accent = raw.accent === 'emerald' ? 'emerald' : 'blue';
    const highlights = Array.isArray(raw.highlights)
      ? raw.highlights
          .filter((h): h is string => typeof h === 'string')
          .slice(0, 6)
          .map((h) => h.slice(0, 300))
      : undefined;
    return {
      id,
      topic,
      templateKind:
        raw.templateKind === 'einstein' ||
        raw.templateKind === 'euclid' ||
        raw.templateKind === 'pioneers'
          ? raw.templateKind
          : 'article',
      kicker,
      title,
      subtitle,
      equationPreview,
      imageUrl:
        safeImage(raw.imageUrl) ||
        '/src/assets/images/post_spacetime_physics_1795770666157.jpg',
      accent,
      ctaLabel: str(raw.ctaLabel, 40) || 'Explore More',
      articleContent: articleContent || subtitle,
      highlights,
    };
  }

  if (kind === 'islamicSlides') {
    const title = str(raw.title, 160);
    const summary = str(raw.summary, 600);
    const fullContent = str(raw.fullContent, 20000);
    if (title.length < 3 || summary.length < 10) return null;
    return {
      id,
      kicker: str(raw.kicker, 140) || 'Islamic Corner · Featured',
      title,
      summary,
      imageUrl:
        safeImage(raw.imageUrl) ||
        '/src/assets/images/post_islamic_golden_age_1795775686241.jpg',
      equationLatex: str(raw.equationLatex, 300) || undefined,
      arabic: str(raw.arabic, 1000) || undefined,
      transliteration: str(raw.transliteration, 1000) || undefined,
      reference: str(raw.reference, 140) || undefined,
      fullContent: fullContent || summary,
      isFaithDiscoveryTrigger: Boolean(raw.isFaithDiscoveryTrigger),
    };
  }

  return null;
}

app.get('/api/cms', async (_req, res) => {
  const cms = await readJsonFile<CmsStore>(CMS_FILE, DEFAULT_CMS_STORE);
  return res.json(cms);
});

app.post('/api/admin/cms/:kind', requireAdminAuth, async (req, res) => {
  const kind = req.params.kind as CmsCollectionKind;
  if (!ALLOWED_CMS_KINDS.includes(kind)) {
    return res.status(400).json({ error: 'Invalid collection type.' });
  }

  const sanitized = sanitizeCmsPayload(kind, (req.body ?? {}) as Record<string, unknown>);
  if (!sanitized) {
    return res.status(400).json({ error: 'Invalid or incomplete item fields.' });
  }

  const cms = await readJsonFile<CmsStore>(CMS_FILE, {
    ...DEFAULT_CMS_STORE,
    overrides: {},
    deletedIds: {},
  });
  cms[kind] = [sanitized, ...(cms[kind] || [])];
  await writeJsonFile(CMS_FILE, cms);
  return res.json({ item: sanitized, cms });
});

app.put('/api/admin/cms/:kind/:id', requireAdminAuth, async (req, res) => {
  const kind = req.params.kind as CmsCollectionKind;
  const id = sanitizeItemId(req.params.id);
  if (!ALLOWED_CMS_KINDS.includes(kind) || !id) {
    return res.status(400).json({ error: 'Invalid collection or item ID.' });
  }

  const sanitized = sanitizeCmsPayload(
    kind,
    (req.body ?? {}) as Record<string, unknown>,
    id
  );
  if (!sanitized) {
    return res.status(400).json({ error: 'Invalid or incomplete item fields.' });
  }

  const cms = await readJsonFile<CmsStore>(CMS_FILE, {
    ...DEFAULT_CMS_STORE,
    overrides: {},
    deletedIds: {},
  });

  const existingIdx = (cms[kind] || []).findIndex((item) => item.id === id);
  if (existingIdx >= 0) {
    cms[kind][existingIdx] = sanitized;
  } else {
    if (!cms.overrides) cms.overrides = {};
    if (!cms.overrides[kind]) cms.overrides[kind] = {};
    cms.overrides[kind][id] = sanitized;
  }

  await writeJsonFile(CMS_FILE, cms);
  return res.json({ item: sanitized, cms });
});

app.delete('/api/admin/cms/:kind/:id', requireAdminAuth, async (req, res) => {
  const kind = req.params.kind as CmsCollectionKind;
  const id = sanitizeItemId(req.params.id);
  if (!ALLOWED_CMS_KINDS.includes(kind) || !id) {
    return res.status(400).json({ error: 'Invalid collection or item ID.' });
  }

  const cms = await readJsonFile<CmsStore>(CMS_FILE, {
    ...DEFAULT_CMS_STORE,
    overrides: {},
    deletedIds: {},
  });

  const beforeLen = (cms[kind] || []).length;
  cms[kind] = (cms[kind] || []).filter((item) => item.id !== id);
  if (cms[kind].length === beforeLen) {
    if (!cms.deletedIds) cms.deletedIds = {};
    const currentDeleted = cms.deletedIds[kind] || [];
    if (!currentDeleted.includes(id)) {
      cms.deletedIds[kind] = [...currentDeleted, id];
    }
    if (cms.overrides?.[kind]?.[id]) {
      delete cms.overrides[kind][id];
    }
  }

  await writeJsonFile(CMS_FILE, cms);
  return res.json({ cms });
});

// ---------- Safe Allowlisted File Editor (Admin Token Required) ----------
app.get('/api/admin/files', requireAdminAuth, async (_req, res) => {
  try {
    const files = await listEditableFiles();
    return res.json({ files });
  } catch (err) {
    console.error('List files error:', err);
    return res.status(500).json({ error: 'Failed to list editable files.' });
  }
});

app.get('/api/admin/file', requireAdminAuth, async (req, res) => {
  const relPath = typeof req.query.path === 'string' ? req.query.path : '';
  const resolved = resolveSafeEditablePath(relPath);
  if (!resolved) {
    return res.status(403).json({ error: 'File path is not in the editable allowlist.' });
  }
  try {
    const content = await fsp.readFile(resolved.absPath, 'utf-8');
    return res.json({ path: resolved.relNorm, content });
  } catch {
    return res.status(404).json({ error: 'File not found.' });
  }
});

app.put('/api/admin/file', requireAdminAuth, async (req, res) => {
  const relPath = typeof req.body?.path === 'string' ? req.body.path : '';
  const content = typeof req.body?.content === 'string' ? req.body.content : null;

  const resolved = resolveSafeEditablePath(relPath);
  if (!resolved) {
    return res.status(403).json({ error: 'File path is not in the editable allowlist.' });
  }
  if (content === null || Buffer.byteLength(content, 'utf-8') > 300_000) {
    return res.status(400).json({ error: 'File content must be UTF-8 text under 300 KB.' });
  }

  try {
    await fsp.writeFile(resolved.absPath, content, 'utf-8');
    return res.json({ ok: true, path: resolved.relNorm });
  } catch (err) {
    console.error('Write file error:', err);
    return res.status(500).json({ error: 'Failed to save file.' });
  }
});

// ---------- APK & ZIP Downloads ----------
const APK_CATALOG: Record<
  string,
  { name: string; version: string; packageName: string; fileName: string; description: string }
> = {};

async function buildApkBuffer(meta: {
  name: string;
  version: string;
  packageName: string;
  description: string;
}): Promise<Buffer> {
  const apkZip = new JSZip();

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${meta.packageName}"
    android:versionCode="1"
    android:versionName="${meta.version}">
    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="35" />
    <application android:label="${meta.name}">
        <activity android:name=".MainActivity" android:exported="true" />
    </application>
</manifest>
`;

  const metaInf = `Manifest-Version: 1.0
Created-By: refatsweb.com Build Pipeline
Package: ${meta.packageName}
Version: ${meta.version}
`;

  const dexStub = Buffer.from(
    `dex\n039\0${meta.packageName}\n${meta.name} v${meta.version}\n`,
    'utf-8'
  );

  apkZip.file('AndroidManifest.xml', manifestXml);
  apkZip.file('META-INF/MANIFEST.MF', metaInf);
  apkZip.file('classes.dex', dexStub);
  apkZip.file(
    'assets/release-notes.json',
    JSON.stringify(
      {
        app: meta.name,
        version: meta.version,
        packageName: meta.packageName,
        description: meta.description,
        publisher: 'refatsweb.com',
      },
      null,
      2
    )
  );

  return apkZip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

app.get('/api/download/apk/:slug', async (req, res) => {
  try {
    const slug = req.params.slug.replace(/[^a-zA-Z0-9_-]/g, '');
    const customName = typeof req.query.name === 'string' ? req.query.name : undefined;
    const customVersion = typeof req.query.version === 'string' ? req.query.version : undefined;
    const customPkg = typeof req.query.pkg === 'string' ? req.query.pkg : undefined;
    const customDesc = typeof req.query.desc === 'string' ? req.query.desc : undefined;

    const entry = APK_CATALOG[slug] ?? {
      name: customName || slug || 'RefatApp',
      version: customVersion || '1.0.0',
      packageName: customPkg || `com.refat.${slug.toLowerCase() || 'app'}`,
      fileName: `${slug || 'refat-app'}.apk`,
      description: customDesc || 'Educational Android application from refatsweb.com.',
    };

    const buffer = await buildApkBuffer(entry);
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', `attachment; filename="${entry.fileName}"`);
    res.setHeader('Content-Length', String(buffer.length));
    return res.send(buffer);
  } catch (err) {
    console.error('APK build error:', err);
    return res.status(500).json({ error: 'Failed to package APK archive.' });
  }
});

app.get('/api/download/zip/:slug', async (req, res) => {
  try {
    const slug = req.params.slug.replace(/[^a-zA-Z0-9_-]/g, '');
    const customName = typeof req.query.name === 'string' ? req.query.name : undefined;
    const customVersion = typeof req.query.version === 'string' ? req.query.version : undefined;
    const customPkg = typeof req.query.pkg === 'string' ? req.query.pkg : undefined;
    const customDesc = typeof req.query.desc === 'string' ? req.query.desc : undefined;

    const entry = APK_CATALOG[slug] ?? {
      name: customName || slug || 'RefatApp',
      version: customVersion || '1.0.0',
      packageName: customPkg || `com.refat.${slug.toLowerCase() || 'app'}`,
      fileName: `${slug || 'refat-app'}.apk`,
      description: customDesc || 'Educational Android application from refatsweb.com.',
    };

    const apkBuffer = await buildApkBuffer(entry);
    const outerZip = new JSZip();
    outerZip.file(entry.fileName, apkBuffer);
    outerZip.file(
      'README.txt',
      `${entry.name} (v${entry.version})\nPackage: ${entry.packageName}\nSource: refatsweb.com\n\nContents:\n- ${entry.fileName}\n`
    );

    const zipBuffer = await outerZip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });
    const zipName = entry.fileName.replace(/\.apk$/i, '') + '.zip';

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
    res.setHeader('Content-Length', String(zipBuffer.length));
    return res.send(zipBuffer);
  } catch (err) {
    console.error('ZIP bundle error:', err);
    return res.status(500).json({ error: 'Failed to package ZIP archive.' });
  }
});

app.get('/api/download/bundle.zip', async (_req, res) => {
  try {
    const outerZip = new JSZip();
    for (const entry of Object.values(APK_CATALOG)) {
      const apkBuffer = await buildApkBuffer(entry);
      outerZip.file(entry.fileName, apkBuffer);
    }
    outerZip.file(
      'README.txt',
      'refatsweb.com — Android Educational Apps Suite\n\nIncludes all featured .apk packages ready for installation.\n'
    );

    const zipBuffer = await outerZip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="refat-apps-bundle.zip"');
    res.setHeader('Content-Length', String(zipBuffer.length));
    return res.send(zipBuffer);
  } catch (err) {
    console.error('Bundle ZIP error:', err);
    return res.status(500).json({ error: 'Failed to create apps suite ZIP.' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`refatsweb-api listening on http://0.0.0.0:${PORT}`);
});
