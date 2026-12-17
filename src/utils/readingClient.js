import { normalizePersonName, validateReading, validateBurmeseReading } from './reading.js';
import { READING_CLIENT_TIMEOUT_MS } from './readingPolicy.js';
import { DEFAULT_TOMO_MODEL, TOMO_PROMPT_VERSION } from './tomoPrompt.js';

const CLIENT_CACHE_KEY = 'tomo_ai_reading_cache_v1';
const CLIENT_CACHE_MAX = 12;
const CLIENT_CACHE_TTL_MS = 30 * 60 * 1000;
const clientReadingCache = new Map();
let clientCacheHydrated = false;

function readingCacheKey(inputs) {
  if (!inputs || typeof inputs.p1Dob !== 'string' || !inputs.p1Dob || typeof inputs.p2Dob !== 'string' || !inputs.p2Dob) return null;
  if (typeof inputs.p1Name !== 'string' || typeof inputs.p2Name !== 'string') return null;
  return JSON.stringify([
    TOMO_PROMPT_VERSION,
    DEFAULT_TOMO_MODEL,
    normalizePersonName(inputs.p1Name),
    inputs.p1Dob,
    normalizePersonName(inputs.p2Name),
    inputs.p2Dob,
    inputs.relType,
    inputs.mood
  ]);
}

function pruneClientCache(now) {
  for (const [key, entry] of clientReadingCache) {
    if (!entry || typeof entry.expiresAt !== 'number' || entry.expiresAt <= now) clientReadingCache.delete(key);
  }
}

function hydrateClientCache(now) {
  if (clientCacheHydrated) return;
  clientCacheHydrated = true;
  try {
    const raw = globalThis.sessionStorage?.getItem(CLIENT_CACHE_KEY);
    if (!raw) return;
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) return;
    for (const item of entries) {
      if (!Array.isArray(item) || typeof item[0] !== 'string') continue;
      const entry = item[1];
      if (!entry || typeof entry.expiresAt !== 'number' || entry.expiresAt <= now) continue;
      if (!entry.reading || entry.reading.readingInfo?.source !== 'gemini') continue;
      if (clientReadingCache.size >= CLIENT_CACHE_MAX) clientReadingCache.delete(clientReadingCache.keys().next().value);
      clientReadingCache.set(item[0], entry);
    }
  } catch { /* Optional session storage. */ }
}

function persistClientCache() {
  try {
    if (!globalThis.sessionStorage) return;
    if (!clientReadingCache.size) {
      globalThis.sessionStorage.removeItem(CLIENT_CACHE_KEY);
      return;
    }
    globalThis.sessionStorage.setItem(CLIENT_CACHE_KEY, JSON.stringify([...clientReadingCache.entries()]));
  } catch { /* Optional session storage. */ }
}

export function clearTomoClientCache() {
  clientReadingCache.clear();
  clientCacheHydrated = false;
  try { globalThis.sessionStorage?.removeItem(CLIENT_CACHE_KEY); } catch { /* Optional session storage. */ }
}

export function getCachedTomoReading(inputs) {
  const key = readingCacheKey(inputs);
  if (!key) return null;
  const now = Date.now();
  hydrateClientCache(now);
  const hadExpired = clientReadingCache.size > 0;
  pruneClientCache(now);
  const entry = clientReadingCache.get(key);
  if (!entry) {
    if (hadExpired) persistClientCache();
    return null;
  }
  clientReadingCache.delete(key);
  clientReadingCache.set(key, entry);
  persistClientCache();
  return structuredClone({ ...entry.reading, readingInfo: { ...entry.reading.readingInfo, cached: true } });
}

function storeClientReading(key, reading) {
  if (!key || reading?.readingInfo?.source !== 'gemini') return;
  const now = Date.now();
  hydrateClientCache(now);
  pruneClientCache(now);
  if (clientReadingCache.has(key)) clientReadingCache.delete(key);
  else if (clientReadingCache.size >= CLIENT_CACHE_MAX) clientReadingCache.delete(clientReadingCache.keys().next().value);
  clientReadingCache.set(key, { reading: structuredClone(reading), expiresAt: now + CLIENT_CACHE_TTL_MS });
  persistClientCache();
}

let browserSession;
function getBrowserSession() {
  if (browserSession) return browserSession;
  try {
    const saved = globalThis.sessionStorage?.getItem('tomo_reading_session');
    if (/^[a-f0-9]{32}$/.test(saved || '')) browserSession = saved;
  } catch { /* Storage can be disabled. Keep an in-memory session instead. */ }
  // This ID separates browser cooldowns on shared Wi-Fi; it is not authentication.
  browserSession ||= globalThis.crypto?.randomUUID?.().replace(/-/g, '') ||
    Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  try { globalThis.sessionStorage?.setItem('tomo_reading_session', browserSession); } catch { /* Optional storage. */ }
  return browserSession;
}

export async function requestTomoReading(inputs, { signal } = {}) {
  if (signal?.aborted) throw new DOMException('Reading cancelled.', 'AbortError');
  const cached = getCachedTomoReading(inputs);
  if (cached) return cached;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(cancel, READING_CLIENT_TIMEOUT_MS);
  try {
    const response = await fetch('/api/reading', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Tomo-Session': getBrowserSession() },
      body: JSON.stringify(inputs), signal: controller.signal
    });
    // Hosts may return text or HTML when a function crashes or times out.
    // Never show those raw bodies (or a JSON parser exception) to players.
    let data;
    try { data = await response.json(); }
    catch {
      const error = new Error(response.ok
        ? 'The AI server returned an invalid response. Please try again later.'
        : `The AI server is temporarily unavailable (HTTP ${response.status}). Please try again later.`);
      error.code = `TOMO_HTTP_${response.status}`;
      throw error;
    }
    if (!response.ok) {
      const error = new Error(data.error || 'AI reading is temporarily unavailable.');
      error.code = data.code || `TOMO_HTTP_${response.status}`;
      if (typeof data.reference === 'string' && /^[\da-f-]{36}$/i.test(data.reference)) error.reference = data.reference;
      const delay = Number(data.retryAfterSeconds || response.headers?.get?.('Retry-After'));
      if (Number.isFinite(delay) && delay > 0) error.retryAfterSeconds = Math.min(86400, Math.ceil(delay));
      throw error;
    }
    const validated = validateBurmeseReading(validateReading(data, data.chemistry_score),
      { relType: inputs.relType, names: [inputs.p1Name, inputs.p2Name] });
    const result = { ...validated, readingInfo: data.readingInfo };
    storeClientReading(readingCacheKey(inputs), result);
    return result;
  } catch (error) {
    if (error.name === 'AbortError' && !signal?.aborted) throw Object.assign(new Error('The AI reading timed out. Please try again.'), { code: 'AI_TIMEOUT' });
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
