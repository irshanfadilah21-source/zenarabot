# Zenara (WhatsApp Cloud API resmi)

Bot WhatsApp yang jalan di Vercel dan memakai API resmi Meta, jadi tidak ada risiko nomor diblokir karena
"bot tidak resmi". Satu nomor bisa dipakai di aplikasi WhatsApp Business dan bot sekaligus (fitur Coexistence).

## Perintah
| Perintah | Fungsi |
|---|---|
| `.menu` | menu dengan info bot, info kamu, dan daftar kategori |
| `.sticker` | kirim/reply foto jadi stiker |
| `.brat teks` / `.bratgif teks` | stiker teks gaya brat (statis / animasi) |
| `.tiktok link` | unduh video TikTok (lewat layanan tikwm.com) |
| `.play judul` | cuplikan lagu 30 detik dari iTunes + tautan lagu lengkap |
| `.ai pertanyaan` | tanya AI (Gemini) |
| `.aiedit prompt` | edit foto dengan AI (kirim/reply foto) |
| `.removebg` | hapus latar foto (remove.bg) |
| `.hd` | perjelas foto buram (penajaman dan pembesaran lokal, bukan AI) |
| `.kuis`, `.saldo` | game tebak-tebakan 60 detik dengan koin |
| `.ping`, `.allmenu` | cek bot dan semua perintah |

Foto bisa dikirim dengan caption perintah, atau di-reply dengan perintah. Bot juga ingat foto terakhir yang kamu kirim selama 10 menit.

## Sengaja tidak dibuat
- `.rvo` (membuka media sekali lihat): melanggar privasi pengirim, dan API resmi tidak mengizinkannya.
- `.confess` (pesan anonim ke nomor orang lain) dan `.iqc` (chat WhatsApp palsu): mudah dipakai untuk melecehkan atau menipu orang.
- `.ytplay` / `.spoplay` lagu penuh: mengunduh lagu berhak cipta dari YouTube/Spotify tidak diperbolehkan. Diganti `.play` (cuplikan resmi).

## Cara pasang
1. **Nomor**: ubah nomor utamamu ke aplikasi WhatsApp Business. Lalu di developers.facebook.com buat aplikasi bertipe Business, tambahkan produk WhatsApp,
   dan sambungkan nomormu lewat Embedded Signup dengan opsi Coexistence. Lihat dokumentasi Meta "Onboarding WhatsApp Business app users".
   (Untuk uji coba cepat, Meta menyediakan nomor tes gratis di menu WhatsApp > API Setup.)
2. **Token**: di Business Settings > System Users buat System User, beri izin `whatsapp_business_messaging` dan `whatsapp_business_management`, lalu buat token permanen. Isi `WA_TOKEN`.
3. **Phone number ID**: dari WhatsApp > API Setup, isi `WA_PHONE_ID`.
4. **Deploy**: upload folder ini ke GitHub, impor di Vercel, lalu isi semua variabel di `.env.example` pada Settings > Environment Variables. Redeploy.
5. **Webhook**: di WhatsApp > Configuration isi Callback URL `https://NAMA-PROYEKMU.vercel.app/api/webhook` dan Verify token (sama dengan `VERIFY_TOKEN`). Klik Verify, lalu subscribe ke field `messages`.
6. Kirim `.menu` dari nomor lain ke nomor bot.

## Catatan penting
- Bot hanya membalas dalam 24 jam setelah pengguna terakhir mengirim pesan (aturan WhatsApp). Ini gratis. Mengirim duluan butuh template yang disetujui Meta.
- Fitur grup (tag semua, antilink) tidak ada di API resmi.
- Tanpa Upstash Redis, koin dan kuis tersimpan di memori dan bisa hilang saat fungsi Vercel restart. Untuk koin yang awet, buat database gratis di upstash.com dan isi dua variabel `UPSTASH_*`.
- `.hd` bukan AI. Kalau mau hasil seperti Remini, perlu layanan berbayar atau model sendiri.
- Isi `APP_SECRET` supaya webhook menolak permintaan palsu.

## Tes
`npm install` lalu `npm test` menjalankan uji dengan WhatsApp API tiruan (tanpa jaringan).
