// Cloudflare D1 (SQLite). Tables are created automatically on first use.
import seed from './seed.js';
let ready = false;
const iso = (s) => (s ? String(s).replace(' ', 'T') + (String(s).includes('Z') ? '' : 'Z') : s);

export async function ensure(env) {
  if (ready) return;
  if (!env.DB) throw new Error('D1 binding "DB" is missing');
  const p = (s) => env.DB.prepare(s);
  await env.DB.batch([
    p("CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT DEFAULT (datetime('now')))"),
    p("CREATE TABLE IF NOT EXISTS enquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT DEFAULT (datetime('now')), source TEXT, name TEXT, email TEXT, phone TEXT, message TEXT, plan TEXT, estimate TEXT, requested_time TEXT, country TEXT, status TEXT DEFAULT 'new')"),
    p("CREATE TABLE IF NOT EXISTS posts (slug TEXT PRIMARY KEY, title TEXT NOT NULL, tag TEXT DEFAULT '', description TEXT DEFAULT '', body TEXT DEFAULT '', read_min INTEGER DEFAULT 4, published INTEGER DEFAULT 1, published_at TEXT DEFAULT (date('now')), updated_at TEXT DEFAULT (datetime('now')))"),
  ]);
  const c = await p('SELECT count(*) AS n FROM posts').first();
  if (!c.n) await env.DB.batch(seed.map((x) => p('INSERT OR IGNORE INTO posts (slug,title,tag,description,body,read_min,published_at) VALUES (?,?,?,?,?,?,?)').bind(x.slug, x.title, x.tag, x.description, x.body, x.read_min, x.published_at)));
  ready = true;
}
const run = async (env, sql, ...a) => { await ensure(env); return env.DB.prepare(sql).bind(...a); };
const postRow = (r) => r && { ...r, published: !!r.published, updated_at: iso(r.updated_at) };

export const getStored = async (env) => { const r = await (await run(env, "SELECT value FROM kv WHERE key='content'")).first(); return r ? JSON.parse(r.value) : null; };
export const saveStored = async (env, v) => (await run(env, "INSERT INTO kv (key,value,updated_at) VALUES ('content',?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=datetime('now')", JSON.stringify(v))).run();
export const listPosts = async (env, all) => (await (await run(env, `SELECT slug,title,tag,description,read_min,published,published_at,updated_at FROM posts ${all ? '' : 'WHERE published=1'} ORDER BY published_at DESC, updated_at DESC`)).all()).results.map(postRow);
export const getPost = async (env, slug, all) => postRow(await (await run(env, `SELECT * FROM posts WHERE slug=? ${all ? '' : 'AND published=1'}`, slug)).first());
export const savePost = async (env, p) => (await run(env, `INSERT INTO posts (slug,title,tag,description,body,read_min,published,published_at,updated_at) VALUES (?,?,?,?,?,?,?,?,datetime('now'))
  ON CONFLICT(slug) DO UPDATE SET title=excluded.title, tag=excluded.tag, description=excluded.description, body=excluded.body, read_min=excluded.read_min, published=excluded.published, published_at=excluded.published_at, updated_at=datetime('now')`, p.slug, p.title, p.tag, p.description, p.body, p.read_min, p.published ? 1 : 0, p.published_at)).run();
export const deletePost = async (env, slug) => (await run(env, 'DELETE FROM posts WHERE slug=?', slug)).run();
export const recentCount = async (env, email) => (await (await run(env, "SELECT count(*) AS n FROM enquiries WHERE email=? AND created_at > datetime('now','-10 minutes')", email)).first()).n;
export const addEnquiry = async (env, d) => (await run(env, 'INSERT INTO enquiries (source,name,email,phone,message,plan,estimate,requested_time,country) VALUES (?,?,?,?,?,?,?,?,?)', d.source, d.name, d.email, d.phone, d.message, d.plan, d.estimate, d.requested_time, d.country)).run();
export const listEnquiries = async (env, n) => (await (await run(env, 'SELECT * FROM enquiries ORDER BY id DESC LIMIT ?', n)).all()).results.map((r) => ({ ...r, created_at: iso(r.created_at) }));
export const setStatus = async (env, id, st) => (await run(env, 'UPDATE enquiries SET status=? WHERE id=?', st, id)).run();
export const deleteEnquiry = async (env, id) => (await run(env, 'DELETE FROM enquiries WHERE id=?', id)).run();
