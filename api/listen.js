'use strict';
/*
  Көмекші Көз: дауысты мәтінге айналдыру (Gemini, тегін тариф).
  Телефон қысқа WAV жазбасын (16 кГц, моно) жібереді, сервер мәтінді қайтарады.
  Бұл тәсіл браузердің өз тану жүйесіне тәуелді емес, сондықтан iPhone мен Android-та бірдей жұмыс істейді.
*/
const { makeLimiter, clientIp, readBody } = require('../lib/common');

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_MODELS = 'gemini-3.6-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite';
const MAX_AUDIO_B64 = 1400000; // ~1 МБ: 16 кГц моно WAV үшін ~30 секунд
const PER_ATTEMPT_MS = 15000;
const tooMany = makeLimiter(30);

const PROMPT = 'Transcribe the speech in this audio exactly as it was spoken. It is a short spoken question from a blind person, most likely in Kazakh or Russian (a few words may be in another language). Write Kazakh in Cyrillic script. Output only the transcript: no quotes, no comments, no translation. If there is no intelligible speech, output exactly: NO_SPEECH';

function body(audio, thinkingLevel) {
  const generationConfig = { temperature: 0, maxOutputTokens: 200 };
  if (thinkingLevel) generationConfig.thinkingConfig = { thinkingLevel };
  return {
    contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: audio } }, { text: PROMPT }] }],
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

  const { audio } = readBody(req);
  if (typeof audio !== 'string' || audio.length < 400 || !/^[A-Za-z0-9+/=]+$/.test(audio) || !audio.startsWith('UklGR')) {
    return send(400, { error: 'bad_input' });
  }
  if (audio.length > MAX_AUDIO_B64) return send(413, { error: 'too_large' });
  if (tooMany(clientIp(req))) return send(429, { error: 'rate_limit' });

  const models = (process.env.GEMINI_MODELS || DEFAULT_MODELS).split(',').map((s) => s.trim()).filter(Boolean);
  const thinking = process.env.GEMINI_THINKING === undefined ? 'low' : process.env.GEMINI_THINKING;

  let lastKind = 'upstream';
  for (const model of models) {
    let r = await callModel(model, body(audio, thinking), key);
    if (!r.ok && r.kind === 'bad_request' && thinking) r = await callModel(model, body(audio, ''), key);
    if (r.ok) {
      if (/^NO_SPEECH\b/i.test(r.text) || r.text.length < 2) return send(422, { error: 'no_speech' });
      return send(200, { text: r.text, model });
    }
    if (r.kind === 'auth') return send(500, { error: 'bad_key' });
    lastKind = r.kind;
  }
  if (lastKind === 'quota') return send(429, { error: 'quota' });
  return send(502, { error: lastKind });
}

module.exports = handler;
module.exports._internal = { cleanTranscript, body };
