const store = require('../lib/store');
const BANK = require('../data/kuis.json');
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const hint = a => a.replace(/[aiueo]/gi, '_');
const TIME = 60;

async function pay(from, n) { return store.incr('coin:' + from, n); }

module.exports = [
  {
    name: 'kuis', alias: ['quiz'],
    async run(ctx) {
      const cur = await store.get('quiz:' + ctx.from);
      if (cur && Date.now() < cur.until) return ctx.reply(`Masih ada soal aktif: ${cur.q}\nBalas dengan jawabanmu atau ketik Nyerah.`);
      const s = BANK[Math.floor(Math.random() * BANK.length)];
      await store.set('quiz:' + ctx.from, { q: s.q, a: s.a, until: Date.now() + TIME * 1000 }, TIME + 120);
      await ctx.reply(`*GAME KUIS*\n\nSoal: ${s.q}\nPetunjuk: ${hint(s.a)}\nWaktu: ${TIME} detik\n\nBalas pesan ini dengan jawabanmu, atau ketik *Nyerah* untuk menyerah.`);
    },
    // dipanggil router untuk pesan biasa (bukan perintah)
    async answer(ctx, text) {
      const cur = await store.get('quiz:' + ctx.from);
      if (!cur) return;
      if (Date.now() > cur.until) { await store.del('quiz:' + ctx.from); return ctx.reply(`Waktu habis. Jawabannya: ${cur.a}\nMain lagi? Kirim .kuis`); }
      if (norm(text) === 'nyerah') { await store.del('quiz:' + ctx.from); return ctx.reply(`Kamu menyerah. Jawabannya: ${cur.a}\nMain lagi? Kirim .kuis`); }
      if (norm(text) === norm(cur.a)) {
        await store.del('quiz:' + ctx.from);
        const reward = 50 + Math.floor(Math.random() * 101);
        const bal = await pay(ctx.from, reward);
        return ctx.reply(`Selamat, jawabanmu benar!\n\nJawaban: ${cur.a}\nHadiah: +${reward} koin\nSaldo: ${bal} koin\n\nMau main lagi? Kirim .kuis`);
      }
      return ctx.reply('Belum tepat, coba lagi. Ketik Nyerah untuk menyerah.');
    }
  },
  { name: 'saldo', alias: ['koin'], async run(ctx) { await ctx.reply(`Saldo koin kamu: ${(await store.get('coin:' + ctx.from)) || 0}`); } }
];
