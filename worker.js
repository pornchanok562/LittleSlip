// LittleSlip — Cloudflare Worker (static assets + ระบบย่อลิงก์)
//   POST /api/save   body = ข้อมูลที่แพ็กแล้ว (base64url)  -> {"id":"aB3dE9x"}
//   GET  /api/r/:id  -> ข้อมูลที่แพ็กไว้ (text/plain) หรือ 404
// ที่เหลือทั้งหมด (index.html ฯลฯ) ให้ static assets ตอบ
const TTL_SECONDS = 60 * 60 * 24 * 90; // เก็บ 90 วัน แล้วลบอัตโนมัติ
const MAX_CHARS = 300 * 1024;          // กันข้อมูลใหญ่ผิดปกติ
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function randomId(len = 7) {
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  let id = '';
  for (const b of buf) id += ALPHABET[b % ALPHABET.length];
  return id;
}

function reply(body, status = 200, extra = {}) {
  return new Response(body, { status, headers: { ...CORS, ...extra } });
}
const json = (obj, status = 200) =>
  reply(JSON.stringify(obj), status, { 'Content-Type': 'application/json' });

async function handleSave(request, env) {
  const body = (await request.text()).trim();
  if (!body || body.length > MAX_CHARS || !/^[A-Za-z0-9_-]+$/.test(body)) {
    return json({ error: 'invalid_payload' }, 400);
  }
  for (let i = 0; i < 5; i++) {
    const id = randomId();
    if (await env.SLIPS.get(id)) continue; // รหัสชน สุ่มใหม่
    await env.SLIPS.put(id, body, { expirationTtl: TTL_SECONDS });
    return json({ id });
  }
  return json({ error: 'id_collision' }, 500);
}

async function handleGet(id, env) {
  if (!/^[A-Za-z0-9]{6,12}$/.test(id)) return reply('bad id', 400);
  const value = await env.SLIPS.get(id);
  if (!value) return reply('not found', 404);
  return reply(value, 200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'public, max-age=3600'
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') return reply(null, 204);
      if (!env.SLIPS) return json({ error: 'kv_not_bound' }, 500);

      if (url.pathname === '/api/save' && request.method === 'POST') {
        return handleSave(request, env);
      }
      const m = url.pathname.match(/^\/api\/r\/([^/]+)$/);
      if (m && request.method === 'GET') return handleGet(m[1], env);
      return json({ error: 'not_found' }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
