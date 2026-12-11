'use strict';

const crypto = require('node:crypto');

/**
 * Hardcoded shared secret key.
 * Copy this exact value into the offline verification system.
 */
const SHARED_SECRET = 'S8-9fK2#mP7!vX4@qL8$wR3^nT6&zB5*cD1';

/**
 * Allowed character set for 8-character codes:
 * - Uppercase letters (A-Z): 26
 * - Lowercase letters (a-z): 26
 * - Digits (0-9): 10
 * - Common special characters (!@#$%^&*): 8
 * Total: 70 characters
 */
const ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

const CODE_LENGTH = 8;

/**
 * Deterministically derives an 8-character HMAC-SHA256 code from a positive integer counter.
 * Both the generator and the offline verifier compute this exact function using SHARED_SECRET.
 *
 * @param {number|bigint} counter - Strictly positive integer (1, 2, 3, ...).
 * @param {string} [secret=SHARED_SECRET] - Shared HMAC secret key.
 * @returns {string} 8-character code drawn strictly from ALPHABET.
 */
function generateCodeForCounter(counter, secret = SHARED_SECRET) {
  const bigCounter = BigInt(counter);
  if (bigCounter < 1n) {
    throw new RangeError('Counter must be a positive integer (>= 1).');
  }

  // Encode counter as 8-byte big-endian unsigned integer (RFC 4226 style)
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(bigCounter, 0);

  // 32-byte HMAC-SHA256 digest
  const digest = crypto
    .createHmac('sha256', secret)
    .update(counterBuf)
    .digest();

  // Map each 4-byte chunk (uint32 BE) to a character in ALPHABET (8 * 4 = 32 bytes)
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    const chunk = digest.readUInt32BE(i * 4);
    code += ALPHABET[chunk % ALPHABET.length];
  }

  return code;
}

/**
 * Reference offline verification function for the separate receiving system.
 * Does NOT require any network call to Sentinel-8.
 *
 * @param {string} candidateCode - The 8-character code entered on the other system.
 * @param {object} options
 * @param {number} [options.lastCounter=0] - Highest counter previously verified.
 * @param {Set<number>} [options.usedCounters=new Set()] - Set of already-consumed counters.
 * @param {number} [options.lookAheadWindow=100] - How many future counters to scan.
 * @param {string} [options.secret=SHARED_SECRET] - Shared HMAC secret key.
 * @returns {{ valid: boolean, matchedCounter: number | null }}
 */
function verifyCodeOffline(
  candidateCode,
  {
    lastCounter = 0,
    usedCounters = new Set(),
    lookAheadWindow = 100,
    secret = SHARED_SECRET,
  } = {}
) {
  if (typeof candidateCode !== 'string' || candidateCode.length !== CODE_LENGTH) {
    return { valid: false, matchedCounter: null };
  }

  const start = Math.max(1, lastCounter + 1);
  const end = start + lookAheadWindow - 1;
  const candidateBuf = Buffer.from(candidateCode, 'utf8');

  for (let c = start; c <= end; c++) {
    if (usedCounters.has(c)) continue;
    const expected = generateCodeForCounter(c, secret);
    const expectedBuf = Buffer.from(expected, 'utf8');
    if (
      candidateBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(candidateBuf, expectedBuf)
    ) {
      return { valid: true, matchedCounter: c };
    }
  }

  return { valid: false, matchedCounter: null };
}

module.exports = {
  SHARED_SECRET,
  ALPHABET,
  CODE_LENGTH,
  generateCodeForCounter,
  verifyCodeOffline,
};
