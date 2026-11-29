# Cara memakai kode Ruang Kita

## A. Cara paling mudah (tanpa instalasi)
Buka file **`ruang-kita-siap-pakai.html`** dengan klik dua kali. Website langsung berjalan di peramban
(Chrome, Edge, Firefox, Safari). Semua fitur bekerja; huruf memerlukan internet, selebihnya bisa offline.

Untuk dipasang online, unggah file ini (boleh diganti namanya menjadi `index.html`) ke hosting statis
gratis seperti Netlify Drop, GitHub Pages, Vercel, atau Cloudflare Pages.

## B. Mengubah kode (untuk pengembang)
1. Pasang **Node.js** versi 18 atau lebih baru dari https://nodejs.org
2. Buka terminal di folder ini, lalu jalankan:
   ```
   npm install
   npm run dev
   ```
   Buka alamat yang muncul (biasanya http://localhost:5173). Perubahan kode langsung terlihat.
3. Untuk membuat versi siap pakai:
   ```
   npm run build
   ```
   Hasilnya satu file: `dist/index.html`.

## Struktur singkat
- `src/pages/` halaman (Beranda, Ruang Belajar, Materi, Bermain, Ice Breaking, Kalibataku, Komunikasi,
  Pendamping, halaman siswa, Ruang Guru)
- `src/data/` isi materi, kartu komunikasi, permainan (mudah diubah tanpa menyentuh tampilan)
- `src/lms/` sistem kelas, tugas, pengumpulan, penilaian
- `src/lib/math.ts` mesin hitung Kalibataku
- `src/index.css` warna dan tema

Penjelasan teknis lengkap ada di `README.md`.

## Catatan penting
Ini prototipe. Data (progres, tugas, jawaban) tersimpan di peramban perangkat masing-masing, belum di
server. Sebelum dipakai dengan data anak sungguhan, perlu backend dengan akun yang aman dan persetujuan
orang tua/wali.
