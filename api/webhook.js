const crypto = require('crypto');
const { handleWebhook } = require('../lib/router');

module.exports.config = { api: { bodyParser: false } };

function raw(req) {
  return new Promise((ok, no) => { const a = []; req.on('data', c => a.push(c)); req.on('end', () => ok(Buffer.concat(a))); req.on('error', no); });
}
module.exports = async (req, res) => {
  if (req.method === 'GET') {
    const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
    if (q['hub.mode'] === 'subscribe' && q['hub.verify_token'] === process.env.VERIFY_TOKEN) return res.status(200).send(q['hub.challenge']);
    return res.status(403).send('Forbidden');
  }
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
  const body = await raw(req);
  if (process.env.APP_SECRET) {
    const sig = String(req.headers['x-hub-signature-256'] || '');
    const want = 'sha256=' + crypto.createHmac('sha256', process.env.APP_SECRET).update(body).digest('hex');
    if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return res.status(401).send('Bad signature');
  }
  let payload; try { payload = JSON.parse(body.toString('utf8')); } catch (e) { return res.status(400).send('Bad JSON'); }
  try { await handleWebhook(payload); } catch (e) { console.error(e); }
  res.status(200).send('OK'); // dibalas setelah selesai agar fungsi tidak dihentikan Vercel
};
module.exports.config = { api: { bodyParser: false } };
