# Telespace

Website streaming video dari satu channel Telegram privat/publik. Frontend dan
backend berjalan dari VPS yang sama. Video tidak disimpan permanen; byte dibaca
dari Telegram berdasarkan request `Range`.

## Arsitektur VPS

- Frontend: React, Vite, Tailwind CSS, shadcn/ui
- Backend: Node.js HTTP server
- Telegram: sesi akun MTProto melalui Teleproto
- Metadata lokal: `.data/telegram.json`
- Streaming: `iterDownload` dalam chunk 512 KB, langsung ke browser
- Riwayat: memindai `TELEGRAM_HISTORY_LIMIT` posting terakhir

## Konfigurasi awal

1. Buat Telegram API app di `https://my.telegram.org/apps`.
2. Salin `.env.example` menjadi `.env`.
3. Isi `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, dan `TELEGRAM_CHANNEL_ID`.
4. Akun Telegram yang digunakan harus menjadi anggota channel privat.
5. Jalankan `npm install`, lalu `npm run telegram:login`.
6. Salin string session dari terminal ke `TELEGRAM_SESSION` pada `.env`.
7. Jangan membagikan string session atau melakukan commit file `.env`.

## Menjalankan lokal

```bash
npm run dev
```

## Production di VPS

```bash
npm install
npm run build
npm start
```

Server default hanya bind ke `127.0.0.1:3001`. Pasang Caddy atau Nginx untuk
HTTPS, lalu proxy seluruh request ke port tersebut.

Contoh Caddy:

```caddy
stream.example.com {
    reverse_proxy 127.0.0.1:3001
}
```

Telegram dapat menyimpan video hingga sekitar 2 GB. MTProto tidak memiliki
batas download 20 MB milik Cloud Bot API. Server membaca chunk sesuai header
`Range` dan tidak menulis video penuh ke disk.

## Perintah

```bash
npm run telegram:login
npm run dev
npm run build
npm start
npm run lint
```
