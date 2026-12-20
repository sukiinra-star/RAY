# Build, keystore, secret, dan rilis

## Keystore

```sh
keytool -genkeypair -v -keystore rayvel.keystore -alias rayvel \
  -keyalg RSA -keysize 4096 -validity 10000
base64 -w0 rayvel.keystore
```

Isi GitHub repository secrets:

- `RAYVEL_KEYSTORE_BASE64`: output base64
- `RAYVEL_KEYSTORE_PASSWORD`
- `RAYVEL_KEY_ALIAS`
- `RAYVEL_KEY_PASSWORD`

`app/android/app/build.gradle` harus dikonfigurasi signingConfigs/signingConfig sebelum workflow release menghasilkan APK bertanda tangan. Tanpa secrets, workflow mencoba APK debug.

## Rilis

```sh
git tag v1.0.0
git push origin v1.0.0
```

Workflow menamai APK `RAYvel-v1.0.0.apk`, membuat `.sha256`, mengunggah artifacts, dan membuat Release untuk tag. Pastikan `OWNER/REPO` di `web/src/App.tsx` menunjuk repository Releases dan ubah konfigurasi aplikasi untuk domain/API produksi.
