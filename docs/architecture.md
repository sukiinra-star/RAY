# Arsitektur

## Plugin

Repo adalah array JSON LNReader. Sumber ditambahkan pengguna dan tidak ada repo bawaan. `app/src/pluginEngine.ts` mengunduh manifest dan kode; `pluginWorker.ts` mengeksekusi kode dalam Worker module dengan scope module/fetch terbatas. Storage dan DOM tidak tersedia di Worker. Fetch saat ini masih perlu dipindahkan ke bridge host yang menerapkan allowlist origin, header/cookie/rate-limit/CORS dan kebijakan blocklist; ini merupakan gap keamanan yang harus ditutup sebelum distribusi.

Shim LNReader yang diperlukan meliputi module/default export resolution, `fetch`, HTML parser, filter, novel/status/cover/date utilitas. Contract resmi LNReader dan template plugin adalah sumber otoritatif.

## Rute aplikasi

- `/` Beranda
- `/explore` Explore + pencarian/plugin
- `/ray` Ray
- `/koleksi` Koleksi
- `/profil` Profil
- `/sources` Sumber
- `/novel/:id` Detail
- `/reader/:chapter` Reader

## Rute/API backend opsional

Backend akun dapat menyediakan `POST /api/auth/*`, `/api/sync/*`, `/api/ray`, dan `/api/translate`; API key penyedia hanya server.

## Keamanan konten

Peringatan sumber ditampilkan. Konfirmasi pemasangan, NSFW opt-out, dan WebView verifikasi perlu dilengkapkan pada integrasi produksi. Tidak ada data novel disertakan.
