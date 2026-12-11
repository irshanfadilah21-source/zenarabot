const wa = require('./wa');
const store = require('./store');

const commands = {};
for (const f of ['menu', 'sticker', 'brat', 'tiktok', 'play', 'ai', 'aiedit', 'removebg', 'hd', 'kuis', 'info']) {
  for (const c of require('../commands/' + f)) { commands[c.name] = c; (c.alias || []).forEach(a => (commands[a] = c)); }
}
const CATS = require('../commands/menu').CATS;

const PREFIX = /^[.!#/]\s*([a-zA-Z0-9]+)\s*([\s\S]*)$/;
const busy = new Map(); // anti-spam sederhana per pengguna

function mediaOf(msg) {
  const t = msg.type;
  if (msg[t] && msg[t].id && ['image', 'video', 'sticker', 'audio', 'document'].includes(t)) return { id: msg[t].id, mime: msg[t].mime_type || '', type: t };
  return null;
}

async function handle(msg, contact) {
  const from = msg.from;
  const name = (contact && contact.profile && contact.profile.name) || 'Kawan';
  const owner = String(process.env.OWNER_NUMBER || '').replace(/\D/g, '');
  const media = mediaOf(msg);
  if (media) {
    await store.set('m:' + msg.id, media, 86400);
    await store.set('last:' + from, media, 600);
  }
  let body = '';
  if (msg.type === 'text') body = msg.text.body;
  else if (media && msg[msg.type].caption) body = msg[msg.type].caption;
  else if (msg.type === 'interactive') {
    const r = msg.interactive.list_reply || msg.interactive.button_reply;
    if (r) body = '.' + r.id.replace(':', ' ');
  }
  body = (body || '').trim();
  if (!body) return;

  // Media target: lampiran di pesan ini, atau pesan yang di-reply, atau gambar terakhir (10 menit)
  let target = media;
  if (!target && msg.context && msg.context.id) target = await store.get('m:' + msg.context.id);
  if (!target) target = await store.get('last:' + from);

  const ctx = { from, name, id: msg.id, wa, store, media: target, hasOwnMedia: !!media, isOwner: owner && from === owner, reply: t => wa.text(from, t, msg.id) };

  const m = body.match(PREFIX);
  if (!m) {
    // bukan perintah: mungkin jawaban kuis
    const kuis = commands.kuis;
    if (kuis && kuis.answer) return kuis.answer(ctx, body);
    return;
  }
  const cmd = commands[m[1].toLowerCase()];
  if (!cmd) return ctx.reply(`Perintah .${m[1]} tidak ada. Ketik .menu untuk melihat daftar.`);
  if (cmd.owner && !ctx.isOwner) return ctx.reply('Perintah ini khusus owner.');
  const now = Date.now();
  if (busy.get(from) && now - busy.get(from) < 1500) return;
  busy.set(from, now);
  ctx.args = m[2].trim();
  ctx.cmd = m[1].toLowerCase();
  try { await cmd.run(ctx); }
  catch (e) { console.error('[cmd]', cmd.name, e); await ctx.reply('Gagal menjalankan .' + cmd.name + ': ' + String(e.message || e).slice(0, 200)); }
}

async function handleWebhook(payload) {
  const tasks = [];
  for (const entry of payload.entry || []) for (const ch of entry.changes || []) {
    const v = ch.value || {};
    const contacts = Object.fromEntries((v.contacts || []).map(c => [c.wa_id, c]));
    for (const msg of v.messages || []) {
      if (await store.get('seen:' + msg.id)) continue; // WhatsApp kadang mengirim ulang
      await store.set('seen:' + msg.id, 1, 3600);
      wa.markRead(msg.id);
      tasks.push(handle(msg, contacts[msg.from]).catch(e => console.error('[handle]', e)));
    }
  }
  await Promise.all(tasks);
}
module.exports = { handleWebhook, handle, commands, CATS };
