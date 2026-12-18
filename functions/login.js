import * as A from '../../_lib/auth.js';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function onRequest({ request, env }) {
  const u = new URL(request.url);
  if (u.searchParams.get('logout')) return A.json({ ok: true }, 200, { 'Set-Cookie': A.clearCookie() });
  if (request.method === 'GET') return A.json({ ok: await A.isAdmin(request, env), configured: !!env.ADMIN_PASSWORD });
  if (request.method !== 'POST') return A.json({ ok: false }, 405);
  const b = await A.body(request);
  if (await A.checkPassword(env, b.password)) return A.json({ ok: true }, 200, { 'Set-Cookie': await A.makeCookie(env) });
  await sleep(800); return A.json({ ok: false, error: 'Wrong password' }, 401);
}
