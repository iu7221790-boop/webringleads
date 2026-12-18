import defaults from './defaults.js';
import TPL from './templates.js';
import { homeCss, homeBody, homeJs } from './home.js';
const tpl = (n) => TPL[n];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function merge(a, b) {
  if (b === undefined) return a;
  const o = (x) => x && typeof x === 'object' && !Array.isArray(x);
  if (o(a) && o(b)) { const r = { ...a }; for (const k in b) r[k] = merge(a[k], b[k]); return r; }
  return b;
}
const withDefaults = (stored) => merge(defaults, stored || {});
const baseUrl = (c, req) => {
  try { const u = (c.settings.seo || {}).canonical; if (u) return new URL(u).origin; } catch {}
  return new URL(req.url).origin;
};
const prune = (v) => {
  if (Array.isArray(v)) return v.map(prune).filter((x) => x !== undefined);
  if (v && typeof v === 'object') { const r = {}; for (const k in v) { const p = prune(v[k]); if (p !== undefined) r[k] = p; } return Object.keys(r).length ? r : undefined; }
  return v === '' || v == null ? undefined : v;
};
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(prune(o)).replace(/</g, '\\u003c')}</script>`;
const inr = (n) => '₹' + new Intl.NumberFormat('en-IN').format(n);

function orgSchema(c, b) {
  const S = c.settings, g = S.geo || {}, seo = S.seo || {}, br = S.brand || {};
  const addr = g.street || g.city || g.region || g.postal;
  return {
    '@type': addr ? ['ProfessionalService', 'LocalBusiness'] : ['ProfessionalService', 'Organization'],
    '@id': b + '/#org', name: g.name || 'Studio', url: b + '/', logo: b + '/apple-touch-icon.png', image: seo.ogImage || b + '/og.jpg',
    description: seo.llmsIntro || seo.description, email: br.email, telephone: g.phone,
    address: addr ? { '@type': 'PostalAddress', streetAddress: g.street, addressLocality: g.city, addressRegion: g.region, postalCode: g.postal, addressCountry: g.country } : undefined,
    geo: g.lat && g.lng ? { '@type': 'GeoCoordinates', latitude: +g.lat, longitude: +g.lng } : undefined,
    openingHours: g.hours, areaServed: (g.areas || []).map((n) => ({ '@type': 'Place', name: n })),
    sameAs: Object.values(S.social || {}).filter(Boolean),
  };
}

function seoHead(c, b, o = {}) {
  const S = c.settings, seo = S.seo || {}, g = S.geo || {};
  const title = o.title || seo.title || g.name, desc = o.desc || seo.description || '', url = b + (o.path ?? '/');
  const img = o.image || seo.ogImage || b + '/og.jpg', noidx = +seo.noindex || o.noindex;
  const t = [
    `<title>${esc(title)}</title>`, `<meta name="description" content="${esc(desc)}">`,
    seo.keywords && !o.noKeywords ? `<meta name="keywords" content="${esc(seo.keywords)}">` : '',
    `<meta name="theme-color" content="${esc((S.theme || {}).bg || '#070606')}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<link rel="alternate" hreflang="en-IN" href="${esc(url)}"><link rel="alternate" hreflang="x-default" href="${esc(url)}">`,
    `<link rel="alternate" type="text/plain" href="/llms.txt" title="Machine-readable summary">`,
    `<meta name="robots" content="${noidx ? 'noindex,nofollow' : 'index,follow,max-image-preview:large,max-snippet:-1'}">`,
    g.country ? `<meta name="geo.region" content="${esc(g.country + (g.region ? '-' + g.region : ''))}">` : '',
    g.city || (g.areas || [])[0] ? `<meta name="geo.placename" content="${esc(g.city || g.areas[0])}">` : '',
    g.lat && g.lng ? `<meta name="geo.position" content="${esc(g.lat)};${esc(g.lng)}"><meta name="ICBM" content="${esc(g.lat)}, ${esc(g.lng)}">` : '',
    seo.verification ? `<meta name="google-site-verification" content="${esc(seo.verification)}">` : '',
    `<meta property="og:type" content="${o.type || 'website'}"><meta property="og:site_name" content="${esc(g.name)}"><meta property="og:locale" content="en_IN">`,
    `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}">`,
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}"><meta name="twitter:image:alt" content="${esc(title)}">`,
  ];
  return t.filter(Boolean).join('\n');
}

function homeLd(c, b) {
  const g = [orgSchema(c, b), { '@type': 'WebSite', '@id': b + '/#website', url: b + '/', name: c.settings.geo.name, inLanguage: 'en-IN', publisher: { '@id': b + '/#org' } }];
  if ((c.faqs || []).length) g.push({ '@type': 'FAQPage', mainEntity: c.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  if ((c.offers || []).length) g.push({ '@type': 'OfferCatalog', name: 'Services', itemListElement: c.offers.map((o) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: o.title, description: o.desc }, seller: { '@id': b + '/#org' } })) });
  return ld({ '@context': 'https://schema.org', '@graph': g });
}

const hex2rgb = (h) => /^#[0-9a-f]{6}$/i.test(h || '') ? [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)).join(',') : null;
function themeCss(T = {}) {
  const m = { bg: 'bg', card: 'card', surf: 'surf', line: 'line', txt: 'txt', ink: 'ink', acc: 'acc', acc2: 'acc2', acc3: 'acc3' }, v = [];
  for (const k in m) if (hex2rgb(T[k])) { v.push(`--${m[k]}:${T[k]}`); if (['txt', 'surf', 'line', 'ink', 'acc', 'acc2'].includes(k)) v.push(`--${k}-rgb:${hex2rgb(T[k])}`); }
  return v.length ? `<style>:root{${v.join(';')}}</style>` : '';
}

const gfont = (n) => String(n || '').replace(/[^A-Za-z0-9 ]/g, '').trim();
function renderHome(c, req) {
  const b = baseUrl(c, req), S = c.settings, T = S.theme || {};
  const fams = [...new Set([gfont(T.fontHead || 'Bricolage Grotesque'), gfont(T.fontBody || 'Instrument Sans')].filter(Boolean))];
  const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?${fams.map((f) => 'family=' + f.replace(/ /g, '+') + ':wght@400;500;600;700').join('&')}&display=swap" rel="stylesheet">`;
  const vars = `<style>:root{--bg:#0F1730;--card:#151E3B;--surf:#1B2547;--line:#2A3560;--txt:#F4EFE4;--acc:#F4B31A;--acc-rgb:244,179,26;--fh:'${gfont(T.fontHead || 'Bricolage Grotesque')}';--fb:'${gfont(T.fontBody || 'Instrument Sans')}'}</style>`;
  return `<!DOCTYPE html><html lang="en-IN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
${seoHead(c, b, { path: '/' })}
${fonts}${vars}${themeCss(T)}${homeLd(c, b)}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png">${homeCss}${S.seo.customHead || ''}</head><body>${homeBody(c, /^(localhost|127\.0\.0\.1)$/.test(new URL(req.url).hostname))}${homeJs(c)}</body></html>`;
}

const mdLite = (t, vars) => {
  t = String(t || '').replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return esc(t).split(/\n{1,2}/).map((l) => (l.startsWith('## ') ? `<h2>${l.slice(3)}</h2>` : l.trim() ? `<p>${l}</p>` : '')).join('');
};
const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function shell(c, b, { seo, main, ldx }) {
  return tpl('page.html').replace('{{SEO}}', () => seo).replace('{{LD}}', () => themeCss(c.settings.theme) + ldx + (c.settings.seo.customHead || ''))
    .replace('{{MAIN}}', () => main).replace('{{YEAR}}', new Date().getFullYear()).replace('{{BRAND}}', esc(c.settings.geo.name));
}
function renderLegal(c, req, kind) {
  const b = baseUrl(c, req), L = c.settings.legal || {}, isP = kind === 'privacy', name = isP ? 'Privacy Policy' : 'Terms of Service';
  const main = `<main class="w"><div class="crumb"><a href="/">Home</a> / ${name}</div><h1 style="margin-top:1.5rem">${name}</h1><div class="meta">Last updated: ${esc(L.updated)}</div>${mdLite(L[kind], L)}</main>`;
  return shell(c, b, { seo: seoHead(c, b, { path: '/' + kind, title: `${name} | ${c.settings.geo.name}`, desc: `${name} of ${c.settings.geo.name}.`, noKeywords: 1 }), main, ldx: '' });
}
function renderBlog(c, req, posts) {
  const b = baseUrl(c, req);
  const cards = posts.map((p) => `<a class="card" href="/blog/${esc(p.slug)}"><span class="tag">${esc(p.tag)}</span><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p><div class="meta">${fmtDate(p.published_at)} · ${p.read_min} min read</div></a>`).join('');
  const main = `<main class="w wide" style="max-width:72rem"><div class="hero"><span class="tag">Journal</span><h1 style="margin-top:1rem;max-width:18ch">Guides for building online in India</h1><p style="max-width:40rem">Plain-English advice on pricing, product, payments and SEO.</p></div><div class="grid">${cards}</div></main>`;
  return shell(c, b, { seo: seoHead(c, b, { path: '/blog', title: `Journal | ${c.settings.geo.name}`, desc: 'Plain-English advice on pricing, product, payments and SEO for businesses in India.', noKeywords: 1 }),
    main, ldx: ld({ '@context': 'https://schema.org', '@type': 'Blog', name: c.settings.geo.name + ' Journal', url: b + '/blog', inLanguage: 'en-IN', publisher: { '@id': b + '/#org' } }) });
}
function renderPost(c, req, p, others) {
  const b = baseUrl(c, req), name = c.settings.geo.name, url = '/blog/' + p.slug;
  const more = others.slice(0, 2).map((o) => `<a class="card" href="/blog/${esc(o.slug)}"><span class="tag">${esc(o.tag)}</span><h2>${esc(o.title)}</h2></a>`).join('');
  const main = `<main class="w"><div class="crumb"><a href="/">Home</a> / <a href="/blog">Journal</a></div>
<article><div style="padding-top:1.5rem"><span class="tag">${esc(p.tag)}</span></div><h1 style="margin-top:1rem">${esc(p.title)}</h1><div class="meta">${fmtDate(p.published_at)} · ${p.read_min} min read · By ${esc(name)}</div>
${p.body}</article>
<div class="cta"><h2>Want help with this?</h2><p>Book a free 30-minute intro call.</p><div class="row"><a class="btn g" href="/book.html">Book a call</a><a class="btn" href="/#services">See services</a></div></div>
${more ? `<h2 style="margin-top:0">Keep reading</h2><div class="grid" style="padding-top:1rem">${more}</div>` : ''}</main>`;
  const art = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.published_at, dateModified: new Date(p.updated_at || p.published_at).toISOString().slice(0, 10), inLanguage: 'en-IN', image: (c.settings.seo || {}).ogImage || b + '/og.jpg', mainEntityOfPage: { '@type': 'WebPage', '@id': b + url }, author: { '@id': b + '/#org' }, publisher: { '@id': b + '/#org' } },
    { '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Journal', '/blog'], [p.title, url]].map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: b + x[1] })) }] };
  return shell(c, b, { seo: seoHead(c, b, { path: url, title: `${p.title} | ${name}`, desc: p.description, type: 'article', noKeywords: 1 }), main, ldx: ld(art) });
}

export { withDefaults, baseUrl, renderHome, renderLegal, renderBlog, renderPost, esc, inr };
