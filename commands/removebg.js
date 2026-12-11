const { needImage } = require('./sticker');
module.exports = [
  {
    name: 'removebg', alias: ['rbg'],
    async run(ctx) {
      if (!process.env.REMOVEBG_KEY) throw new Error('REMOVEBG_KEY belum diisi');
      if (!needImage(ctx)) return;
      const buf = await ctx.wa.download(ctx.media.id);
      const fd = new FormData();
      fd.append('size', 'auto');
      fd.append('image_file', new Blob([buf], { type: ctx.media.mime || 'image/jpeg' }), 'in.jpg');
      const r = await fetch('https://api.remove.bg/v1.0/removebg', { method: 'POST', headers: { 'X-Api-Key': process.env.REMOVEBG_KEY }, body: fd });
      if (!r.ok) throw new Error('remove.bg: ' + r.status);
      const id = await ctx.wa.upload(Buffer.from(await r.arrayBuffer()), 'image/png', 'removebg.png');
      await ctx.wa.document(ctx.from, id, 'removebg.png', 'Latar belakang berhasil dihapus!', ctx.id);
    }
  }
];
