'use strict';

const path = require('node:path');
const express = require('express');
const { ALPHABET, CODE_LENGTH, SHARED_SECRET } = require('./hmac8');
const { CodeStore } = require('./store');

function createApp(store = new CodeStore(), { serveStatic = true } = {}) {
  const app = express();

  app.use(express.json());
  if (serveStatic) {
    app.use(
      '/vendor/three',
      express.static(path.join(__dirname, '..', 'node_modules', 'three', 'build'))
    );
    app.use(express.static(path.join(__dirname, '..', 'public')));
  }

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'sentinel-8' });
  });

  // Mock authentication endpoint — clicking Login immediately signs in
  app.post('/api/auth/login', (req, res) => {
    const rawEmail =
      req.body && typeof req.body.email === 'string' ? req.body.email.trim() : '';
    const email = rawEmail || 'operator@sentinel-8.local';
    res.json({
      ok: true,
      user: {
        email,
        role: 'Operator',
        authenticatedAt: new Date().toISOString(),
      },
    });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/info', (_req, res) => {
    res.json({
      service: 'Sentinel-8',
      algorithm: 'HMAC-SHA256 (Counter-Based HOTP)',
      codeLength: CODE_LENGTH,
      alphabet: ALPHABET,
      alphabetLength: ALPHABET.length,
      sharedSecret: SHARED_SECRET,
    });
  });

  app.get('/api/codes', async (req, res, next) => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
      const data = await store.getHistory(limit);
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/codes/generate', async (req, res, next) => {
    try {
      const label =
        req.body && typeof req.body.label === 'string' ? req.body.label : '';
      const entry = await store.issueNextCode(label);
      res.status(201).json(entry);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/codes/reset', async (_req, res, next) => {
    try {
      const state = await store.reset();
      res.json({ ok: true, ...state });
    } catch (err) {
      next(err);
    }
  });

  app.use((err, _req, res, _next) => {
    console.error('[Sentinel-8 Error]', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

const defaultStore = new CodeStore();
const app = createApp(defaultStore);

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = process.env.HOST || '0.0.0.0';

  defaultStore
    .init()
    .then(() => {
      app.listen(PORT, HOST, () => {
        console.log(`Sentinel-8 running on http://${HOST}:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to initialize Sentinel-8 store:', err);
      process.exit(1);
    });
}

app.createApp = createApp;
module.exports = app;
