import * as db from './db.js';
import * as R from './render.js';
const HTML = { 'Content-Type': 'text/html; charset=utf-8' };
const AI = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'Claude-Web', 'anthropic-ai', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];
const setup = '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Setup needed</title><body style="font-family:sans-serif;padding:2rem;max-width:40rem"><h1>Site is almost ready</h1><p>The D1 database is not connected yet. In Cloudflare: Workers &amp; Pages → your project → Settings → Bindings → add a D1 database with variable name <b>DB</b>, then redeploy. (See README, Part 3.)</p>';

export async function servePage(type, { request, env, params }) {
  try {
    const c = R.withDefaults(await db.getStored(env));
    let html;
    if (type === 'home') html = R.renderHome(c, request);
    else if (type === 'privacy' || type === 'terms') html = R.renderLegal(c, request, type);
    else if (type === 'blog') html = R.renderBlog(c, request, await db.listPosts(env, false));
    else {
      const p = await db.getPost(env, String(params.slug || ''), false);
      if (!p) return new Response('<!doctype html><meta charset=utf-8><title>Not found</title><body style="font-family:sans-serif;background:#070606;color:#fff;padding:3rem"><h1>Post not found</h1><a style="color:#ff6420" href="/blog">Back to the journal</a>', { status: 404, headers: HTML });
      html = R.renderPost(c, request, p, (await db.listPosts(env, false)).filter((x) => x.slug !== p.slug));
    }
    return new Response(html, { headers: { ...HTML, 'Cache-Control': 'public, max-age=0, s-maxage=30' } });
  } catch (e) { console.error(e); return new Response(setup, { status: 500, headers: HTML }); }
}

export async function serveSeo(f, { request, env }) {
  try {
    const c = R.withDefaults(await db.getStored(env)), b = R.baseUrl(c, request), S = c.settings, g = S.geo || {};
    const H = (type) => ({ 'Content-Type': type, 'Cache-Control': 'public, max-age=0, s-maxage=300' });
    if (f === 'robots') {
      const off = +S.seo.noindex, allow = +g.allowAI;
      let t = `User-agent: *\n${off ? 'Disallow: /' : 'Allow: /\nDisallow: /admin\nDisallow: /api/'}\n`;
      if (!off) t += AI.map((a) => `\nUser-agent: ${a}\n${allow ? 'Allow: /\nDisallow: /admin\nDisallow: /api/' : 'Disallow: /'}`).join('\n') + '\n';
      return new Response(t + `\nSitemap: ${b}/sitemap.xml\n`, { headers: H('text/plain; charset=utf-8') });
    }
    const posts = await db.listPosts(env, false);
    if (f === 'sitemap') {
      const d = (x) => new Date(x).toISOString().slice(0, 10), today = d(Date.now());
      const u = [['/', today, 1], ['/book', today, .7], ['/blog', posts[0] ? d(posts[0].updated_at) : today, .8], ['/privacy', today, .3], ['/terms', today, .3], ...posts.map((p) => ['/blog/' + p.slug, d(p.updated_at), .6])];
      return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.map((x) => `  <url><loc>${b}${x[0]}</loc><lastmod>${x[1]}</lastmod><priority>${x[2]}</priority></url>`).join('\n')}\n</urlset>\n`, { headers: H('application/xml; charset=utf-8') });
    }
    const loc = [g.street, g.city, g.region, g.postal, g.country].filter(Boolean).join(', ');
    const L = [`# ${g.name}`, '', `> ${S.seo.llmsIntro || S.seo.description}`, '', '## Services', ...(c.services || []).map((s) => `- ${s.title}: ${s.desc}`), '',
      '## Plans', ...(c.plans || []).map((p) => `- ${p.name}: ${p.price_once ? R.inr(p.price_once) : 'Custom'} — ${p.tagline}`), '',
      '## FAQ', ...(c.faqs || []).map((q) => `- ${q.q} ${q.a}`), '', '## Articles', ...posts.map((p) => `- [${p.title}](${b}/blog/${p.slug}): ${p.description}`), '',
      '## Contact', `- Email: ${S.brand.email}`, g.phone ? `- Phone: ${g.phone}` : '', loc ? `- Location: ${loc}` : '', (g.areas || []).length ? `- Areas served: ${g.areas.join(', ')}` : '', `- Website: ${b}/`, `- Book a call: ${b}/book`, ''];
    return new Response(L.join('\n'), { headers: H('text/plain; charset=utf-8') });
  } catch (e) { console.error(e); return new Response('error', { status: 500 }); }
}
