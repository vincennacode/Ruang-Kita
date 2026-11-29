import type { LmsDb, AssignmentSettings } from './types';
import { daysFromNow, dateOnly } from './util';

const DEFAULT_SETTINGS: AssignmentSettings = { allowResume: true, allowRetry: true, showResult: true, readAloud: true };

/** Demo data. Pseudonyms only; no real children. */
export function seedDb(): LmsDb {
  const T = 'guru-demo';
  return {
    version: 1,
    teacher: { id: T, displayName: 'Bu Guru Demo' },
    teacherSettings: {
      displayName: 'Bu Guru Demo',
      showGrades: false,
      defaultSettings: DEFAULT_SETTINGS,
      feedbackTemplates: [
        'Kamu sudah berusaha dengan sabar. Terima kasih!',
        'Bagian ini sudah tepat. Ayo kita latih lagi bagian yang belum.',
        'Coba lihat lagi gambarnya pelan-pelan, lalu kerjakan sekali lagi bersama pendamping.',
        'Kamu menyampaikan perasaanmu dengan jelas. Bagus sekali.',
      ],
    },
    students: [
      { id: 's-bintang', pseudonym: 'Bintang', avatar: '🌟', accessCode: 'BTG24K', classIds: ['k-pelangi'] },
      { id: 's-awan', pseudonym: 'Awan', avatar: '☁️', accessCode: 'AWN7QP', classIds: ['k-pelangi'] },
      { id: 's-embun', pseudonym: 'Embun', avatar: '💧', accessCode: 'EMB3RT', classIds: ['k-pelangi'] },
      { id: 's-pelita', pseudonym: 'Pelita', avatar: '🕯️', accessCode: 'PLT9MX', classIds: ['k-pelangi'] },
      { id: 's-mentari', pseudonym: 'Mentari', avatar: '☀️', accessCode: 'MNT5HW', classIds: ['k-mentari'] },
      { id: 's-samudra', pseudonym: 'Samudra', avatar: '🌊', accessCode: 'SMD8YC', classIds: ['k-mentari'] },
      { id: 's-rimba', pseudonym: 'Rimba', avatar: '🌳', accessCode: 'RMB2ZD', classIds: ['k-mentari'] },
    ],
    classes: [
      { id: 'k-pelangi', name: 'Kelas 3 Pelangi', description: 'Literasi dan numerasi dasar. Pertemuan Senin sampai Kamis.', joinCode: 'PLG-3A7', teacherId: T, studentIds: ['s-bintang', 's-awan', 's-embun', 's-pelita'], createdAt: daysFromNow(-60) },
      { id: 'k-mentari', name: 'Kelas 5 Mentari', description: 'Keterampilan hidup dan komunikasi.', joinCode: 'MTR-5K2', teacherId: T, studentIds: ['s-mentari', 's-samudra', 's-rimba'], createdAt: daysFromNow(-45) },
    ],
    materials: [
      {
        id: 'm-buah', title: 'Mengenal Nama Buah', description: 'Membaca nama buah dan mengenal warnanya.', category: 'literasi', classIds: ['k-pelangi'], level: 'mudah',
        objectives: ['Membaca nama 4 buah', 'Menyebut warna buah'], tags: ['buah', 'kosakata'], status: 'terbit', authorId: T, createdAt: daysFromNow(-10), updatedAt: daysFromNow(-9),
        blocks: [
          { id: 'b1', kind: 'heading', text: 'Buah di sekitar kita' },
          { id: 'b2', kind: 'paragraph', text: 'Buah enak dimakan dan membuat badan sehat. Setiap buah punya nama dan warna.' },
          { id: 'b3', kind: 'visual', symbols: '🍎 🍌 🍊 🍇', caption: 'Apel, pisang, jeruk, anggur' },
          { id: 'b4', kind: 'instruction', text: 'Sentuh tombol suara, lalu tirukan nama buahnya.' },
          { id: 'b5', kind: 'question', prompt: 'Buah yang berwarna kuning adalah …', options: ['Apel', 'Pisang', 'Anggur'], answer: 1, feedback: 'Pisang berwarna kuning.' },
        ],
      },
      {
        id: 'm-tambah', title: 'Penjumlahan Sampai 10', description: 'Menggabungkan dua kelompok benda.', category: 'numerasi', classIds: ['k-pelangi'], level: 'mudah',
        objectives: ['Menjumlahkan sampai 10 dengan gambar'], tags: ['tambah'], status: 'terbit', authorId: T, createdAt: daysFromNow(-6), updatedAt: daysFromNow(-6),
        blocks: [
          { id: 'b1', kind: 'heading', text: 'Tambah artinya digabung' },
          { id: 'b2', kind: 'visual', symbols: '🍬🍬 + 🍬🍬🍬 = 🍬🍬🍬🍬🍬', caption: '2 + 3 = 5' },
          { id: 'b3', kind: 'paragraph', text: 'Hitung semua permen setelah digabung. Jumlahnya 5.' },
          { id: 'b4', kind: 'instruction', text: 'Coba juga di Kalibataku dengan angka pilihanmu.' },
        ],
      },
      {
        id: 'm-perasaan', title: 'Mengungkapkan Perasaan', description: 'Mengenal kata perasaan dan cara menyampaikannya.', category: 'komunikasi', classIds: ['k-mentari', 'k-pelangi'], level: 'sedang',
        objectives: ['Menyebut 4 perasaan', 'Menyampaikan perasaan dengan kartu atau kata'], tags: ['emosi', 'AAC'], status: 'terbit', authorId: T, createdAt: daysFromNow(-3), updatedAt: daysFromNow(-2),
        blocks: [
          { id: 'b1', kind: 'heading', text: 'Semua perasaan boleh' },
          { id: 'b2', kind: 'visual', symbols: '😊 😢 😨 😌', caption: 'Senang, sedih, takut, tenang' },
          { id: 'b3', kind: 'paragraph', text: 'Kita bisa memberi tahu orang lain apa yang kita rasakan. Bisa dengan kata, isyarat, atau kartu.' },
        ],
      },
      {
        id: 'm-draft', title: 'Rutinitas Sore (draft)', description: 'Urutan kegiatan sore hari.', category: 'keterampilan', classIds: ['k-mentari'], level: 'mudah',
        objectives: ['Mengurutkan kegiatan sore'], tags: ['rutinitas'], status: 'draft', authorId: T, createdAt: daysFromNow(-1), updatedAt: daysFromNow(-1),
        blocks: [{ id: 'b1', kind: 'heading', text: 'Kegiatan sore' }, { id: 'b2', kind: 'paragraph', text: 'Mandi, bermain, makan malam.' }],
      },
    ],
    assignments: [
      {
        id: 't-buah', title: 'Kuis Nama Buah', description: 'Pilih nama buah yang tepat.', instructions: 'Lihat gambarnya. Pilih satu jawaban. Kamu boleh mendengarkan soalnya.',
        classIds: ['k-pelangi'], materialId: 'm-buah', level: 'mudah', givenAt: dateOnly(daysFromNow(-8)), dueAt: dateOnly(daysFromNow(5)),
        settings: DEFAULT_SETTINGS, attachments: [], status: 'aktif', authorId: T, createdAt: daysFromNow(-8), updatedAt: daysFromNow(-8),
        content: { type: 'pilihan-ganda', questions: [
          { id: 'q1', prompt: 'Buah apakah ini?', symbol: '🍎', options: [{ id: 'a', text: 'Apel' }, { id: 'b', text: 'Jeruk' }, { id: 'c', text: 'Pisang' }], correctId: 'a', feedback: 'Ini apel. Warnanya merah.' },
          { id: 'q2', prompt: 'Buah apakah ini?', symbol: '🍌', options: [{ id: 'a', text: 'Anggur' }, { id: 'b', text: 'Pisang' }], correctId: 'b', feedback: 'Ini pisang. Warnanya kuning.' },
          { id: 'q3', prompt: 'Buah yang kecil-kecil dan ungu adalah …', symbol: '🍇', options: [{ id: 'a', text: 'Anggur' }, { id: 'b', text: 'Apel' }, { id: 'c', text: 'Jeruk' }], correctId: 'a', feedback: 'Anggur kecil-kecil dan berwarna ungu.' },
        ] },
      },
      {
        id: 't-tambah', title: 'Latihan Tambah dengan Kalibataku', description: 'Lima soal penjumlahan.', instructions: 'Hitung pelan-pelan. Tekan "Lihat bantuan" kalau butuh gambar.',
        classIds: ['k-pelangi'], materialId: 'm-tambah', level: 'mudah', givenAt: dateOnly(daysFromNow(-5)),
        settings: DEFAULT_SETTINGS, attachments: [], status: 'aktif', authorId: T, createdAt: daysFromNow(-5), updatedAt: daysFromNow(-5),
        content: { type: 'kalibataku', op: 'tambah', mode: 'manual', count: 4, problems: [
          { id: 'p1', a: 2, b: 3, op: 'tambah' }, { id: 'p2', a: 4, b: 1, op: 'tambah' }, { id: 'p3', a: 5, b: 4, op: 'tambah' }, { id: 'p4', a: 3, b: 3, op: 'tambah' },
        ] },
      },
      {
        id: 't-cocok', title: 'Cocokkan Hewan', description: 'Pasangkan gambar hewan dengan namanya.', instructions: 'Sentuh gambar, lalu sentuh namanya.',
        classIds: ['k-pelangi'], level: 'mudah', givenAt: dateOnly(daysFromNow(-2)), dueAt: dateOnly(daysFromNow(7)),
        settings: DEFAULT_SETTINGS, attachments: [], status: 'aktif', authorId: T, createdAt: daysFromNow(-2), updatedAt: daysFromNow(-2),
        content: { type: 'mencocokkan', pairs: [{ id: 'p1', left: '🐱', right: 'Kucing' }, { id: 'p2', left: '🐘', right: 'Gajah' }, { id: 'p3', left: '🐟', right: 'Ikan' }] },
      },
      {
        id: 't-perasaan', title: 'Ceritakan Perasaanmu', description: 'Susun pesan tentang perasaanmu hari ini.', instructions: 'Pilih kartu perasaan dan kebutuhan. Tekan Bacakan untuk mendengar pesanmu.',
        classIds: ['k-mentari', 'k-pelangi'], materialId: 'm-perasaan', level: 'mudah', givenAt: dateOnly(daysFromNow(-1)),
        settings: { ...DEFAULT_SETTINGS, showResult: false }, attachments: [], status: 'aktif', authorId: T, createdAt: daysFromNow(-1), updatedAt: daysFromNow(-1),
        content: { type: 'kartu-komunikasi', prompt: 'Bagaimana perasaanmu hari ini, dan apa yang kamu butuhkan?', groups: ['perasaan', 'kebutuhan'], minCards: 1 },
      },
      {
        id: 't-sikat', title: 'Cerita Menyikat Gigi', description: 'Ceritakan cara kamu menyikat gigi.', instructions: 'Jawab dengan kalimat pendek. Pendamping boleh membantu menuliskan.',
        classIds: ['k-mentari'], materialId: 'rm:kebersihan', level: 'sedang', givenAt: dateOnly(daysFromNow(-4)),
        settings: DEFAULT_SETTINGS, attachments: [], status: 'aktif', authorId: T, createdAt: daysFromNow(-4), updatedAt: daysFromNow(-4),
        content: { type: 'jawaban-singkat', questions: [
          { id: 'q1', prompt: 'Kapan kamu menyikat gigi?', example: 'Pagi dan malam sebelum tidur.', rubric: 'Menyebut minimal satu waktu.' },
          { id: 'q2', prompt: 'Apa saja yang kamu butuhkan?', example: 'Sikat gigi dan pasta gigi.', rubric: 'Menyebut minimal satu benda.' },
        ] },
      },
      {
        id: 't-gambar', title: 'Foto Kegiatan di Rumah', description: 'Kirim foto atau gambar kegiatanmu membantu di rumah.', instructions: 'Minta pendamping memotret kegiatanmu, atau gambar sendiri. Jangan tampilkan wajah.',
        classIds: ['k-mentari'], level: 'mudah', givenAt: dateOnly(daysFromNow(-3)), dueAt: dateOnly(daysFromNow(10)),
        settings: { ...DEFAULT_SETTINGS, showResult: false }, attachments: [], status: 'aktif', authorId: T, createdAt: daysFromNow(-3), updatedAt: daysFromNow(-3),
        content: { type: 'upload', allowed: ['gambar', 'pdf'], maxMb: 1, guidance: 'Satu file saja. Pastikan tidak ada wajah atau nama lengkap di foto.' },
      },
      {
        id: 't-draft', title: 'Kenali Kendaraan (draft)', description: 'Pilih gambar kendaraan yang benar.', instructions: 'Lihat petunjuk, lalu pilih gambar.',
        classIds: ['k-pelangi'], level: 'mudah', givenAt: dateOnly(daysFromNow(0)),
        settings: DEFAULT_SETTINGS, attachments: [], status: 'draft', authorId: T, createdAt: daysFromNow(0), updatedAt: daysFromNow(0),
        content: { type: 'gambar', items: [{ id: 'i1', prompt: 'Mana kendaraan yang terbang?', options: [{ id: 'a', symbol: '✈️', label: 'Pesawat' }, { id: 'b', symbol: '🚌', label: 'Bus' }], correctId: 'a' }] },
      },
    ],
    submissions: [
      { id: 'sub1', assignmentId: 't-buah', studentId: 's-bintang', status: 'dinilai', attempt: 1, answers: { q1: 'a', q2: 'b', q3: 'b' }, auto: { correct: 2, total: 3 }, startedAt: daysFromNow(-7), updatedAt: daysFromNow(-7), submittedAt: daysFromNow(-7, 10), feedback: 'Bintang sudah mengenal apel dan pisang dengan baik. Besok kita lihat anggur bersama lagi, ya.', grade: 80, gradedAt: daysFromNow(-6) },
      { id: 'sub2', assignmentId: 't-tambah', studentId: 's-bintang', status: 'sedang', attempt: 1, answers: { p1: '5', p2: '5' }, startedAt: daysFromNow(-1), updatedAt: daysFromNow(-1) },
      { id: 'sub3', assignmentId: 't-buah', studentId: 's-awan', status: 'dikumpulkan', attempt: 1, answers: { q1: 'a', q2: 'b', q3: 'a' }, auto: { correct: 3, total: 3 }, startedAt: daysFromNow(-2), updatedAt: daysFromNow(-2), submittedAt: daysFromNow(-2, 11) },
      { id: 'sub4', assignmentId: 't-tambah', studentId: 's-embun', status: 'dikumpulkan', attempt: 1, answers: { p1: '5', p2: '5', p3: '8', p4: '6' }, auto: { correct: 3, total: 4 }, startedAt: daysFromNow(-1), updatedAt: daysFromNow(-1), submittedAt: daysFromNow(-1, 13) },
      { id: 'sub5', assignmentId: 't-perasaan', studentId: 's-mentari', status: 'dikumpulkan', attempt: 1, answers: { message: ['senang', 'istirahat'] }, startedAt: daysFromNow(0, 8), updatedAt: daysFromNow(0, 8), submittedAt: daysFromNow(0, 8) },
      { id: 'sub6', assignmentId: 't-sikat', studentId: 's-samudra', status: 'dinilai', attempt: 1, answers: { q1: 'pagi', q2: 'sikat gigi, pasta' }, startedAt: daysFromNow(-3), updatedAt: daysFromNow(-3), submittedAt: daysFromNow(-3, 10), feedback: 'Jawabanmu sudah lengkap. Terima kasih sudah bercerita.', grade: null, gradedAt: daysFromNow(-2) },
      { id: 'sub7', assignmentId: 't-buah', studentId: 's-pelita', status: 'sedang', attempt: 1, answers: { q1: 'a' }, startedAt: daysFromNow(-1), updatedAt: daysFromNow(-1) },
    ],
    activity: [
      { id: 'a1', studentId: 's-bintang', kind: 'materi-dibuka', ref: 'm-buah', label: 'Mengenal Nama Buah', at: daysFromNow(-8) },
      { id: 'a2', studentId: 's-bintang', kind: 'tugas-dikumpulkan', ref: 't-buah', label: 'Kuis Nama Buah', at: daysFromNow(-7, 10) },
      { id: 'a3', studentId: 's-bintang', kind: 'aktivitas-selesai', ref: 'bermain:cocok', label: 'Cocokkan Gambar', at: daysFromNow(-5) },
      { id: 'a4', studentId: 's-bintang', kind: 'feedback-diterima', ref: 't-buah', label: 'Kuis Nama Buah', at: daysFromNow(-6) },
      { id: 'a5', studentId: 's-awan', kind: 'materi-dibuka', ref: 'm-buah', label: 'Mengenal Nama Buah', at: daysFromNow(-3) },
      { id: 'a6', studentId: 's-awan', kind: 'tugas-dikumpulkan', ref: 't-buah', label: 'Kuis Nama Buah', at: daysFromNow(-2, 11) },
      { id: 'a7', studentId: 's-embun', kind: 'materi-dibuka', ref: 'm-tambah', label: 'Penjumlahan Sampai 10', at: daysFromNow(-2) },
      { id: 'a8', studentId: 's-embun', kind: 'tugas-dikumpulkan', ref: 't-tambah', label: 'Latihan Tambah dengan Kalibataku', at: daysFromNow(-1, 13) },
      { id: 'a9', studentId: 's-mentari', kind: 'tugas-dikumpulkan', ref: 't-perasaan', label: 'Ceritakan Perasaanmu', at: daysFromNow(0, 8) },
      { id: 'a10', studentId: 's-samudra', kind: 'aktivitas-selesai', ref: 'ice:emosi', label: 'Kenali Emosiku', at: daysFromNow(-3) },
      { id: 'a11', studentId: 's-pelita', kind: 'tugas-dimulai', ref: 't-buah', label: 'Kuis Nama Buah', at: daysFromNow(-1) },
      { id: 'a12', studentId: 's-rimba', kind: 'materi-dibuka', ref: 'm-perasaan', label: 'Mengungkapkan Perasaan', at: daysFromNow(-2) },
    ],
  };
}
