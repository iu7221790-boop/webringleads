const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const eq = (a, b) => { a = String(a); b = String(b); if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const sha = async (s) => b64u(await crypto.subtle.digest('SHA-256', enc.encode(String(s ?? ''))));
const hmac = async (env, s) => { const k = await crypto.subtle.importKey('raw', enc.encode('wbl|' + env.ADMIN_PASSWORD), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(s))); };

export const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...h } });
export const checkPassword = async (env, p) => !!env.ADMIN_PASSWORD && eq(await sha(p), await sha(env.ADMIN_PASSWORD));
export const makeCookie = async (env) => { const exp = String(Date.now() + 7 * 864e5); return `wbl_admin=${exp}.${await hmac(env, exp)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800`; };
export const clearCookie = () => 'wbl_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0';
export async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = /(?:^|;\s*)wbl_admin=([^;]+)/.exec(request.headers.get('Cookie') || ''); if (!m) return false;
  const [exp, sig] = m[1].split('.'); return !!sig && +exp > Date.now() && eq(sig, await hmac(env, exp));
}
// returns a Response when NOT allowed, otherwise null
export const guard = async (request, env) => ((await isAdmin(request, env)) ? null : json({ ok: false, error: 'Not signed in' }, 401));
export const body = (request) => request.json().catch(() => ({}));
