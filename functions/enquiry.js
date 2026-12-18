import * as db from '../_lib/db.js';
import { json, body } from '../_lib/auth.js';
const clip = (v, n) => String(v ?? '').trim().slice(0, n);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export async function onRequestPost(ctx) {
  const { request, env } = ctx;
  try {
    if (+request.headers.get('content-length') > 20000) return json({ ok: false }, 413);
    const b = await body(request);
    if (b.website) return json({ ok: true }); // honeypot
    const d = { source: ['contact_form', 'chat', 'book_call'].includes(b.source) ? b.source : 'contact_form', name: clip(b.name, 120), email: clip(b.email, 200), phone: clip(b.phone, 40), message: clip(b.message, 4000), plan: clip(b.plan, 80), estimate: clip(b.estimate, 120), requested_time: clip(b.requested_time, 120), country: request.cf?.country || '' };
    if (!d.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return json({ ok: false, error: 'Name and valid email required' }, 422);
    if (b.consent !== true) return json({ ok: false, error: 'Consent required' }, 422);
    if ((await db.recentCount(env, d.email)) >= 5) return json({ ok: false, error: 'Too many requests' }, 429);
    await db.addEnquiry(env, d);
    const jobs = [];
    if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) jobs.push(fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: env.FROM_EMAIL || 'Website <onboarding@resend.dev>', to: [env.NOTIFY_EMAIL], reply_to: d.email, subject: `New ${d.source} enquiry from ${d.name}`, html: Object.entries(d).filter(([, v]) => v).map(([k, v]) => `<p><b>${k}:</b> ${esc(v).replace(/\n/g, '<br>')}</p>`).join('') }) }));
    if (env.WEBHOOK_URL) jobs.push(fetch(env.WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }));
    const all = Promise.allSettled(jobs); if (ctx.waitUntil) ctx.waitUntil(all); else await all;
    return json({ ok: true });
  } catch (e) { console.error(e); return json({ ok: false }, 500); }
}
export const onRequest = () => json({ ok: false, error: 'Method not allowed' }, 405);
