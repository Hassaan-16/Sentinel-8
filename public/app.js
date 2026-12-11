import { createStatueScene, createGlobeScene } from '/scenes.js';

const SESSION_KEY = 'sentinel8_user';

// DOM elements
const authView = document.getElementById('auth-view');
const appView = document.getElementById('app-view');
const loginForm = document.getElementById('login-form');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const rememberMe = document.getElementById('remember-me');
const logoutBtn = document.getElementById('logout-btn');
const userChip = document.getElementById('user-chip');

const statueCanvasHost = document.getElementById('statue-canvas');
const globeCanvasHost = document.getElementById('globe-canvas');

const statTotal = document.getElementById('stat-total');
const statNext = document.getElementById('stat-next');

const generateForm = document.getElementById('generate-form');
const codeLabelInput = document.getElementById('code-label');
const generateBtn = document.getElementById('generate-btn');

const codeStage = document.getElementById('code-stage');
const codePlaceholder = document.getElementById('code-placeholder');
const codeResult = document.getElementById('code-result');
const activeCounterEl = document.getElementById('active-counter');
const activeLabelEl = document.getElementById('active-label');
const activeTimeEl = document.getElementById('active-time');
const codeTilesEl = document.getElementById('code-tiles');
const copyActiveBtn = document.getElementById('copy-active-btn');
const copyFeedbackEl = document.getElementById('copy-feedback');

const historyBody = document.getElementById('history-body');
const refreshBtn = document.getElementById('refresh-btn');
const resetBtn = document.getElementById('reset-btn');

// Modal elements
const specModal = document.getElementById('spec-modal');
const openSpecBtn = document.getElementById('open-spec-btn');
const closeSpecBtn = document.getElementById('close-spec-btn');
const specSecretEl = document.getElementById('spec-secret');
const specAlphabetEl = document.getElementById('spec-alphabet');
const toggleSecretBtn = document.getElementById('toggle-secret-btn');
const copySecretBtn = document.getElementById('copy-secret-btn');
const specSnippetEl = document.getElementById('spec-snippet');
const tabBtns = document.querySelectorAll('.tab-btn');

let activeCode = '';
let serviceInfo = null;
let secretVisible = false;
let currentLang = 'js';

let statueScene = null;
let globeScene = null;

function ensureStatueScene() {
  if (!statueScene && statueCanvasHost) {
    try {
      statueScene = createStatueScene(statueCanvasHost);
    } catch (err) {
      console.warn('3D statue scene unavailable:', err);
    }
  }
  return statueScene;
}

function ensureGlobeScene() {
  if (!globeScene && globeCanvasHost) {
    try {
      globeScene = createGlobeScene(globeCanvasHost);
    } catch (err) {
      console.warn('3D globe scene unavailable:', err);
    }
  }
  return globeScene;
}

// ==================== AUTH ====================
function getStoredUser() {
  const raw =
    localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveUser(user, persist) {
  const serialized = JSON.stringify(user);
  if (persist) {
    localStorage.setItem(SESSION_KEY, serialized);
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, serialized);
    localStorage.removeItem(SESSION_KEY);
  }
}

function clearUser() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

function showDashboard(user) {
  userChip.textContent = user.email;
  authView.classList.add('hidden');
  appView.classList.remove('hidden');

  if (statueScene) statueScene.stop();
  const globe = ensureGlobeScene();
  if (globe) {
    requestAnimationFrame(() => globe.start());
  }

  loadHistory();
  loadInfo();
}

function showLogin() {
  appView.classList.add('hidden');
  authView.classList.remove('hidden');

  if (globeScene) globeScene.stop();
  const statue = ensureStatueScene();
  if (statue) {
    requestAnimationFrame(() => statue.start());
  }
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail.value.trim() }),
    });
    const data = await res.json();
    const user = data.user || {
      email: loginEmail.value.trim() || 'operator@sentinel-8.local',
    };
    saveUser(user, rememberMe.checked);
    showDashboard(user);
  } catch {
    const user = {
      email: loginEmail.value.trim() || 'operator@sentinel-8.local',
    };
    saveUser(user, rememberMe.checked);
    showDashboard(user);
  }
});

logoutBtn.addEventListener('click', async () => {
  clearUser();
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // ignore
  }
  showLogin();
});

// Sentinel looks respectfully to the left while typing the password
if (loginPassword) {
  loginPassword.addEventListener('focus', () => {
    if (statueScene) statueScene.setLookAway(true);
  });
  loginPassword.addEventListener('input', () => {
    if (statueScene) statueScene.setLookAway(true);
  });
  loginPassword.addEventListener('blur', () => {
    if (statueScene) statueScene.setLookAway(false);
  });
}

// ==================== CODE GENERATION ====================
function classifyChar(ch) {
  if (ch >= 'A' && ch <= 'Z') return 'upper';
  if (ch >= 'a' && ch <= 'z') return 'lower';
  if (ch >= '0' && ch <= '9') return 'digit';
  return 'special';
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function clearActiveCodeDisplay() {
  activeCode = '';
  codeStage.classList.remove('active');
  codeStage.classList.add('empty');
  codeResult.classList.add('hidden');
  codePlaceholder.classList.remove('hidden');
  codeTilesEl.innerHTML = '';
  copyFeedbackEl.textContent = '';
}

function renderActiveCode(entry) {
  activeCode = entry.code;
  codeStage.classList.remove('empty');
  codeStage.classList.add('active');
  codePlaceholder.classList.add('hidden');
  codeResult.classList.remove('hidden');

  activeCounterEl.textContent = `Counter #${entry.counter}`;
  activeLabelEl.textContent = entry.label ? `• ${entry.label}` : '';
  activeTimeEl.textContent = formatTime(entry.createdAt);
  copyFeedbackEl.textContent = '';

  codeTilesEl.innerHTML = '';
  for (const ch of entry.code) {
    const tile = document.createElement('div');
    tile.className = `char-tile ${classifyChar(ch)}`;
    tile.textContent = ch;
    codeTilesEl.appendChild(tile);
  }
}

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}

generateForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  generateBtn.disabled = true;
  generateBtn.textContent = 'Generating...';
  try {
    const res = await fetch('/api/codes/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: codeLabelInput.value.trim() }),
    });
    if (!res.ok) throw new Error('Failed to generate code');
    const entry = await res.json();
    codeLabelInput.value = '';
    renderActiveCode(entry);
    if (globeScene) globeScene.pulse();
    await loadHistory();
  } catch (err) {
    alert(err.message || 'Could not generate code.');
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = 'Generate 8-Char Code';
  }
});

copyActiveBtn.addEventListener('click', async () => {
  if (!activeCode) return;
  await copyText(activeCode);
  copyFeedbackEl.textContent = 'Copied!';
  setTimeout(() => {
    copyFeedbackEl.textContent = '';
  }, 1800);
});

// ==================== CLEAR & RESET ====================
resetBtn.addEventListener('click', async () => {
  const confirmed = window.confirm(
    'Clear all generated codes and reset the counter back to #1?'
  );
  if (!confirmed) return;

  resetBtn.disabled = true;
  resetBtn.textContent = 'Resetting...';
  try {
    const res = await fetch('/api/codes/reset', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset codes');
    clearActiveCodeDisplay();
    if (globeScene) globeScene.pulse();
    await loadHistory();
  } catch (err) {
    alert(err.message || 'Could not reset codes.');
  } finally {
    resetBtn.disabled = false;
    resetBtn.textContent = 'Clear & Reset';
  }
});

// ==================== HISTORY ====================
async function loadHistory() {
  try {
    const res = await fetch('/api/codes');
    if (!res.ok) return;
    const data = await res.json();

    statTotal.textContent = String(data.totalIssued);
    statNext.textContent = `#${data.lastCounter + 1}`;
    if (globeScene) globeScene.setActiveCount(data.totalIssued);

    if (!data.codes || data.codes.length === 0) {
      historyBody.innerHTML =
        '<tr><td colspan="6" class="empty-cell">No codes generated yet.</td></tr>';
      return;
    }

    historyBody.innerHTML = '';
    for (const item of data.codes) {
      const tr = document.createElement('tr');

      const tdCounter = document.createElement('td');
      tdCounter.textContent = `#${item.counter}`;

      const tdCode = document.createElement('td');
      const codeSpan = document.createElement('span');
      codeSpan.className = 'code-inline';
      codeSpan.textContent = item.code;
      tdCode.appendChild(codeSpan);

      const tdLabel = document.createElement('td');
      tdLabel.textContent = item.label || '—';
      if (!item.label) tdLabel.className = 'muted';

      const tdTime = document.createElement('td');
      tdTime.textContent = formatTime(item.createdAt);
      tdTime.className = 'muted';

      const tdStatus = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = 'pill pill-used';
      pill.textContent = '1-TIME ISSUED';
      tdStatus.appendChild(pill);

      const tdAction = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-ghost btn-xs';
      btn.textContent = 'Copy';
      btn.addEventListener('click', async () => {
        await copyText(item.code);
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1400);
      });
      tdAction.appendChild(btn);

      tr.append(tdCounter, tdCode, tdLabel, tdTime, tdStatus, tdAction);
      historyBody.appendChild(tr);
    }
  } catch {
    // ignore transient network issues
  }
}

refreshBtn.addEventListener('click', loadHistory);

// ==================== OFFLINE VERIFIER MODAL ====================
async function loadInfo() {
  try {
    const res = await fetch('/api/info');
    if (!res.ok) return;
    serviceInfo = await res.json();
    specAlphabetEl.textContent = serviceInfo.alphabet;
    renderSecret();
    renderSnippet();
  } catch {
    // ignore
  }
}

function renderSecret() {
  if (!serviceInfo) return;
  specSecretEl.textContent = secretVisible
    ? serviceInfo.sharedSecret
    : '•'.repeat(serviceInfo.sharedSecret.length);
  toggleSecretBtn.textContent = secretVisible ? 'Hide' : 'Show';
}

function renderSnippet() {
  if (!serviceInfo) return;
  const secretVal = secretVisible
    ? serviceInfo.sharedSecret
    : 'YOUR_HARDCODED_SHARED_SECRET';

  if (currentLang === 'js') {
    specSnippetEl.textContent = `const crypto = require('node:crypto');

const SHARED_SECRET = '${secretVal}';
const ALPHABET = '${serviceInfo.alphabet}';

function generateCode(counter) {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter), 0);
  const digest = crypto.createHmac('sha256', SHARED_SECRET).update(buf).digest();
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += ALPHABET[digest.readUInt32BE(i * 4) % ALPHABET.length];
  }
  return code;
}

// Offline verification (no network call to Sentinel-8):
function verifyCode(inputCode, lastCounter, usedCounters, lookAhead = 100) {
  for (let c = lastCounter + 1; c <= lastCounter + lookAhead; c++) {
    if (usedCounters.has(c)) continue;
    if (generateCode(c) === inputCode) {
      usedCounters.add(c);
      return { valid: true, counter: c };
    }
  }
  return { valid: false, counter: null };
}`;
  } else {
    specSnippetEl.textContent = `import hashlib, hmac, struct

SHARED_SECRET = b'${secretVal}'
ALPHABET = '${serviceInfo.alphabet}'

def generate_code(counter: int) -> str:
    msg = struct.pack('>Q', counter)
    digest = hmac.new(SHARED_SECRET, msg, hashlib.sha256).digest()
    return ''.join(
        ALPHABET[struct.unpack('>I', digest[i*4:(i+1)*4])[0] % len(ALPHABET)]
        for i in range(8)
    )

# Offline verification (no network call to Sentinel-8):
def verify_code(input_code: str, last_counter: int, used_counters: set, look_ahead: int = 100):
    for c in range(last_counter + 1, last_counter + look_ahead + 1):
        if c in used_counters:
            continue
        if hmac.compare_digest(generate_code(c), input_code):
            used_counters.add(c)
            return True, c
    return False, None`;
  }
}

openSpecBtn.addEventListener('click', () => {
  specModal.classList.remove('hidden');
  if (!serviceInfo) loadInfo();
});

closeSpecBtn.addEventListener('click', () => {
  specModal.classList.add('hidden');
});

specModal.addEventListener('click', (e) => {
  if (e.target === specModal) specModal.classList.add('hidden');
});

toggleSecretBtn.addEventListener('click', () => {
  secretVisible = !secretVisible;
  renderSecret();
  renderSnippet();
});

copySecretBtn.addEventListener('click', async () => {
  if (!serviceInfo) return;
  await copyText(serviceInfo.sharedSecret);
  copySecretBtn.textContent = 'Copied!';
  setTimeout(() => {
    copySecretBtn.textContent = 'Copy';
  }, 1500);
});

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentLang = btn.dataset.lang;
    renderSnippet();
  });
});

// ==================== BOOT ====================
const existingUser = getStoredUser();
if (existingUser) {
  showDashboard(existingUser);
} else {
  showLogin();
}
