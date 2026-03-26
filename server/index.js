const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { readDb, writeDb } = require('./lib/db');
const {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  generateSalt,
  generateUserId,
} = require('./lib/auth');

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 8787);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const DAILY_REQUEST_LIMIT = Number(process.env.DAILY_REQUEST_LIMIT || 40);
const DAILY_PROMPT_CHAR_LIMIT = Number(process.env.DAILY_PROMPT_CHAR_LIMIT || 25000);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function isValidEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim().toLowerCase());
}

function parseBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  const [type, token] = authHeader.split(' ');
  if (type !== 'Bearer' || !token) return null;
  return token;
}

async function authMiddleware(req, res, next) {
  const token = parseBearerToken(req);
  if (!token) return res.status(401).json({ error: 'Token manquant' });

  const payload = verifyToken(token);
  if (!payload?.uid) return res.status(401).json({ error: 'Token invalide ou expire' });

  const db = await readDb();
  const user = db.users.find((item) => item.id === payload.uid);
  if (!user) return res.status(401).json({ error: 'Utilisateur introuvable' });

  req.authUser = user;
  req.db = db;
  return next();
}

function extractTextFromResponse(data) {
  if (typeof data?.output_text === 'string' && data.output_text.trim().length > 0) {
    return data.output_text.trim();
  }

  if (Array.isArray(data?.output)) {
    const text = data.output
      .flatMap((item) => (Array.isArray(item?.content) ? item.content : []))
      .map((item) => item?.text)
      .filter((item) => typeof item === 'string')
      .join('\n')
      .trim();
    if (text.length > 0) return text;
  }

  return '';
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'notice-ia-server', auth: true, quota: true });
});

app.post('/api/auth/register', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email)) return res.status(400).json({ error: 'Email invalide' });
  if (password.length < 6) return res.status(400).json({ error: 'Mot de passe trop court (min 6)' });

  const db = await readDb();
  if (db.users.some((user) => user.email === email)) {
    return res.status(409).json({ error: 'Compte deja existant' });
  }

  const salt = generateSalt();
  const user = {
    id: generateUserId(),
    email,
    salt,
    passwordHash: hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };

  db.users.push(user);
  await writeDb(db);

  const token = signToken({ uid: user.id });
  return res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email)) return res.status(400).json({ error: 'Email invalide' });
  if (!password) return res.status(400).json({ error: 'Mot de passe requis' });

  const db = await readDb();
  const user = db.users.find((item) => item.email === email);
  if (!user) return res.status(401).json({ error: 'Identifiants invalides' });

  const ok = verifyPassword(password, user.salt, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Identifiants invalides' });

  const token = signToken({ uid: user.id });
  return res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  return res.json({ user: sanitizeUser(req.authUser) });
});

app.get('/api/usage', authMiddleware, async (req, res) => {
  const today = getTodayKey();
  const usage =
    req.db.usage.find((item) => item.userId === req.authUser.id && item.day === today) ||
    { requests: 0, promptChars: 0 };

  return res.json({
    day: today,
    limits: {
      requests: DAILY_REQUEST_LIMIT,
      promptChars: DAILY_PROMPT_CHAR_LIMIT,
    },
    usage,
    remaining: {
      requests: Math.max(0, DAILY_REQUEST_LIMIT - usage.requests),
      promptChars: Math.max(0, DAILY_PROMPT_CHAR_LIMIT - usage.promptChars),
    },
  });
});

app.post('/api/coach', authMiddleware, async (req, res) => {
  if (!OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OPENAI_API_KEY manquante cote serveur' });
  }

  const userPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!userPrompt) return res.status(400).json({ error: 'Prompt vide' });

  const today = getTodayKey();
  let usage = req.db.usage.find((item) => item.userId === req.authUser.id && item.day === today);
  if (!usage) {
    usage = { userId: req.authUser.id, day: today, requests: 0, promptChars: 0 };
    req.db.usage.push(usage);
  }

  if (usage.requests >= DAILY_REQUEST_LIMIT) {
    return res.status(429).json({ error: 'Quota journalier depasse (requests)' });
  }

  if (usage.promptChars + userPrompt.length > DAILY_PROMPT_CHAR_LIMIT) {
    return res.status(429).json({ error: 'Quota journalier depasse (taille prompts)' });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        input: [
          {
            role: 'system',
            content:
              'Tu es un coach de prompts en francais. Reponds en 3 parties: diagnostic, prompt ameliore, variante courte.',
          },
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: 'Erreur OpenAI',
        details: data,
      });
    }

    usage.requests += 1;
    usage.promptChars += userPrompt.length;
    await writeDb(req.db);

    return res.json({
      output_text: extractTextFromResponse(data),
      raw: data,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Echec de communication avec OpenAI',
      details: String(error),
    });
  }
});

app.listen(PORT, () => {
  if (process.env.APP_SERVER_SECRET === undefined) {
    console.warn('APP_SERVER_SECRET absent: utilise une valeur forte avant la production.');
  }
  console.log(`notice-ia server running on http://localhost:${PORT}`);
});
