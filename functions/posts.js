import * as A from '../../_lib/auth.js';
import * as db from '../../_lib/db.js';
const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
export async function onRequest({ request, env }) {
  const g = await A.guard(request, env); if (g) return g;
  const u = new URL(request.url), slug = u.searchParams.get('slug');
  if (request.method === 'GET') return slug ? A.json({ ok: true, post: await db.getPost(env, slug, true) }) : A.json({ ok: true, posts: await db.listPosts(env, true) });
  if (request.method === 'PUT') {
    const p = (await A.body(request)).post || {}, s = slugify(p.slug || p.title);
    if (!s || !p.title) return A.json({ ok: false, error: 'Title is required' }, 422);
    const d = /^\d{4}-\d\d-\d\d$/.test(p.published_at || '') ? p.published_at : new Date().toISOString().slice(0, 10);
    await db.savePost(env, { slug: s, title: String(p.title).slice(0, 200), tag: String(p.tag || '').slice(0, 40), description: String(p.description || '').slice(0, 300), body: String(p.body || ''), read_min: Math.max(1, +p.read_min || 4), published: p.published !== false, published_at: d });
    return A.json({ ok: true, slug: s });
  }
  if (request.method === 'DELETE') { await db.deletePost(env, String(slug || '')); return A.json({ ok: true }); }
  return A.json({ ok: false }, 405);
}
