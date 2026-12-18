import * as A from '../../_lib/auth.js';
import * as db from '../../_lib/db.js';
const cols = ['id', 'created_at', 'source', 'name', 'email', 'phone', 'message', 'plan', 'estimate', 'requested_time', 'country', 'status'];
export async function onRequest({ request, env }) {
  const g = await A.guard(request, env); if (g) return g;
  const u = new URL(request.url), id = +u.searchParams.get('id');
  if (request.method === 'GET') {
    const rows = await db.listEnquiries(env, Math.min(+u.searchParams.get('limit') || 300, 2000));
    if (u.searchParams.get('format') === 'csv') {
      const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
      return new Response([cols.join(','), ...rows.map((r) => cols.map((c) => q(r[c])).join(','))].join('\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="enquiries.csv"', 'Cache-Control': 'no-store' } });
    }
    return A.json({ ok: true, rows });
  }
  if (!id) return A.json({ ok: false }, 400);
  if (request.method === 'PATCH') { const st = String((await A.body(request)).status || ''); if (!['new', 'contacted', 'won', 'lost'].includes(st)) return A.json({ ok: false }, 422); await db.setStatus(env, id, st); return A.json({ ok: true }); }
  if (request.method === 'DELETE') { await db.deleteEnquiry(env, id); return A.json({ ok: true }); }
  return A.json({ ok: false }, 405);
}
