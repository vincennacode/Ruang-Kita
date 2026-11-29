# Ruang Kita

**Setiap Anak, Setiap Cara, Setiap Kesempatan untuk Belajar.**

Platform belajar digital inklusif: Ruang Belajar, Ruang Materi, Kalibataku, Ruang Ice Breaking, Ruang Bermain, Ruang Komunikasi, Ruang Pendamping, serta Ruang Guru dan Tugas Saya (LMS sederhana).

- Cara paling mudah: buka `ruang-kita-siap-pakai.html` di peramban.
- Panduan langkah demi langkah: [CARA-MENJALANKAN.md](CARA-MENJALANKAN.md)


Setiap Anak, Setiap Cara, Setiap Kesempatan untuk Belajar.

Prototipe Fase 1 ruang belajar digital inklusif untuk siswa SLB. React + TypeScript + Tailwind CSS (Vite).

## Menjalankan

```bash
npm install
npm run dev      # pengembangan
npm run build    # hasil satu file: dist/index.html
```

## Struktur

```
src/
  data/          konten (kategori, materi, kartu AAC, permainan) - mudah diganti API di Fase 3
  context/       SettingsContext (aksesibilitas), ProgressContext (progres demo)
  lib/           speech (Web Speech API), sound (Web Audio), storage, random
  components/    Header, Footer, AccessibilityPanel, PageHeader, Stepper, Feedback, ui
  pages/         Home, Learn, LessonPage, Play, Communicate, Companion
  pages/modules  LettersModule, NumbersModule, CardsModule
  pages/games    MatchGame, CountGame, ColorGame, SequenceGame, PuzzleGame
  pages/materi   MateriHub, MateriCategory, MateriDetail, PracticeQuiz, activities/*
  pages/kalibataku  KalibatakuHome, OperationPage, modes (Belajar/Latihan/Kalkulator), MathVisual, NumberPad
  pages/ice      IceHub, IceShell, Guess/Emotion/Follow/Memory/Story games, ChooseActivity, DrawingPad
  data/materi    model konten Ruang Materi (types.ts) + isi per kategori
  lib/math.ts    mesin hitung Kalibataku: parsing angka Indonesia, hitung desimal, penjelasan langkah
  router.ts      router hash sederhana (#belajar, #materi-suku-kata, #kalibataku-kali, ...)
```

## Ruang Materi: menambah konten
Setiap materi adalah objek `Material` (lihat `src/data/materi/types.ts`): judul, deskripsi, tujuan,
tingkat, metode, ilustrasi, penjelasan, media opsional (gambar, audio + transkrip, video + subtitle WebVTT),
aktivitas (`cards`, `syllables`, `sentences`, `arithmetic`, `sequence`, `sort`, `instructions`, `choices`,
`module`, `link`) dan latihan pilihan ganda. Tambahkan objek baru ke salah satu file kategori, atau lewat
Ruang Pendamping > Kelola materi (tersimpan di perangkat; bisa diekspor sebagai JSON untuk CMS).
Format aktivitas baru: tambahkan tipe di `types.ts` dan renderer di `pages/materi/activities/ActivityRenderer.tsx`.

## Kalibataku
`src/lib/math.ts` menangani angka bulat, negatif, desimal (koma atau titik), validasi, pembagian dengan nol,
dan pembulatan desimal. Penjelasan: penjumlahan/pengurangan dengan benda atau bersusun (simpan/pinjam),
perkalian sebagai penjumlahan berulang (kelompok + balok puluhan), pembagian sebagai berbagi rata dengan sisa.

## Catatan
- Simbol memakai emoji sebagai placeholder; untuk produksi ganti dengan set simbol AAC berlisensi (mis. ARASAAC).
- Tidak ada data pribadi anak. Pengaturan dan progres demo hanya di localStorage perangkat.

## Ruang Guru dan sistem penugasan (LMS)
Dua peran: **siswa** dan **guru** (halaman `#masuk`). Mode demo: tidak ada server, akun, atau kata sandi;
semua data LMS tersimpan di `localStorage` perangkat ini.

```
src/lms/
  types.ts        model data: Student (nama samaran + simbol), ClassRoom, LmsMaterial (blok), Assignment (8 jenis),
                  Submission, ActivityLog, TeacherSettings
  seed.ts         data demo (2 kelas, 7 siswa samaran, materi, tugas, pengumpulan)
  repository.ts   batas penyimpanan (LocalLmsRepository); ganti dengan implementasi HTTP untuk backend
  LmsContext.tsx  state + aksi (sesi, kelas, materi, tugas, simpan progres, kumpulkan, nilai, log aktivitas)
  grading.ts      penilaian otomatis (pilihan ganda, gambar, mencocokkan, Kalibataku) + progres jawaban
  stats.ts        ringkasan per tugas/siswa (tanpa peringkat)
  components/     BlocksView, AnswerReview, FileInput (validasi jenis & ukuran), StatusPill
src/pages/auth     Masuk, RoleGate
src/pages/student  StudentHome (#siswa), MyAssignments (#tugas-saya), AssignmentWork (#tugas-<id>),
                   AssignmentResult (#hasil-<id>), ClassMaterialView (#materi-kelas-<id>), work/Workers (8 jenis)
src/pages/teacher  Dashboard (#guru), Classes, ClassDetail, Materials, MaterialEditor (blok), Assignments,
                   AssignmentBuilder + editors/contentEditors, Submissions, Grading, Progress, StudentProgress,
                   Bank, Settings
```

Untuk versi produksi: autentikasi + otorisasi berbasis peran di server, persetujuan orang tua/wali
(UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi), minimalisasi data, penyimpanan unggahan privat
dengan pemindaian, dan log akses. `RoleGate` di klien bukan batas keamanan.
