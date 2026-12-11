const path = require('path');
const sharp = require('sharp');
const FONT = path.join(__dirname, '..', 'fonts', 'brat.ttf');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const W = 480;

async function textImg(txt, size) {
  return sharp({ text: { text: `<span foreground="black" font="Liberation Sans Narrow" size="${size * 1024}">${esc(txt)}</span>`, fontfile: FONT, rgba: true, width: W, wrap: 'word', spacing: 0, dpi: 72 } }).png().toBuffer();
}
async function fit(txt) {
  for (let size = 150; size >= 24; size -= 6) {
    const b = await textImg(txt, size);
    const m = await sharp(b).metadata();
    if (m.height <= W) return b;
  }
  return textImg(txt, 24);
}
async function frame(txt) {
  const t = await fit(txt);
  return sharp({ create: { width: 512, height: 512, channels: 3, background: '#ffffff' } })
    .composite([{ input: t, left: 16, top: 16 }]).blur(1.1).png().toBuffer();
}
async function brat(txt) {
  const f = await frame(txt.toLowerCase());
  return sharp(f).webp({ quality: 85 }).toBuffer();
}
async function bratGif(txt) {
  const words = txt.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 12);
  const frames = [];
  for (let i = 1; i <= words.length; i++) frames.push(await frame(words.slice(0, i).join(' ')));
  frames.push(frames[frames.length - 1]);
  const delay = frames.map((_, i) => (i === frames.length - 1 ? 1500 : 650));
  return sharp(frames, { join: { animated: true } }).webp({ quality: 80, loop: 0, delay }).toBuffer();
}
module.exports = [
  {
    name: 'brat',
    async run(ctx) {
      if (!ctx.args) return ctx.reply('Contoh: .brat haiii');
      const id = await ctx.wa.upload(await brat(ctx.args.slice(0, 200)), 'image/webp', 'brat.webp');
      await ctx.wa.sticker(ctx.from, id, ctx.id);
    }
  },
  {
    name: 'bratgif',
    async run(ctx) {
      if (!ctx.args) return ctx.reply('Contoh: .bratgif hai halo');
      let buf, mime = 'image/webp';
      try { buf = await bratGif(ctx.args.slice(0, 120)); if (buf.length > 500 * 1024) throw new Error('besar'); }
      catch (e) { console.error('[bratgif] jatuh ke statis:', e.message); buf = await brat(ctx.args.slice(0, 200)); }
      const id = await ctx.wa.upload(buf, mime, 'brat.webp');
      await ctx.wa.sticker(ctx.from, id, ctx.id);
    }
  }
];
module.exports.brat = brat; module.exports.bratGif = bratGif;
