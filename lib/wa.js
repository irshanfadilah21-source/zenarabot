// Pembungkus WhatsApp Cloud API (resmi).
const ver = () => process.env.WA_API_VERSION || 'v23.0';
const base = () => `https://graph.facebook.com/${ver()}`;
const auth = () => ({ Authorization: 'Bearer ' + process.env.WA_TOKEN });

async function call(path, body) {
  const r = await fetch(`${base()}/${path}`, { method: 'POST', headers: { ...auth(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('WhatsApp API: ' + ((d.error && d.error.message) || r.status));
  return d;
}
const send = (to, payload, replyTo) =>
  call(`${process.env.WA_PHONE_ID}/messages`, { messaging_product: 'whatsapp', recipient_type: 'individual', to, ...(replyTo ? { context: { message_id: replyTo } } : {}), ...payload });

const text = (to, body, replyTo) => send(to, { type: 'text', text: { body: String(body).slice(0, 4000), preview_url: false } }, replyTo);
const image = (to, src, caption, replyTo) => send(to, { type: 'image', image: { ...(src.id ? { id: src.id } : { link: src.link }), ...(caption ? { caption } : {}) } }, replyTo);
const video = (to, link, caption, replyTo) => send(to, { type: 'video', video: { link, ...(caption ? { caption } : {}) } }, replyTo);
const audio = (to, src, replyTo) => send(to, { type: 'audio', audio: src.id ? { id: src.id } : { link: src.link } }, replyTo);
const sticker = (to, id, replyTo) => send(to, { type: 'sticker', sticker: { id } }, replyTo);
const document = (to, id, filename, caption, replyTo) => send(to, { type: 'document', document: { id, filename, ...(caption ? { caption } : {}) } }, replyTo);
const list = (to, { header, body, footer, button, sections }) => send(to, { type: 'interactive', interactive: { type: 'list', ...(header ? { header: { type: 'text', text: header } } : {}), body: { text: body }, ...(footer ? { footer: { text: footer } } : {}), action: { button, sections } } });
const buttons = (to, body, btns) => send(to, { type: 'interactive', interactive: { type: 'button', body: { text: body }, action: { buttons: btns.map(([id, title]) => ({ type: 'reply', reply: { id, title } })) } } });
const markRead = id => call(`${process.env.WA_PHONE_ID}/messages`, { messaging_product: 'whatsapp', status: 'read', message_id: id }).catch(() => {});

async function upload(buf, mime, filename = 'file') {
  const fd = new FormData();
  fd.append('messaging_product', 'whatsapp');
  fd.append('type', mime);
  fd.append('file', new Blob([buf], { type: mime }), filename);
  const r = await fetch(`${base()}/${process.env.WA_PHONE_ID}/media`, { method: 'POST', headers: auth(), body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.id) throw new Error('Upload media gagal: ' + ((d.error && d.error.message) || r.status));
  return d.id;
}
async function download(mediaId) {
  const m = await fetch(`${base()}/${mediaId}`, { headers: auth() }).then(r => r.json());
  if (!m.url) throw new Error('Media tidak ditemukan');
  const r = await fetch(m.url, { headers: auth() });
  if (!r.ok) throw new Error('Unduh media gagal');
  return Buffer.from(await r.arrayBuffer());
}
module.exports = { send, text, image, video, audio, sticker, document, list, buttons, markRead, upload, download };
