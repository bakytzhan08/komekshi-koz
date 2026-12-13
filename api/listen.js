'use strict';
/*
  Көмекші Көз: дауысты мәтінге айналдыру (Gemini, тегін тариф).
  Телефон қысқа WAV жазбасын (16 кГц, моно) жібереді, сервер мәтінді қайтарады.
  Бұл тәсіл браузердің өз тану жүйесіне тәуелді емес, сондықтан iPhone мен Android-та бірдей жұмыс істейді.
*/
const { makeLimiter, clientIp, readBody, makeModelHealth, tryModel } = require('../lib/common');

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';
// Сөйлеуді тану үшін үлкен модель керек емес: жылдам «lite» модельдер бірінші
const DEFAULT_MODELS = 'gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash';
const MAX_AUDIO_B64 = 1400000; // ~1 МБ: 16 кГц моно WAV үшін ~30 секунд
const PER_ATTEMPT_MS = 9000;
const health = makeModelHealth();
const tooMany = makeLimiter(30);

const PROMPT = 'Transcribe the speech in this audio exactly as it was spoken. It is a short spoken question from a blind person, most likely in Kazakh or Russian (a few words may be in another language). Write Kazakh in Cyrillic script. Output only the transcript: no quotes, no comments, no translation. If there is no intelligible speech, output exactly: NO_SPEECH';

// Контекст дәлдікті арттырады: іздеуде бұл әдетте бір заттың аты
const CONTEXT = {
  find: ' The speech is most likely the name of one everyday object (one or two words) that the person wants to find, for example a key, phone, cup, glasses, remote control, wallet.',
  ask: ' It is most likely a question about what the camera sees.',
  item: ' It is most likely a short note about the person\'s own belonging.',
};

function body(audio, thinkingLevel, context) {
  const generationConfig = { temperature: 0, maxOutputTokens: 200 };
  if (thinkingLevel) generationConfig.thinkingConfig = { thinkingLevel };
  return {
    contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: audio } }, { text: PROMPT + (CONTEXT[context] || '') }] }],
    generationConfig,
  };
}

function cleanTranscript(raw) {
  return String(raw).replace(/[*`#"«»]/g, '').replace(/\s+/g, ' ').trim().slice(0, 300);
}

async function callModel(model, b, key) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), PER_ATTEMPT_MS);
  try {
    const resp = await fetch(`${API_ROOT}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(b),
      signal: ctrl.signal,
    });
    let data = null;
    try { data = await resp.json(); } catch (_) { /* JSON емес */ }
    if (!resp.ok) {
      const msg = (data && data.error && data.error.message) || '';
      let kind = 'upstream';
      if (resp.status === 429) kind = 'quota';
      else if (resp.status === 401 || resp.status === 403) kind = 'auth';
      else if (resp.status === 400 && /api key/i.test(msg)) kind = 'auth';
      else if (resp.status === 400) kind = 'bad_request';
      return { ok: false, kind };
    }
    const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content
      && data.candidates[0].content.parts) || [];
    const text = parts.filter((p) => p && p.text && !p.thought).map((p) => p.text).join(' ').trim();
    if (!text) return { ok: false, kind: 'empty' };
    return { ok: true, text: cleanTranscript(text) };
  } catch (e) {
    return { ok: false, kind: e && e.name === 'AbortError' ? 'timeout' : 'upstream' };
  } finally {
    clearTimeout(timer);
  }
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const send = (code, obj) => res.status(code).json(obj);
  if (req.method !== 'POST') return send(405, { error: 'method' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return send(500, { error: 'no_key' });

  const { audio, context } = readBody(req);
  const t0 = Date.now();
  if (typeof audio !== 'string' || audio.length < 400 || !/^[A-Za-z0-9+/=]+$/.test(audio) || !audio.startsWith('UklGR')) {
    return send(400, { error: 'bad_input' });
  }
  if (audio.length > MAX_AUDIO_B64) return send(413, { error: 'too_large' });
  if (tooMany(clientIp(req))) return send(429, { error: 'rate_limit' });

  const models = (process.env.GEMINI_STT_MODELS || DEFAULT_MODELS).split(',').map((s) => s.trim()).filter(Boolean);
  // Сөйлеуді тануға ойлану керек емес: «minimal» (қабылдамаса, онсыз қайталайды)
  const thinking = process.env.GEMINI_STT_THINKING === undefined ? 'minimal' : process.env.GEMINI_STT_THINKING;
  const ctx = typeof context === 'string' ? context : '';

  let lastKind = 'upstream';
  for (const model of health.order(models)) {
    const r = await tryModel(model, (m, b) => callModel(m, b, key), (th) => body(audio, th, ctx), thinking, health);
    if (r.ok) {
      health.ok(model);
      if (/^NO_SPEECH\b/i.test(r.text) || r.text.length < 2) return send(422, { error: 'no_speech' });
      return send(200, { text: r.text, model, ms: Date.now() - t0 });
    }
    if (r.kind === 'auth') return send(500, { error: 'bad_key' });
    health.fail(model, r.kind);
    lastKind = r.kind;
  }
  if (lastKind === 'quota') return send(429, { error: 'quota' });
  return send(502, { error: lastKind });
}

module.exports = handler;
module.exports._internal = { cleanTranscript, body, health };
