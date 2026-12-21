// GET /api/r/:id — คืนข้อมูลที่แพ็กไว้ (ข้อความล้วน) หรือ 404 ถ้าไม่มี/หมดอายุ
export async function onRequestGet({ params, env }) {
  const id = String(params.id || '');
  if (!/^[A-Za-z0-9]{6,12}$/.test(id)) {
    return new Response('bad id', { status: 400 });
  }
  if (!env.SLIPS) return new Response('kv_not_bound', { status: 500 });

  const value = await env.SLIPS.get(id);
  if (!value) return new Response('not found', { status: 404 });

  return new Response(value, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
