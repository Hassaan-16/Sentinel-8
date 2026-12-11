'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fsp = require('node:fs/promises');
const {
  ALPHABET,
  CODE_LENGTH,
  SHARED_SECRET,
  generateCodeForCounter,
  verifyCodeOffline,
} = require('../src/hmac8');
const { CodeStore } = require('../src/store');
const { createApp } = require('../src/server');

const ALLOWED_REGEX = /^[A-Za-z0-9!@#$%^&*]{8}$/;

test('generateCodeForCounter produces deterministic 8-char codes from allowed alphabet', () => {
  const seen = new Set();
  for (let c = 1; c <= 500; c++) {
    const code = generateCodeForCounter(c);
    assert.equal(code.length, CODE_LENGTH);
    assert.match(code, ALLOWED_REGEX);
    assert.equal(generateCodeForCounter(c), code);
    assert.equal(seen.has(code), false, `Duplicate code at counter ${c}`);
    seen.add(code);
  }
  assert.equal(ALPHABET.length, 70);
  assert.ok(SHARED_SECRET.length >= 24);
});

test('verifyCodeOffline validates codes without talking to generator and enforces 1-time use', () => {
  const usedCounters = new Set();
  let lastCounter = 0;

  const code1 = generateCodeForCounter(1);
  const code3 = generateCodeForCounter(3); // skipped counter 2 (e.g. unused code)

  // Verify code 1
  const res1 = verifyCodeOffline(code1, { lastCounter, usedCounters });
  assert.equal(res1.valid, true);
  assert.equal(res1.matchedCounter, 1);
  usedCounters.add(res1.matchedCounter);
  lastCounter = res1.matchedCounter;

  // Replaying code 1 must fail
  const replay1 = verifyCodeOffline(code1, { lastCounter, usedCounters });
  assert.equal(replay1.valid, false);

  // Verify code 3 within look-ahead window
  const res3 = verifyCodeOffline(code3, { lastCounter, usedCounters });
  assert.equal(res3.valid, true);
  assert.equal(res3.matchedCounter, 3);

  // Garbage code must fail
  const bad = verifyCodeOffline('BAD!1234', { lastCounter, usedCounters });
  assert.equal(bad.valid, false);
});

test('CodeStore enforces strict 1-time uniqueness and persists across restarts', async () => {
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'sentinel8-'));
  const dataFile = path.join(tmpDir, 'state.json');

  try {
    const store1 = new CodeStore(dataFile);
    const issued = await Promise.all([
      store1.issueNextCode('first'),
      store1.issueNextCode('second'),
      store1.issueNextCode('third'),
    ]);

    assert.deepEqual(
      issued.map((e) => e.counter),
      [1, 2, 3]
    );
    assert.equal(new Set(issued.map((e) => e.code)).size, 3);

    // Reload from disk in a fresh store instance
    const store2 = new CodeStore(dataFile);
    const fourth = await store2.issueNextCode('fourth');
    assert.equal(fourth.counter, 4);
    assert.equal(
      issued.some((e) => e.code === fourth.code),
      false
    );

    const history = await store2.getHistory();
    assert.equal(history.totalIssued, 4);
    assert.equal(history.lastCounter, 4);
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true });
  }
});

test('HTTP API serves auth, code generation, and history endpoints', async () => {
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'sentinel8-http-'));
  const dataFile = path.join(tmpDir, 'state.json');
  const store = new CodeStore(dataFile);
  await store.init();
  const app = createApp(store);

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    // Health check
    const healthRes = await fetch(`${base}/api/health`);
    assert.equal(healthRes.status, 200);

    // Mock login succeeds even with empty body
    const loginRes = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.equal(loginData.ok, true);

    // Generate two distinct 8-char codes
    const gen1 = await fetch(`${base}/api/codes/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'Unit Test A' }),
    }).then((r) => r.json());

    const gen2 = await fetch(`${base}/api/codes/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'Unit Test B' }),
    }).then((r) => r.json());

    assert.match(gen1.code, ALLOWED_REGEX);
    assert.match(gen2.code, ALLOWED_REGEX);
    assert.notEqual(gen1.code, gen2.code);
    assert.equal(gen1.counter, 1);
    assert.equal(gen2.counter, 2);

    // History returns both
    const hist = await fetch(`${base}/api/codes`).then((r) => r.json());
    assert.equal(hist.totalIssued, 2);
    assert.equal(hist.codes.length, 2);

    // Reset clears all generated codes and resets counter to 0
    const resetRes = await fetch(`${base}/api/codes/reset`, {
      method: 'POST',
    });
    assert.equal(resetRes.status, 200);
    const resetData = await resetRes.json();
    assert.equal(resetData.ok, true);
    assert.equal(resetData.totalIssued, 0);
    assert.equal(resetData.lastCounter, 0);

    // Next generated code restarts from counter #1
    const afterReset = await fetch(`${base}/api/codes/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'After Reset' }),
    }).then((r) => r.json());
    assert.equal(afterReset.counter, 1);
    assert.equal(afterReset.code, gen1.code);

    // Three.js module is served locally
    const threeRes = await fetch(`${base}/vendor/three/three.module.js`);
    assert.equal(threeRes.status, 200);
    await threeRes.body?.cancel();
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    await fsp.rm(tmpDir, { recursive: true, force: true });
  }
});
