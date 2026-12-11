const key = () => process.env.GEMINI_API_KEY;
async function gemini(model, body) {
  if (!key()) throw new Error('GEMINI_API_KEY belum diisi');
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key() }, body: JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error((d.error && d.error.message) || 'Gemini error ' + r.status);
  return d;
}
module.exports = [
  {
    name: 'ai', alias: ['tanya'],
    async run(ctx) {
      if (!ctx.args) return ctx.reply('Contoh: .ai jelaskan apa itu black hole');
      const d = await gemini(process.env.GEMINI_MODEL || 'gemini-2.5-flash', { systemInstruction: { parts: [{ text: 'Jawab singkat dan jelas dalam bahasa pengguna (default Indonesia). Maksimal 1500 karakter.' }] }, contents: [{ role: 'user', parts: [{ text: ctx.args }] }] });
      const t = (((d.candidates || [])[0] || {}).content || {}).parts;
      await ctx.reply((t && t.map(p => p.text || '').join('')) || 'AI tidak memberi jawaban.');
    }
  }
];
module.exports.gemini = gemini;
