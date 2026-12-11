// Uji tanpa jaringan: WhatsApp API dan layanan luar ditiru.
const assert = require('assert');
const crypto = require('crypto');
const sharp = require('sharp');
process.env.WA_TOKEN = 't'; process.env.WA_PHONE_ID = '111'; process.env.VERIFY_TOKEN = 'v'; process.env.APP_SECRET = 'sec'; process.env.OWNER_NUMBER = '6281'; process.env.GEMINI_API_KEY = 'g'; process.env.REMOVEBG_KEY = 'r';
const sent = []; const uploads = [];
let testImg;
global.fetch = async (url, opt = {}) => {
  url = String(url);
  const J = (o, ok = true) => ({ ok, status: ok ? 200 : 400, json: async () => o, arrayBuffer: async () => Buffer.from('x') });
  if (url.includes('/messages')) { const b = JSON.parse(opt.body); if (b.status !== 'read') sent.push(b); return J({ messages: [{ id: 'wamid.out' }] }); }
  if (url.endsWith('/media') && opt.method === 'POST') { const f = opt.body.get('file'); uploads.push({ type: f.type, size: f.size, buf: Buffer.from(await f.arrayBuffer()) }); return J({ id: 'MEDIA' + uploads.length }); }
  if (/graph\.facebook\.com\/[^/]+\/IMG1$/.test(url)) return J({ url: 'https://cdn.test/img1' });
  if (url === 'https://cdn.test/img1') return { ok: true, arrayBuffer: async () => testImg };
  if (url.includes('tikwm.com')) return J({ data: { hdplay: 'https://v.test/a.mp4', title: 'judul' } });
  if (url.includes('itunes.apple.com')) return J({ results: [{ trackName: 'Monokrom', artistName: 'Tulus', previewUrl: 'https://a.test/p.m4a', artworkUrl100: 'https://a.test/100x100.jpg', trackViewUrl: 'https://music.apple.com/x' }] });
  if (url.includes('generativelanguage') && url.includes('image')) return J({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: testImg.toString('base64') } }] } }] });
  if (url.includes('generativelanguage')) return J({ candidates: [{ content: { parts: [{ text: 'Black hole adalah ...' }] } }] });
  if (url.includes('remove.bg')) return J({});
  throw new Error('URL tak terduga: ' + url);
};
const { handleWebhook } = require('../lib/router');
const webhook = require('../api/webhook');
const kuisData = require('../data/kuis.json');

let n = 0;
const text = (body, extra = {}) => ({ entry: [{ changes: [{ value: { contacts: [{ wa_id: '6281', profile: { name: 'Ican' } }], messages: [{ from: '6281', id: 'm' + ++n, type: 'text', text: { body }, ...extra }] } }] }] });
const image = (caption, id = 'IMG1') => ({ entry: [{ changes: [{ value: { messages: [{ from: '6281', id: 'm' + ++n, type: 'image', image: { id, mime_type: 'image/png', caption } }] } }] }] });
const last = () => sent[sent.length - 1];
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  testImg = await sharp({ create: { width: 300, height: 200, channels: 3, background: '#c33' } }).png().toBuffer();
  const t = async (name, fn) => { try { await fn(); console.log('ok   ', name); } catch (e) { console.log('GAGAL', name, '-', e.message); process.exitCode = 1; } await wait(1600); };

  await t('.menu -> daftar interaktif + info', async () => { await handleWebhook(text('.menu')); const m = last(); assert.equal(m.interactive.type, 'list'); assert.match(m.interactive.body.text, /Info bot/); assert.equal(m.interactive.action.sections[0].rows.length, 5); });
  await t('pilih baris kategori', async () => { await handleWebhook({ entry: [{ changes: [{ value: { messages: [{ from: '6281', id: 'm' + ++n, type: 'interactive', interactive: { type: 'list_reply', list_reply: { id: 'cat:stiker', title: 'Stiker' } } }] } }] }] }); assert.match(last().text.body, /\.brat/); });
  await t('.ping', async () => { await handleWebhook(text('.ping')); assert.match(last().text.body, /Pong/); });
  await t('perintah tak dikenal', async () => { await handleWebhook(text('.zzz')); assert.match(last().text.body, /tidak ada/); });
  await t('.sticker dari caption foto', async () => { await handleWebhook(image('.sticker')); const u = uploads[uploads.length - 1]; assert.equal(u.type, 'image/webp'); assert(u.size <= 100 * 1024); const m = await sharp(u.buf).metadata(); assert.equal(m.width, 512); assert.equal(last().type, 'sticker'); });
  await t('.sticker tanpa foto -> petunjuk', async () => { const s = require('../lib/store'); await s.del('last:6281'); await handleWebhook(text('.sticker')); assert.match(last().text.body, /Kirim foto/); });
  await t('.sticker dengan reply ke foto', async () => { await handleWebhook(image('')); await handleWebhook(text('.sticker', { context: { id: 'm' + (n - 1) } })); assert.equal(last().type, 'sticker'); });
  await t('.brat teks -> stiker 512x512', async () => { await handleWebhook(text('.brat haiii semuanya apa kabar')); const u = uploads[uploads.length - 1]; const m = await sharp(u.buf).metadata(); assert.equal(m.width, 512); assert.equal(last().type, 'sticker'); require('fs').writeFileSync(__dirname + '/brat_out.webp', u.buf); });
  await t('.bratgif', async () => { await handleWebhook(text('.bratgif hai halo semua')); const u = uploads[uploads.length - 1]; const m = await sharp(u.buf, { animated: true }).metadata(); console.log('      frame animasi:', m.pages || 1, 'ukuran', u.size); require('fs').writeFileSync(__dirname + '/bratgif_out.webp', u.buf); assert.equal(last().type, 'sticker'); });
  await t('.hd', async () => { await handleWebhook(image('.hd')); const m = await sharp(uploads[uploads.length - 1].buf).metadata(); assert.equal(m.width, 600); assert.equal(last().type, 'image'); });
  await t('.removebg -> dokumen png', async () => { await handleWebhook(image('.removebg')); assert.equal(last().type, 'document'); });
  await t('.aiedit', async () => { await handleWebhook(image('.aiedit ubah jadi astronaut')); assert.equal(last().type, 'image'); assert.match(last().image.caption, /astronaut/); });
  await t('.ai', async () => { await handleWebhook(text('.ai apa itu black hole')); assert.match(last().text.body, /Black hole/); });
  await t('.tiktok', async () => { await handleWebhook(text('.tiktok https://vt.tiktok.com/ZSVRHgy8C/')); assert.equal(last().type, 'video'); assert.equal(last().video.link, 'https://v.test/a.mp4'); });
  await t('.tiktok tanpa link', async () => { await handleWebhook(text('.tiktok')); assert.match(last().text.body, /Contoh/); });
  await t('.play -> gambar + audio cuplikan', async () => { await handleWebhook(text('.play monokrom')); assert.equal(last().type, 'audio'); assert.match(sent[sent.length - 2].image.caption, /30 detik/); });
  await t('.kuis -> jawab benar -> koin', async () => {
    await handleWebhook(text('.kuis')); const soal = last().text.body; assert.match(soal, /GAME KUIS/);
    const q = kuisData.find(k => soal.includes(k.q)); await handleWebhook(text(q.a.toUpperCase()));
    assert.match(last().text.body, /jawabanmu benar/); await wait(1600); await handleWebhook(text('.saldo')); assert.match(last().text.body, /\d+/); assert(!/koin kamu: 0/.test(last().text.body));
  });
  await t('.kuis -> nyerah', async () => { await handleWebhook(text('.kuis')); await handleWebhook(text('Nyerah')); assert.match(last().text.body, /menyerah/); });
  await t('pesan biasa tanpa kuis diabaikan', async () => { const c = sent.length; await handleWebhook(text('halo')); assert.equal(sent.length, c); });
  await t('webhook: verifikasi GET', async () => { let code, out; await webhook({ method: 'GET', query: { 'hub.mode': 'subscribe', 'hub.verify_token': 'v', 'hub.challenge': 'abc' } }, { status: c => ({ send: o => { code = c; out = o; } }) }); assert.equal(code, 200); assert.equal(out, 'abc'); });
  await t('webhook: tanda tangan salah ditolak', async () => { const { EventEmitter } = require('events'); const req = new EventEmitter(); req.method = 'POST'; req.headers = { 'x-hub-signature-256': 'sha256=bad' }; let code; const p = webhook(req, { status: c => ({ send: () => { code = c; } }) }); req.emit('data', Buffer.from('{}')); req.emit('end'); await p; assert.equal(code, 401); });
  await t('webhook: tanda tangan benar diterima', async () => { const { EventEmitter } = require('events'); const body = JSON.stringify(text('.ping')); const req = new EventEmitter(); req.method = 'POST'; req.headers = { 'x-hub-signature-256': 'sha256=' + crypto.createHmac('sha256', 'sec').update(body).digest('hex') }; let code; const c0 = sent.length; const p = webhook(req, { status: c => ({ send: () => { code = c; } }) }); req.emit('data', Buffer.from(body)); req.emit('end'); await p; assert.equal(code, 200); assert.equal(sent.length, c0 + 1); });
  console.log(process.exitCode ? '\nAda tes yang gagal.' : '\nSemua tes lulus.');
})();
