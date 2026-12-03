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

module.exports = { makeLimiter, clientIp, readBody, wavFromPcm };
