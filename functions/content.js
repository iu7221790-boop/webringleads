import * as A from '../../_lib/auth.js';
import * as db from '../../_lib/db.js';
import { withDefaults } from '../../_lib/render.js';
export async function onRequest({ request, env }) {
  const g = await A.guard(request, env); if (g) return g;
  if (request.method === 'GET') return A.json({ ok: true, content: withDefaults(await db.getStored(env)) });
  if (request.method === 'PUT') {
    const c = (await A.body(request)).content;
    if (!c || typeof c !== 'object' || Array.isArray(c) || !c.settings || !c.settings.seo || !c.settings.geo) return A.json({ ok: false, error: 'Invalid content' }, 422);
    if (JSON.stringify(c).length > 900000) return A.json({ ok: false, error: 'Too large' }, 413);
    await db.saveStored(env, c); return A.json({ ok: true });
  }
  if (request.method === 'DELETE') { await db.saveStored(env, {}); return A.json({ ok: true }); } // reset to defaults
  return A.json({ ok: false }, 405);
}
