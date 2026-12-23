import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import firebaseConfig from './firebase-applet-config.json';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Initialize Firebase Admin (only verifyIdToken — zero IAM required)
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

const ALLOWED_ADMIN_EMAILS = new Set([
  'yy7379627@gmail.com',
  'yadavyuvraj915@gmail.com',
]);

// Dedicated v1beta Gemini client for Omni Flash video generation
const mediaBetaAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    timeout: 300_000,
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Lightweight in-memory rate limiter for contact validation and GitHub proxy
const rateMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || entry.resetAt <= now) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

// Cache GitHub responses for 5 minutes to protect public rate limits
const githubCache = new Map<string, { data: unknown; expiresAt: number }>();

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  subject: z.string().trim().min(2, 'Subject is required.').max(180),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
  website: z.string().max(200).optional(), // honeypot
});

const uploadSchema = z.object({
  filename: z.string().min(1).max(160),
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']),
  dataBase64: z.string().min(10).max(8_000_000),
});

const videoSchema = z.object({
  imageBase64: z.string().min(16).max(8_000_000),
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp']),
  prompt: z.string().trim().min(3, 'Please describe the motion for the video.').max(600),
  aspectRatio: z.enum(['16:9', '9:16']),
});

function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

function getExtForMime(mimeType: string): string {
  switch (mimeType) {
    case 'image/png': return '.png';
    case 'image/jpeg': return '.jpg';
    case 'image/webp': return '.webp';
    case 'application/pdf': return '.pdf';
    default: return '.bin';
  }
}

async function requireAdminToken(req: express.Request, res: express.Response): Promise<{ uid: string; email: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in as admin.' });
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Empty authorization token.' });
    return null;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email || decoded.email_verified !== true) {
      res.status(403).json({ error: 'A verified Google account is required.' });
      return null;
    }
    if (!ALLOWED_ADMIN_EMAILS.has(decoded.email.toLowerCase())) {
      res.status(403).json({ error: 'This account is not authorized for admin uploads.' });
      return null;
    }
    return { uid: decoded.uid, email: decoded.email };
  } catch (err) {
    console.error('Admin token verification failed:', err);
    res.status(401).json({ error: 'Invalid or expired sign-in token.' });
    return null;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  // Minimal security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Serve uploaded portfolio assets safely (confined to UPLOADS_DIR)
  app.get('/uploads/:filename', (req, res) => {
    const raw = req.params.filename;
    if (!/^[a-zA-Z0-9._-]+$/.test(raw)) {
      res.status(400).json({ error: 'Invalid filename' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, raw);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    if (!fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    res.sendFile(resolved);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Validate and sanitize contact form submissions before saving to Firestore
  app.post('/api/contact/validate', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`contact:${ip}`, 8, 60_000)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a minute and try again.' });
      return;
    }
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Invalid contact form data.';
      res.status(400).json({ error: firstIssue });
      return;
    }
    // Silent honeypot rejection
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(200).json({ ok: true, blocked: true });
      return;
    }
    res.json({
      ok: true,
      sanitized: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });
  });

  // Fetch GitHub profile + public repos + recent public activity with caching
  app.get('/api/github/:username', async (req, res) => {
    const username = req.params.username.trim();
    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(username)) {
      res.status(400).json({ error: 'Invalid GitHub username.' });
      return;
    }

    const cacheKey = username.toLowerCase();
    const cached = githubCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.data);
      return;
    }

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'yuvraj-yadav-portfolio',
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    try {
      const [profileRes, reposRes, eventsRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=12`, { headers }),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=15`, { headers }),
      ]);

      if (!profileRes.ok) {
        res.status(profileRes.status === 404 ? 404 : 502).json({
          error: profileRes.status === 404 ? 'GitHub user not found.' : 'GitHub API is currently rate-limited or unavailable.',
          fallback: true,
        });
        return;
      }

      const profileJson = await profileRes.json();
      const reposJson = reposRes.ok ? await reposRes.json() : [];
      const eventsJson = eventsRes.ok ? await eventsRes.json() : [];

      const repos = Array.isArray(reposJson)
        ? reposJson.map((r: Record<string, unknown>) => ({
            id: Number(r.id),
            name: String(r.name ?? ''),
            description: r.description ? String(r.description) : '',
            htmlUrl: String(r.html_url ?? ''),
            language: r.language ? String(r.language) : 'Code',
            stargazersCount: Number(r.stargazers_count ?? 0),
            forksCount: Number(r.forks_count ?? 0),
            updatedAt: String(r.updated_at ?? ''),
            fork: Boolean(r.fork),
          }))
        : [];

      const languageCounts: Record<string, number> = {};
      for (const repo of repos) {
        if (!repo.fork && repo.language && repo.language !== 'Code') {
          languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
        }
      }

      const events = Array.isArray(eventsJson)
        ? eventsJson.slice(0, 8).map((ev: Record<string, unknown>) => {
            const repo = (ev.repo ?? {}) as Record<string, unknown>;
            const payload = (ev.payload ?? {}) as Record<string, unknown>;
            const commits = Array.isArray(payload.commits) ? payload.commits.length : 0;
            return {
              id: String(ev.id ?? ''),
              type: String(ev.type ?? 'Event'),
              repoName: String(repo.name ?? ''),
              createdAt: String(ev.created_at ?? ''),
              detail:
                ev.type === 'PushEvent'
                  ? `Pushed ${commits || 1} commit${commits === 1 ? '' : 's'}`
                  : ev.type === 'CreateEvent'
                  ? `Created ${String(payload.ref_type ?? 'repository')}`
                  : ev.type === 'WatchEvent'
                  ? 'Starred repository'
                  : String(ev.type ?? '').replace(/Event$/, ''),
            };
          })
        : [];

      const payload = {
        profile: {
          login: String(profileJson.login ?? username),
          name: profileJson.name ? String(profileJson.name) : username,
          avatarUrl: String(profileJson.avatar_url ?? ''),
          bio: profileJson.bio ? String(profileJson.bio) : '',
          htmlUrl: String(profileJson.html_url ?? `https://github.com/${username}`),
          publicRepos: Number(profileJson.public_repos ?? 0),
          followers: Number(profileJson.followers ?? 0),
          following: Number(profileJson.following ?? 0),
        },
        repos: repos.slice(0, 6),
        languageBreakdown: Object.entries(languageCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([language, count]) => ({ language, count })),
        events,
        fetchedAt: new Date().toISOString(),
      };

      githubCache.set(cacheKey, { data: payload, expiresAt: Date.now() + 5 * 60_000 });
      res.json(payload);
    } catch (err) {
      console.error('GitHub API error:', err);
      res.status(502).json({ error: 'Unable to reach GitHub right now.', fallback: true });
    }
  });

  // Admin file upload (images or resume PDF) — verified via Firebase ID token
  app.post('/api/upload', async (req, res) => {
    const admin = await requireAdminToken(req, res);
    if (!admin) return;

    const parsed = uploadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Unsupported file type or invalid upload payload.' });
      return;
    }

    const base64Clean = parsed.data.dataBase64.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(base64Clean, 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(413).json({ error: 'File must be smaller than 5 MB.' });
      return;
    }
    if (!verifyMagicBytes(buffer, parsed.data.mimeType)) {
      res.status(400).json({ error: 'File contents do not match the declared file type.' });
      return;
    }

    const safeStem = parsed.data.filename
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40) || 'asset';
    const fileId = crypto.randomBytes(6).toString('hex');
    const savedName = `${safeStem}-${fileId}${getExtForMime(parsed.data.mimeType)}`;
    const destPath = path.resolve(UPLOADS_DIR, savedName);
    if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    fs.writeFileSync(destPath, buffer);
    res.json({ url: `/uploads/${savedName}`, filename: savedName });
  });

  // Animate uploaded image into video using Gemini Interactions API (gemini-omni-1.2-flash)
  app.post('/api/animate-video', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`video:${ip}`, 5, 60_000)) {
      res.status(429).json({ error: 'Too many video generation requests. Please wait a moment.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(400).json({
        error: 'No Gemini API key is configured. Add a billing-enabled GEMINI_API_KEY in Settings > Secrets to enable image-to-video generation.',
      });
      return;
    }

    const parsed = videoSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid video request.' });
      return;
    }

    const cleanBase64 = parsed.data.imageBase64.replace(/^data:[^;]+;base64,/, '');
    const imgBuf = Buffer.from(cleanBase64, 'base64');
    if (imgBuf.length > 5 * 1024 * 1024) {
      res.status(413).json({ error: 'Uploaded photo must be smaller than 5 MB.' });
      return;
    }
    if (!verifyMagicBytes(imgBuf, parsed.data.mimeType)) {
      res.status(400).json({ error: 'Uploaded file is not a valid PNG, JPEG, or WebP image.' });
      return;
    }

    try {
      const interaction = await mediaBetaAi.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: [
            {
              type: 'image',
              mime_type: parsed.data.mimeType,
              data: cleanBase64,
            },
            {
              type: 'text',
              text: parsed.data.prompt,
            },
          ],
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: parsed.data.aspectRatio,
          },
        },
        { timeout: 300_000 },
      );

      const videoPart = interaction.output_video;
      if (!videoPart?.data) {
        res.status(502).json({
          error: `Video generation completed without returning video bytes (status: ${interaction.status}).`,
        });
        return;
      }

      const mimeType = videoPart.mime_type || 'video/mp4';
      res.json({
        videoUrl: `data:${mimeType};base64,${videoPart.data}`,
        mimeType,
        aspectRatio: parsed.data.aspectRatio,
      });
    } catch (err: unknown) {
      console.error('Video generation error:', err);
      const rawMsg = err instanceof Error ? err.message : String(err);
      if (/RESOURCE_EXHAUSTED|429|quota|billing/i.test(rawMsg)) {
        res.status(429).json({
          error: 'This video model requires a billing-enabled Gemini API key with available quota. Select one in Settings > Secrets and try again.',
        });
        return;
      }
      if (/PERMISSION_DENIED|403|API_KEY_INVALID|400/i.test(rawMsg)) {
        res.status(403).json({
          error: 'The configured API key does not have access to gemini-omni-1.2-flash. Check your key in Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({
        error: 'Video generation failed. Please try again with a different prompt or verify your API key in Settings > Secrets.',
      });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
