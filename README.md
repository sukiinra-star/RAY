# RAYvel

RAYvel adalah pembaca novel berbasis plugin. Repository ini tidak menyediakan, meng-host, atau menyertakan konten novel/plugin LNReader bawaan.

## Jalur implementasi

**Dipilih: jalur B — basis TypeScript universal (Vite/React PWA + Capacitor Android).** Repository awal kosong dan tidak berisi fork LNReader, sehingga membawa basis LNReader dengan atribusi lisensi memerlukan sumber upstream yang terverifikasi. Jalur B memungkinkan satu basis aplikasi/web yang dapat dibangun sekarang. Desktop native/Tauri bersifat opsional dan belum memiliki konfigurasi runtime di scaffold ini.

## Struktur

```text
app/                  aplikasi PWA/Capacitor
  src/App.tsx         layar utama
  src/pluginEngine.ts loader repo/adaptor worker
  src/pluginWorker.ts sandbox plugin minimal
  src/db.ts           Dexie fallback web + desain SQLite/Capacitor
web/                  situs GitHub Pages/PWA download
.github/workflows/    android.yml dan pages.yml
docs/
  architecture.md
  database.sql
  plugin-compatibility.md
  release.md
```

## Status implementasi

Scaffold mencakup alur layar, repo JSON, Worker plugin dengan scope module/fetch terbatas, penyimpanan lokal, reader UI, dan web rilisan dinamis. Mesin ini belum merupakan implementasi LNReader lengkap: format plugin LNReader resmi menggunakan beberapa API/transpiler dan shim khusus yang perlu dipetakan terhadap source resmi. Oleh karena itu kompatibilitas sakura.id, meionovel, dan WTRLAB belum dapat dinyatakan lolos hanya dari repo ini. Tambahkan plugin aktual ke lingkungan pengujian yang berizin, gunakan contract test LNReader, dan isi matriks di `docs/plugin-compatibility.md`.

## Menjalankan

```sh
npm ci
npm run dev
npm run build
npm test
npx cap add android
npx cap sync android
```

Untuk Android, jalankan dari `app/`: `npx cap open android` atau build di Android Studio/Gradle.
