// POST /api/save  — body: ข้อมูลใบเสร็จที่แพ็กแล้ว (base64url, ส่วนหลัง "#s=")
// ตอบ {"id":"aB3dE9x"}  แล้วเปิดดูได้ที่  https://โดเมน/#r=aB3dE9x
const TTL_SECONDS = 60 * 60 * 24 * 90; // เก็บ 90 วัน แล้วลบอัตโนมัติ
const MAX_CHARS = 300 * 1024;          // กันคนยัดไฟล์ใหญ่ (รูปที่ย่อแล้วเล็กกว่านี้มาก)
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function randomId(len = 7) {
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  let id = '';
  for (const b of buf) id += ALPHABET[b % ALPHABET.length];
  return id;
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });

export async function onRequestPost({ request, env }) {
  if (!env.SLIPS) return json({ error: 'kv_not_bound' }, 500);

  const body = (await request.text()).trim();
  if (!body || body.length > MAX_CHARS || !/^[A-Za-z0-9_-]+$/.test(body)) {
    return json({ error: 'invalid_payload' }, 400);
  }

  for (let i = 0; i < 5; i++) {
    const id = randomId();
    if (await env.SLIPS.get(id)) continue; // ชนรหัสเดิม สุ่มใหม่
    await env.SLIPS.put(id, body, { expirationTtl: TTL_SECONDS });
    return json({ id });
  }
  return json({ error: 'id_collision' }, 500);
}
