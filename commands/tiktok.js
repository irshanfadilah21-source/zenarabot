module.exports = [
  {
    name: 'tiktok', alias: ['tt'],
    async run(ctx) {
      const url = (ctx.args.match(/https?:\/\/\S+/) || [])[0];
      if (!url || !/tiktok\.com/i.test(url)) return ctx.reply('Contoh: .tiktok https://vt.tiktok.com/xxxx');
      await ctx.reply('Mengambil video...');
      const r = await fetch('https://www.tikwm.com/api/?hd=1&url=' + encodeURIComponent(url));
      const d = await r.json().catch(() => ({}));
      const v = d && d.data && (d.data.hdplay || d.data.play);
      if (!v) throw new Error('Video tidak ditemukan atau layanan sedang bermasalah');
      const link = v.startsWith('http') ? v : 'https://www.tikwm.com' + v;
      await ctx.wa.video(ctx.from, link, (d.data.title || '').slice(0, 900), ctx.id);
    }
  }
];
