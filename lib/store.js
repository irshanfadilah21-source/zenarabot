// Penyimpanan kecil: Upstash Redis (REST) kalau ada, kalau tidak pakai memori (hilang saat fungsi restart).
const mem = new Map();
const url = () => process.env.UPSTASH_REDIS_REST_URL;
const tok = () => process.env.UPSTASH_REDIS_REST_TOKEN;
async function cmd(args) {
  const r = await fetch(url(), { method: 'POST', headers: { Authorization: 'Bearer ' + tok() }, body: JSON.stringify(args) });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}
const remote = () => !!(url() && tok());
async function get(key) {
  if (remote()) { const v = await cmd(['GET', key]); return v == null ? null : JSON.parse(v); }
  const e = mem.get(key); if (!e) return null;
  if (e.exp && e.exp < Date.now()) { mem.delete(key); return null; }
  return e.v;
}
async function set(key, val, ttlSec) {
  if (remote()) { await cmd(ttlSec ? ['SET', key, JSON.stringify(val), 'EX', String(ttlSec)] : ['SET', key, JSON.stringify(val)]); return; }
  mem.set(key, { v: val, exp: ttlSec ? Date.now() + ttlSec * 1000 : 0 });
}
async function del(key) { if (remote()) await cmd(['DEL', key]); else mem.delete(key); }
async function incr(key, by = 1) {
  if (remote()) return cmd(['INCRBY', key, String(by)]);
  const n = ((await get(key)) || 0) + by; await set(key, n); return n;
}
module.exports = { get, set, del, incr };
