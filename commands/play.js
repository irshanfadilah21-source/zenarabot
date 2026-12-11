module.exports = [
  {
    name: 'play', alias: ['musik'],
    async run(ctx) {
      if (!ctx.args) return ctx.reply('Contoh: .play monokrom');
      const d = await fetch('https://itunes.apple.com/search?' + new URLSearchParams({ term: ctx.args, media: 'music', entity: 'song', limit: '1', country: 'ID' })).then(r => r.json());
      const t = d.results && d.results[0];
      if (!t || !t.previewUrl) return ctx.reply('Lagu tidak ditemukan.');
      await ctx.wa.image(ctx.from, { link: (t.artworkUrl100 || '').replace('100x100', 600 + 'x' + 600) }, `*${t.trackName}*\n${t.artistName}\n\nIni cuplikan 30 detik. Lagu lengkap: ${t.trackViewUrl}`, ctx.id);
      await ctx.wa.audio(ctx.from, { link: t.previewUrl });
    }
  }
];
