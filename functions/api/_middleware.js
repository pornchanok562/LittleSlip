// CORS + preflight for every /api/* route.
// ปกติเว็บกับ API อยู่โดเมนเดียวกัน (Cloudflare Pages) จึงไม่จำเป็น
// แต่เปิดไว้เผื่อวางหน้าเว็บที่อื่น (เช่น GitHub Pages) แล้วเรียก API ข้ามโดเมน
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export async function onRequest(context) {
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }
  const res = await context.next();
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(CORS)) out.headers.set(k, v);
  return out;
}
