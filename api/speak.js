'use strict';
/*
  Көмекші Көз: адам дауысындай дыбыстау (Gemini TTS, тегін тариф).
  Мәтінді қабылдайды, WAV дыбысын (base64) қайтарады.
  Егер бұл қызмет істемесе, қосымша телефонның өз дауысына ауысады.

  Ортаның айнымалылары (міндетті емес):
    TTS_MODELS  үтірмен бөлінген модельдер тізімі
    TTS_VOICE   дауыс аты (әдепкі Sulafat: жылы дауыс)
*/
const { makeLimiter, clientIp, readBody, wavFromPcm, makeModelHealth } = require('../lib/common');

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_MODELS = 'gemini-3.8-flash-tts,gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts';
const DEFAULT_VOICE = 'Sulafat';
const LANGS = ['kk', 'ru'];
const MAX_TEXT = 900;
const PER_ATTEMPT_MS = 12000;
const TOTAL_MS = 24000;
const STYLE = 'calm, warm and natural, like a kind friend speaking at an unhurried pace';
const tooMany = makeLimiter(40);
const health = makeModelHealth();
const QUOTA_COOL_MS = 60000; // тегін тарифте минуттық шек: 1 минуттан кейін қайта сынаймыз

// Жаңа форматты (voice + speech_metadata) 3.8 модельдері, ескісін (prebuiltVoiceConfig) қалғандары қолданады
function bodyNew(text, voice) {
  return {
    contents: [{ role: 'user', parts: [{ text, speech_metadata: { style: STYLE } }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { voice } },
    },
  };
}
function bodyLegacy(text, voice) {
  return {
    contents: [{ role: 'user', parts: [{ text: `Say in a ${STYLE} voice: ${text}` }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
    },
  };
}

function sampleRateOf(mime) {
  const m = /rate=(\d{4,6})/i.exec(String(mime || ''));
  return m ? Number(m[1]) : 24000;
}

async function callTts(model, body, key, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const resp = await fetch(`${API_ROOT}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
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
      else if (resp.status === 404) kind = 'notfound';
      else if (resp.status === 400) kind = 'bad_request';
      return { ok: false, kind };
    }
    const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content
      && data.candidates[0].content.parts) || [];
    const part = parts.find((p) => p && p.inlineData && p.inlineData.data);
    if (!part) return { ok: false, kind: 'empty' };
    let buf = Buffer.from(part.inlineData.data, 'base64');
    if (buf.length < 200) return { ok: false, kind: 'empty' };
    if (buf.slice(0, 4).toString('latin1') !== 'RIFF') buf = wavFromPcm(buf, sampleRateOf(part.inlineData.mimeType));
    return { ok: true, wav: buf };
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

  const { text, lang } = readBody(req);
  const t = typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
  if (!t || t.length > MAX_TEXT || !LANGS.includes(lang)) return send(400, { error: 'bad_input' });
  if (tooMany(clientIp(req))) return send(429, { error: 'rate_limit' });

  const voice = /^[A-Za-z]{3,20}$/.test(process.env.TTS_VOICE || '') ? process.env.TTS_VOICE : DEFAULT_VOICE;
  const models = (process.env.TTS_MODELS || DEFAULT_MODELS).split(',').map((s) => s.trim()).filter(Boolean);
  const started = Date.now();
  let lastKind = 'upstream';

  // Квотасы таусылған модельді 1 минут өткізіп жібереміз: бос сұраныс жібермейміз, жауап жылдам қайтады
  const live = models.filter((m) => !health.isCool(m));
  if (!live.length) return send(502, { error: 'quota' });
  for (const model of live) {
    const variants = model.startsWith('gemini-3.8') ? [bodyNew, bodyLegacy] : [bodyLegacy, bodyNew];
    for (const make of variants) {
      const left = TOTAL_MS - (Date.now() - started);
      if (left < 2500) return send(502, { error: lastKind });
      const r = await callTts(model, make(t, voice), key, Math.min(PER_ATTEMPT_MS, left));
      if (r.ok) { health.ok(model); return send(200, { audio: r.wav.toString('base64'), model }); }
      if (r.kind === 'auth') return send(500, { error: 'bad_key' });
      lastKind = r.kind;
      health.fail(model, r.kind, QUOTA_COOL_MS);
      if (r.kind !== 'bad_request') break; // басқа формат тек 400 болғанда ғана сыналады
    }
  }
  return send(502, { error: lastKind });
}

module.exports = handler;
module.exports._internal = { bodyNew, bodyLegacy, sampleRateOf, health };
