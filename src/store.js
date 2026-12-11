'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { generateCodeForCounter } = require('./hmac8');

const DEFAULT_DATA_FILE =
  process.env.DATA_FILE ||
  (process.env.VERCEL
    ? path.join(os.tmpdir(), 'sentinel-8-state.json')
    : path.join(__dirname, '..', 'data', 'state.json'));

class CodeStore {
  constructor(filePath = DEFAULT_DATA_FILE) {
    this.filePath = filePath;
    this.lastCounter = 0;
    this.history = [];
    this.usedCodes = new Set();
    this._queue = Promise.resolve();
    this._loaded = false;
  }

  async init() {
    if (this._loaded) return;
    await fsp.mkdir(path.dirname(this.filePath), { recursive: true });

    if (fs.existsSync(this.filePath)) {
      const raw = await fsp.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      this.lastCounter = Number(parsed.lastCounter) || 0;
      this.history = Array.isArray(parsed.history) ? parsed.history : [];
      this.usedCodes = new Set(this.history.map((item) => item.code));
    } else {
      await this._persist();
    }

    this._loaded = true;
  }

  async _persist() {
    const dir = path.dirname(this.filePath);
    await fsp.mkdir(dir, { recursive: true });
    const tmpFile = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    const payload = JSON.stringify(
      {
        lastCounter: this.lastCounter,
        history: this.history,
      },
      null,
      2
    );
    await fsp.writeFile(tmpFile, payload, 'utf8');
    await fsp.rename(tmpFile, this.filePath);
  }

  /**
   * Atomically generates, records, and persists a brand-new 1-time 8-char HMAC code.
   * Guarantees the same code can never be issued twice.
   *
   * @param {string} [label=''] - Optional operator label/note.
   * @returns {Promise<{ counter: number, code: string, label: string, createdAt: string }>}
   */
  issueNextCode(label = '') {
    const run = async () => {
      await this.init();

      let counter = this.lastCounter;
      let code = '';

      // Advance counter until a strictly unused code is produced
      do {
        counter += 1;
        code = generateCodeForCounter(counter);
      } while (this.usedCodes.has(code));

      const entry = {
        counter,
        code,
        label: String(label || '').trim().slice(0, 80),
        createdAt: new Date().toISOString(),
      };

      this.lastCounter = counter;
      this.usedCodes.add(code);
      this.history.unshift(entry);

      await this._persist();
      return entry;
    };

    const next = this._queue.then(run, run);
    this._queue = next.catch(() => {});
    return next;
  }

  async getHistory(limit = 100) {
    await this.init();
    return {
      totalIssued: this.history.length,
      lastCounter: this.lastCounter,
      codes: this.history.slice(0, limit),
    };
  }

  /**
   * Clears all generated codes and resets the counter back to 0.
   *
   * @returns {Promise<{ totalIssued: number, lastCounter: number, codes: Array }>}
   */
  reset() {
    const run = async () => {
      await this.init();
      this.lastCounter = 0;
      this.history = [];
      this.usedCodes = new Set();
      await this._persist();
      return {
        totalIssued: 0,
        lastCounter: 0,
        codes: [],
      };
    };

    const next = this._queue.then(run, run);
    this._queue = next.catch(() => {});
    return next;
  }
}

module.exports = { CodeStore, DEFAULT_DATA_FILE };
