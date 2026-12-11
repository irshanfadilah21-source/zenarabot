const sharp = require('sharp');
const { needImage } = require('./sticker');
module.exports = [
  {
    name: 'hd', alias: ['remini'],
    async run(ctx) {
      if (!needImage(ctx)) return;
      const buf = await ctx.wa.download(ctx.media.id);
      const m = await sharp(buf).metadata();
      const k = Math.min(2, 2048 / Math.max(m.width, m.height));
      const out = await sharp(buf).resize(Math.round(m.width * k), Math.round(m.height * k), { kernel: 'lanczos3' }).sharpen({ sigma: 1.1, m1: 1, m2: 2 }).modulate({ saturation: 1.05 }).jpeg({ quality: 92 }).toBuffer();
      const id = await ctx.wa.upload(out, 'image/jpeg', 'hd.jpg');
      await ctx.wa.image(ctx.from, { id }, 'Foto diperjelas (penajaman dan pembesaran, bukan AI).', ctx.id);
    }
  }
];
