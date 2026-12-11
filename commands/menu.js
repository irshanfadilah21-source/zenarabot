const CATS = {
  stiker: { title: 'Stiker', desc: 'Buat stiker dari foto atau teks', cmds: [['.sticker', 'foto jadi stiker (kirim/reply foto)'], ['.brat teks', 'stiker teks gaya brat'], ['.bratgif teks', 'stiker brat animasi']] },
  unduh: { title: 'Unduh dan musik', desc: 'TikTok dan cuplikan lagu', cmds: [['.tiktok link', 'unduh video TikTok'], ['.play judul', 'cuplikan lagu 30 detik dari iTunes']] },
  ai: { title: 'AI dan foto', desc: 'Tanya AI, edit foto', cmds: [['.ai pertanyaan', 'tanya AI'], ['.aiedit prompt', 'edit foto dengan AI (kirim/reply foto)'], ['.removebg', 'hapus latar foto'], ['.hd', 'perjelas foto buram']] },
  game: { title: 'Game', desc: 'Kuis dan koin', cmds: [['.kuis', 'tebak-tebakan 60 detik'], ['.saldo', 'lihat koin kamu']] },
  info: { title: 'Info', desc: 'Tentang bot', cmds: [['.ping', 'cek bot aktif'], ['.allmenu', 'semua perintah']] }
};
const bot = () => process.env.BOT_NAME || 'Zenara';
const store = require('../lib/store');

async function profile(ctx) {
  const coins = (await store.get('coin:' + ctx.from)) || 0;
  return { coins, level: Math.floor(coins / 500) + 1, status: ctx.isOwner ? 'Owner' : 'Pengguna' };
}
function catText(key) {
  const c = CATS[key]; if (!c) return null;
  return `*${c.title}*\n` + c.cmds.map(([a, b]) => `- ${a}: ${b}`).join('\n');
}
module.exports = [
  {
    name: 'menu', alias: ['start', 'help'],
    async run(ctx) {
      const p = await profile(ctx);
      const body = `Hai ${ctx.name}!\nSelamat datang di ${bot()}.\n\n*Info bot*\nNama: ${bot()}\nVersi: 1.0.0\nPengembang: ${process.env.OWNER_NAME || 'Owner'}\n\n*Info kamu*\nNama: ${ctx.name}\nStatus: ${p.status}\nLevel: ${p.level}\nKoin: ${p.coins}`;
      await ctx.wa.list(ctx.from, {
        header: bot(), body, footer: 'Pilih kategori di bawah', button: 'Pilih kategori',
        sections: [{ title: 'Kategori', rows: Object.entries(CATS).map(([id, c]) => ({ id: 'cat:' + id, title: c.title.slice(0, 24), description: c.desc.slice(0, 72) })) }]
      });
    }
  },
  { name: 'cat', async run(ctx) { await ctx.reply(catText(ctx.args) || 'Kategori tidak ada.'); } },
  { name: 'allmenu', async run(ctx) { await ctx.reply(Object.keys(CATS).map(catText).join('\n\n')); } }
];
module.exports.CATS = CATS;
