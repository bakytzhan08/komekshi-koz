'use strict';
/* Жалпы көмекші функциялар: /api/speak және /api/listen үшін */

function makeLimiter(limitPerMinute) {
  const hits = new Map();
  return function tooMany(ip) {
    const now = Date.now();
    const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
    arr.push(now);
    hits.set(ip, arr);
    if (hits.size > 5000) {
      for (const [k, v] of hits) { if (!v.length || now - v[v.length - 1] > 60000) hits.delete(k); }
    }
    return arr.length > limitPerMinute;
  };
}

function clientIp(req) {
  const xf = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']);
  return String(xf || (req.socket && req.socket.remoteAddress) || 'unknown').split(',')[0].trim();
}

function readBody(req) {
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (_) { body = null; } }
  return body || {};
}

// Шикі PCM (16 бит, моно) → WAV (RIFF тақырыбымен)
function wavFromPcm(pcm, sampleRate) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

/* Модель денсаулығы: жауап бермей жатқан модельді біраз уақыт кезектің соңына қоямыз,
   сонда әр сұраныс баяу/құлаған модельді қайта күтіп тұрмайды. Жад серверлік функцияның «жылы» данасында ғана сақталады. */
function makeModelHealth() {
  const bad = new Map();
  const noThink = new Set();
  return {
    noThink,
    order(models) {
      const now = Date.now();
      const good = [];
      const cool = [];
      for (const m of models) ((bad.get(m) || 0) > now ? cool : good).push(m);
      return good.concat(cool);
    },
    isCool(model) { return (bad.get(model) || 0) > Date.now(); },
    fail(model, kind, quotaMs) {
      if (kind === 'quota') bad.set(model, Date.now() + (quotaMs || 120000));
      else if (kind === 'upstream' || kind === 'timeout' || kind === 'notfound' || kind === 'empty') bad.set(model, Date.now() + 45000);
    },
    ok(model) { bad.delete(model); },
    reset() { bad.clear(); noThink.clear(); },
  };
}

// Бір модельге сұраныс: ойлану деңгейін қабылдамаса (400), онсыз қайталайды және есте сақтайды
async function tryModel(model, call, mkBody, thinking, health) {
  const key = `${model}|${thinking}`;
  const use = thinking && !health.noThink.has(key);
  let r = await call(model, mkBody(use ? thinking : ''));
  if (!r.ok && r.kind === 'bad_request' && use) {
    const r2 = await call(model, mkBody(''));
    if (r2.ok) health.noThink.add(key);
    r = r2;
  }
  return r;
}

module.exports = { makeLimiter, clientIp, readBody, wavFromPcm, makeModelHealth, tryModel };
