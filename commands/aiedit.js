const { gemini } = require('./ai');
const { needImage } = require('./sticker');
module.exports = [
  {
    name: 'aiedit',
    async run(ctx) {
      if (!ctx.args) return ctx.reply('Kirim/reply foto lalu tulis: .aiedit ubah kucing ini menjadi astronaut');
      if (!needImage(ctx)) return;
      await ctx.reply('Sedang mengedit foto, tunggu sebentar...');
      const buf = await ctx.wa.download(ctx.media.id);
      const d = await gemini(process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image', {
        contents: [{ role: 'user', parts: [{ text: ctx.args }, { inline_data: { mime_type: ctx.media.mime || 'image/jpeg', data: buf.toString('base64') } }] }]
      });
      const parts = (((d.candidates || [])[0] || {}).content || {}).parts || [];
      const img = parts.find(p => (p.inlineData || p.inline_data));
      if (!img) throw new Error('AI tidak menghasilkan gambar (coba prompt lain)');
      const x = img.inlineData || img.inline_data;
      const mime = x.mimeType || x.mime_type || 'image/png';
      const id = await ctx.wa.upload(Buffer.from(x.data, 'base64'), mime, 'aiedit.' + (mime.split('/')[1] || 'png'));
      await ctx.wa.image(ctx.from, { id }, 'Hasil: ' + ctx.args.slice(0, 300), ctx.id);
    }
  }
];
