const sharp = require('sharp');
async function toSticker(buf) {
  for (const q of [80, 60, 45, 30]) {
    const out = await sharp(buf).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: q }).toBuffer();
    if (out.length <= 100 * 1024) return out; // batas stiker statis WhatsApp
  }
  throw new Error('Gambar terlalu rumit untuk dijadikan stiker');
}
function needImage(ctx) {
  if (!ctx.media || !['image', 'sticker'].includes(ctx.media.type)) { ctx.reply('Kirim foto dengan caption .' + ctx.cmd + ' atau reply foto dengan .' + ctx.cmd); return false; }
  return true;
}
module.exports = [
  {
    name: 'sticker', alias: ['s', 'stiker'],
    async run(ctx) {
      if (!needImage(ctx)) return;
      const buf = await ctx.wa.download(ctx.media.id);
      const id = await ctx.wa.upload(await toSticker(buf), 'image/webp', 'sticker.webp');
      await ctx.wa.sticker(ctx.from, id, ctx.id);
    }
  }
];
module.exports.toSticker = toSticker;
module.exports.needImage = needImage;
