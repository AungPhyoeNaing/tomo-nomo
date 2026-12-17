import { createHash, randomUUID } from 'node:crypto';
import { calculateSecretMetrics, calculateAlgorithmicScore } from '../src/utils/astrology.js';
import { fetchTomoDestinyReading } from '../src/utils/gemini.js';
import { isValidBirthDate, normalizePersonName } from '../src/utils/reading.js';
import { DEFAULT_TOMO_MODEL, TOMO_PROMPT_VERSION } from '../src/utils/tomoPrompt.js';
import { READING_TIMEOUT_MS, READING_MAX_REQUESTS, READING_MAX_CONCURRENT, READING_REQUESTS_PER_MINUTE } from '../src/utils/readingPolicy.js';

const SERVER_CACHE_MAX = 64;
const SERVER_CACHE_TTL_MS = 60 * 60 * 1000;

// These bounds are per running instance. Google project quotas remain the hard
// upstream limit; serverless instances do not share this memory.
export function createReadingHandler({ env = process.env, read = fetchTomoDestinyReading, now = Date.now } = {}) {
  const visitors = new Map();
  const ipBursts = new Map();
  const cache = new Map();
  const pending = new Map();
  let minute = { start: 0, count: 0 };
  let day = { start: 0, count: 0 };
  let active = 0;
  let providerLimitUntil = 0;
  const positive = (name, fallback) => /^\d+$/.test(env[name] || '') && Number(env[name]) > 0 ? Number(env[name]) : fallback;
  const sendError = (res, status, message, code, retryAfterSeconds = 0, extra = {}) => {
    if (retryAfterSeconds) res.setHeader('Retry-After', String(retryAfterSeconds));
    return res.status(status).json({ error: message, code, ...(retryAfterSeconds ? { retryAfterSeconds } : {}), ...extra });
  };
  const sendResult = (res, result, cached = false) => {
    if (result.reading) {
      const reading = structuredClone(result.reading);
      if (cached && reading.readingInfo) reading.readingInfo.cached = true;
      return res.status(200).json(reading);
    }
    const error = result.error;
    const fail = (status, message, code, retryAfterSeconds = 0, extra = {}) => sendError(res, status, message, code, retryAfterSeconds, { reference: result.reference, ...extra });
    if (error.code === 'GEMINI_QUALITY') {
      return fail(502, 'The AI reading did not meet the language or detail requirements. Please try again.', 'READING_QUALITY', 0, { check: error.message });
    }
    if (error.code === 'GEMINI_HTTP_429') {
      return fail(429, 'Google Gemini has reached its quota or rate limit. Please wait before trying AI again.', 'GEMINI_RATE_LIMIT', error.retryAfterSeconds || 60);
    }
    if (error.reason === 'API_KEY_INVALID' || error.reason === 'API_KEY_EXPIRED' || error.code === 'GEMINI_HTTP_401' || error.code === 'GEMINI_HTTP_403') {
      return fail(503, 'The AI service key needs attention from the site owner.', 'AI_KEY_CONFIGURATION');
    }
    if (error.code === 'GEMINI_HTTP_400' || error.code === 'GEMINI_HTTP_404') {
      return fail(503, 'Google Gemini rejected the AI request configuration. The site owner needs to check it.', 'AI_REQUEST_CONFIGURATION');
    }
    if (/^GEMINI_HTTP_5\d\d$/.test(error.code)) return fail(503, 'Google Gemini is temporarily unavailable. Please try again in a moment.', 'AI_PROVIDER_UNAVAILABLE', error.retryAfterSeconds || 10);
    if (error.code === 'GEMINI_NETWORK') return fail(503, 'Tomo could not connect to Google Gemini. Please try again shortly.', 'AI_NETWORK', 5);
    if (error.code === 'GEMINI_RESPONSE') return fail(503, 'Google Gemini returned an unreadable or empty response. You can try again.', 'AI_PROVIDER_RESPONSE', 5);
    if (error.code === 'GEMINI_TIMEOUT') return fail(503, 'Google Gemini took too long to respond. You can try again.', 'AI_TIMEOUT');
    if (error.code === 'GEMINI_OUTPUT_LIMIT') return fail(503, 'The AI response was cut short. You can try again.', 'AI_OUTPUT_LIMIT');
    if (error.code === 'GEMINI_INCOMPLETE') return fail(503, 'Google Gemini could not complete this reading. You can try again.', 'AI_INCOMPLETE');
    return fail(503, 'Tomo encountered an unexpected reading error. Please try again.', 'AI_UNAVAILABLE');
  };
  return async function readingHandler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const fail = (status, message) => res.status(status).json({ error: message });
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return fail(405, 'Use POST for readings.'); }
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin) {
      try { if (new URL(origin).host !== host) return fail(403, 'Request this reading from Tomo.'); }
      catch { return fail(403, 'Invalid request origin.'); }
    }
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) return fail(415, 'Send JSON reading details.');
    if (!env.GEMINI_API_KEY?.trim()) return sendError(res, 503, 'AI readings are not configured yet.', 'AI_NOT_CONFIGURED');
    let body = req.body;
    try {
      if (typeof body === 'string' || Buffer.isBuffer(body)) {
        if (Buffer.byteLength(body) > 2048) return fail(413, 'Reading details are too large.');
        body = JSON.parse(body.toString());
      }
      if (!body || Array.isArray(body) || Buffer.byteLength(JSON.stringify(body)) > 2048) return fail(400, 'Invalid reading details.');
    } catch { return fail(400, 'Invalid JSON reading details.'); }
    const { p1Dob, p2Dob, relType, mood } = body;
    if (typeof body.p1Name !== 'string' || typeof body.p2Name !== 'string') return fail(400, 'Enter two names.');
    const p1Name = normalizePersonName(body.p1Name), p2Name = normalizePersonName(body.p2Name);
    if (![p1Name, p2Name].every(name => name.length > 0 && name.length <= 80) ||
        !isValidBirthDate(p1Dob) || !isValidBirthDate(p2Dob) ||
        !['Friends', 'Couple'].includes(relType) || !['Sweet', 'Playful', 'Mystic'].includes(mood)) return fail(400, 'Enter valid names, birthdates, mode and tone.');

    const time = now();
    if (time - minute.start >= 60000) minute = { start: time, count: 0 };
    if (time - day.start >= 86400000) day = { start: time, count: 0 };
    for (const [id, until] of visitors) if (until <= time) visitors.delete(id);
    for (const [id, burst] of ipBursts) if (burst.until <= time) ipBursts.delete(id);
    for (const [id, entry] of cache) if (entry.expiresAt <= time) cache.delete(id);
    const thinkingLevel = ['minimal', 'low'].includes(env.TOMO_AI_THINKING_LEVEL) ? env.TOMO_AI_THINKING_LEVEL : undefined;
    const cacheKey = createHash('sha256').update(JSON.stringify([env.GEMINI_API_KEY.trim(), TOMO_PROMPT_VERSION, DEFAULT_TOMO_MODEL, ...(thinkingLevel ? [thinkingLevel] : []), p1Name, p1Dob, p2Name, p2Dob, relType, mood])).digest('hex');
    // Serving a cached result or joining an identical request consumes no
    // additional Gemini call, so do it before any generation rate limits.
    if (cache.has(cacheKey)) {
      const entry = cache.get(cacheKey);
      cache.delete(cacheKey);
      cache.set(cacheKey, entry);
      return sendResult(res, entry.result, true);
    }
    if (pending.has(cacheKey)) return sendResult(res, await pending.get(cacheKey));
    if (providerLimitUntil > time) return sendError(res, 429, 'Google Gemini has reached its quota or rate limit. Please wait before trying AI again.', 'GEMINI_RATE_LIMIT', Math.ceil((providerLimitUntil - time) / 1000));
    // Only trust Vercel's platform-set forwarding header there. On the Node
    // server use the socket address, never an arbitrary client-supplied header.
    const ip = env.VERCEL === '1' ? String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim() : req.socket?.remoteAddress || 'unknown';
    const ipId = createHash('sha256').update(ip).digest('hex');
    const session = req.headers['x-tomo-session'];
    const visitor = typeof session === 'string' && /^[a-f0-9]{32}$/.test(session)
      ? createHash('sha256').update(JSON.stringify([ipId, session])).digest('hex') : ipId;
    if (visitors.has(visitor)) return sendError(res, 429, 'Please pause briefly before requesting another AI reading.', 'APP_COOLDOWN', Math.max(1, Math.ceil((visitors.get(visitor) - time) / 1000)));
    const previousBurst = ipBursts.get(ipId);
    if (previousBurst?.count >= READING_MAX_CONCURRENT) return sendError(res, 429, 'Please pause briefly before requesting another AI reading from this network.', 'APP_COOLDOWN', Math.max(1, Math.ceil((previousBurst.until - time) / 1000)));
    if (visitors.size >= 10000 || active >= positive('TOMO_AI_MAX_CONCURRENT', READING_MAX_CONCURRENT)) return sendError(res, 503, 'Tomo is handling other readings. Please try again shortly.', 'APP_BUSY', 3);
    if (minute.count >= positive('TOMO_AI_REQUESTS_PER_MINUTE', READING_REQUESTS_PER_MINUTE)) return sendError(res, 429, 'Tomo has reached its shared request limit for this minute.', 'APP_MINUTE_LIMIT', Math.max(1, Math.ceil((minute.start + 60000 - time) / 1000)));
    if (day.count >= positive('TOMO_AI_REQUESTS_PER_DAY', 100)) return sendError(res, 429, 'Tomo has reached its daily AI allowance. The built-in story is still available.', 'APP_DAILY_LIMIT', Math.max(1, Math.ceil((day.start + 86400000 - time) / 1000)));
    visitors.set(visitor, time + 3000);
    const burst = previousBurst || { until: time + 3000, count: 0 };
    burst.count++;
    ipBursts.set(ipId, burst);
    minute.count++; day.count++; active++;
    const work = (async () => {
      const reference = randomUUID();
      try {
        const first = calculateSecretMetrics(p1Name, p1Dob), second = calculateSecretMetrics(p2Name, p2Dob);
        const score = calculateAlgorithmicScore(first, second, relType);
        const reading = await read(p1Name, first, p2Name, second, relType, mood, score, env.GEMINI_API_KEY.trim(),
          { model: DEFAULT_TOMO_MODEL, useCache: false, ...(thinkingLevel ? { thinkingLevel } : {}), timeoutMs: READING_TIMEOUT_MS, maxAttempts: 2, maxRequests: READING_MAX_REQUESTS, maxTransientRetries: 1, reserveRetry: () => {
            const retryTime = now();
            if (providerLimitUntil > retryTime) return false;
            if (retryTime - minute.start >= 60000) minute = { start: retryTime, count: 0 };
            if (retryTime - day.start >= 86400000) day = { start: retryTime, count: 0 };
            if (minute.count >= positive('TOMO_AI_REQUESTS_PER_MINUTE', READING_REQUESTS_PER_MINUTE) || day.count >= positive('TOMO_AI_REQUESTS_PER_DAY', 100)) return false;
            minute.count++; day.count++;
            return true;
          } });
        return { reading };
      } catch (error) {
        if (error.code === 'GEMINI_HTTP_429') {
          providerLimitUntil = Math.max(providerLimitUntil, now() + (error.retryAfterSeconds || 60) * 1000);
        }
        const code = /^GEMINI_(HTTP_\d{3}|NETWORK|RESPONSE|TIMEOUT|QUALITY|OUTPUT_LIMIT|INCOMPLETE)$/.test(error.code) ? error.code : 'UNKNOWN';
        const causeCode = error.cause?.cause?.code || error.cause?.code;
        const networkCause = ['ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_SOCKET'].includes(causeCode) ? causeCode : undefined;
        // Fixed codes and a correlation ID only: no credentials, names,
        // birthdates, generated text, raw provider messages or stacks.
        const reason = ['API_KEY_INVALID', 'API_KEY_EXPIRED'].includes(error.reason) ? error.reason : undefined;
        const check = code === 'GEMINI_QUALITY' ? error.message : undefined;
        console.warn(JSON.stringify({ event: 'tomo_reading_failed', reference, code, reason, check, networkCause,
          durationMs: error.durationMs, requestAttempts: error.requestAttempts, transientRetries: error.transientRetries }));
        return { error, reference };
      }
    })();
    pending.set(cacheKey, work);
    try {
      const result = await work;
      if (result.reading) {
        if (cache.has(cacheKey)) cache.delete(cacheKey);
        else if (cache.size >= SERVER_CACHE_MAX) cache.delete(cache.keys().next().value);
        cache.set(cacheKey, { result, expiresAt: now() + SERVER_CACHE_TTL_MS });
      } else {
        // Release only this request's cooldown, not a newer request's entry.
        if (visitors.get(visitor) === time + 3000) visitors.delete(visitor);
        if (ipBursts.get(ipId) === burst) {
          burst.count--;
          if (!burst.count) ipBursts.delete(ipId);
        }
      }
      return sendResult(res, result);
    } finally { pending.delete(cacheKey); active--; }
  };
}
