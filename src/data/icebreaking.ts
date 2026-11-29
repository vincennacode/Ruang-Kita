import type { Tint } from './types';

export type IceGameId = 'tebak' | 'emosi' | 'ikuti' | 'memori' | 'cerita' | 'aktivitas';

export interface IceGame { id: IceGameId; route: string; title: string; description: string; symbol: string; tint: Tint; goal: string }

export const ICE_GAMES: IceGame[] = [
  { id: 'tebak', route: 'ice-tebak', title: 'Tebak Gambar', description: 'Lihat sebagian gambar, pakai petunjuk, lalu tebak.', symbol: '🔍', tint: 'sky', goal: 'Fokus dan kosakata' },
  { id: 'emosi', route: 'ice-emosi', title: 'Kenali Emosiku', description: 'Lihat situasinya, lalu pilih perasaan yang cocok untukmu.', symbol: '😊', tint: 'sun', goal: 'Mengenali perasaan' },
  { id: 'ikuti', route: 'ice-ikuti', title: 'Ikuti Instruksi', description: 'Kak Rara memberi instruksi. Lakukan, atau lewati.', symbol: '🙋', tint: 'mint', goal: 'Mendengar dan mengikuti' },
  { id: 'memori', route: 'ice-memori', title: 'Memori Gambar', description: 'Buka kartu dan temukan pasangan gambarnya.', symbol: '🃏', tint: 'lilac', goal: 'Ingatan visual' },
  { id: 'cerita', route: 'ice-cerita', title: 'Cerita Interaktif', description: 'Kamu yang memilih kelanjutan ceritanya.', symbol: '📚', tint: 'peach', goal: 'Memahami cerita' },
  { id: 'aktivitas', route: 'ice-aktivitas', title: 'Pilih Aktivitas', description: 'Kamu yang menentukan mau melakukan apa.', symbol: '🎈', tint: 'sky', goal: 'Membuat pilihan' },
];

/** Tebak Gambar: clues are revealed one at a time; the picture zooms out with each clue. */
export const GUESS_ITEMS = [
  { symbol: '🐘', answer: 'Gajah', clues: ['Hewan yang sangat besar', 'Punya belalai panjang', 'Telinganya lebar'], others: ['Kucing', 'Ikan', 'Burung'] },
  { symbol: '🍌', answer: 'Pisang', clues: ['Buah berwarna kuning', 'Bentuknya melengkung', 'Kulitnya dikupas'], others: ['Apel', 'Anggur', 'Semangka'] },
  { symbol: '🚲', answer: 'Sepeda', clues: ['Kendaraan', 'Punya dua roda', 'Dikayuh dengan kaki'], others: ['Mobil', 'Kapal', 'Pesawat'] },
  { symbol: '☂️', answer: 'Payung', clues: ['Dipakai saat hujan', 'Bisa dibuka dan ditutup', 'Melindungi dari air'], others: ['Topi', 'Sepatu', 'Tas'] },
  { symbol: '🐢', answer: 'Kura-kura', clues: ['Hewan yang berjalan pelan', 'Punya cangkang keras', 'Bisa berenang'], others: ['Kelinci', 'Ayam', 'Kuda'] },
  { symbol: '🎂', answer: 'Kue ulang tahun', clues: ['Ada saat perayaan', 'Ada lilin di atasnya', 'Rasanya manis'], others: ['Nasi', 'Roti', 'Sup'] },
  { symbol: '🌈', answer: 'Pelangi', clues: ['Muncul di langit', 'Kadang setelah hujan', 'Warnanya banyak'], others: ['Awan', 'Bintang', 'Bulan'] },
];

export const FEELINGS = [
  { id: 'senang', label: 'Senang', symbol: '😊' },
  { id: 'sedih', label: 'Sedih', symbol: '😢' },
  { id: 'bingung', label: 'Bingung', symbol: '😕' },
  { id: 'tenang', label: 'Tenang', symbol: '😌' },
  { id: 'tidak-nyaman', label: 'Tidak nyaman', symbol: '😣' },
  { id: 'takut', label: 'Takut', symbol: '😨' },
] as const;
export type FeelingId = (typeof FEELINGS)[number]['id'];

/** Situations with feelings many children often have, used only to give context. Any answer is accepted. */
export const EMOTION_SCENES: { scene: string; text: string; common: FeelingId[] }[] = [
  { scene: '🎁', text: 'Teman memberimu hadiah.', common: ['senang'] },
  { scene: '🍦', text: 'Es krimmu jatuh ke lantai.', common: ['sedih', 'tidak-nyaman'] },
  { scene: '⛈️', text: 'Ada suara petir yang keras.', common: ['takut', 'tidak-nyaman'] },
  { scene: '🧩', text: 'Kamu belum tahu cara memasang puzzle ini.', common: ['bingung'] },
  { scene: '🌳', text: 'Kamu duduk di taman yang sejuk.', common: ['tenang', 'senang'] },
  { scene: '🎉', text: 'Kelasmu sangat ramai dan berisik.', common: ['tidak-nyaman', 'senang', 'bingung'] },
  { scene: '👋', text: 'Bertemu teman baru.', common: ['senang', 'bingung', 'takut'] },
];

/** Follow-the-instruction tasks. Movement tasks are always optional and have a click alternative. */
export type FollowTask =
  | { kind: 'pilih'; text: string; target: string; options: { id: string; symbol: string; label: string }[] }
  | { kind: 'tombol'; text: string; target: string; buttons: { id: string; symbol: string; label: string }[] }
  | { kind: 'gerak'; text: string; symbol: string; alt: string };

export const FOLLOW_TASKS: FollowTask[] = [
  { kind: 'pilih', text: 'Pilih gambar bintang.', target: 'bintang', options: [{ id: 'bulan', symbol: '🌙', label: 'Bulan' }, { id: 'bintang', symbol: '⭐', label: 'Bintang' }, { id: 'awan', symbol: '☁️', label: 'Awan' }] },
  { kind: 'gerak', text: 'Angkat tanganmu ke atas, kalau nyaman.', symbol: '🙌', alt: 'Atau sentuh tombol tangan di bawah.' },
  { kind: 'tombol', text: 'Tekan tombol bergambar bulan.', target: 'bulan', buttons: [{ id: 'matahari', symbol: '☀️', label: 'Matahari' }, { id: 'bulan', symbol: '🌙', label: 'Bulan' }] },
  { kind: 'pilih', text: 'Pilih hewan yang bisa terbang.', target: 'burung', options: [{ id: 'ikan', symbol: '🐟', label: 'Ikan' }, { id: 'burung', symbol: '🐦', label: 'Burung' }, { id: 'kucing', symbol: '🐱', label: 'Kucing' }, { id: 'siput', symbol: '🐌', label: 'Siput' }] },
  { kind: 'gerak', text: 'Tepuk tangan dua kali, kalau nyaman.', symbol: '👏', alt: 'Atau sentuh tombol tepuk tangan.' },
  { kind: 'tombol', text: 'Tekan tombol yang ada hatinya.', target: 'hati', buttons: [{ id: 'hati', symbol: '❤️', label: 'Hati' }, { id: 'bola', symbol: '⚽', label: 'Bola' }, { id: 'bunga', symbol: '🌸', label: 'Bunga' }] },
  { kind: 'gerak', text: 'Tarik napas pelan, lalu hembuskan.', symbol: '🌬️', alt: 'Atau sentuh tombol napas.' },
  { kind: 'pilih', text: 'Pilih benda untuk menulis.', target: 'pensil', options: [{ id: 'pensil', symbol: '✏️', label: 'Pensil' }, { id: 'sendok', symbol: '🥄', label: 'Sendok' }, { id: 'topi', symbol: '🧢', label: 'Topi' }] },
];

export const MEMORY_SYMBOLS = [
  { symbol: '🐶', label: 'anjing' }, { symbol: '🐱', label: 'kucing' }, { symbol: '🍎', label: 'apel' }, { symbol: '⚽', label: 'bola' },
  { symbol: '🚗', label: 'mobil' }, { symbol: '🌻', label: 'bunga' }, { symbol: '⭐', label: 'bintang' }, { symbol: '🎈', label: 'balon' },
];

export interface StoryNode { id: string; scene: string; text: string; choices: { label: string; symbol: string; feedback: string; next: string }[] }
export interface Story { id: string; title: string; symbol: string; start: string; nodes: Record<string, StoryNode> }

export const STORIES: Story[] = [
  {
    id: 'sekolah', title: 'Pagi di Sekolah', symbol: '🏫', start: 'a',
    nodes: {
      a: { id: 'a', scene: '🏫🌞', text: 'Pagi ini Dimas tiba di sekolah. Di depan kelas ada Bu Sari dan teman-teman.', choices: [
        { label: 'Menyapa "Selamat pagi!"', symbol: '👋', feedback: 'Bu Sari tersenyum dan menyapa balik.', next: 'b' },
        { label: 'Melambaikan tangan', symbol: '🖐️', feedback: 'Lambaian tangan juga cara menyapa yang baik.', next: 'b' },
        { label: 'Masuk kelas pelan-pelan', symbol: '🚶', feedback: 'Tidak apa-apa. Dimas butuh waktu dulu.', next: 'b' },
      ] },
      b: { id: 'b', scene: '🎒📚', text: 'Di kelas, Dimas lupa membawa pensil. Apa yang Dimas lakukan?', choices: [
        { label: 'Minta pinjam ke teman', symbol: '✏️', feedback: 'Rani meminjamkan pensilnya. Dimas bilang terima kasih.', next: 'c' },
        { label: 'Bilang ke Bu Sari', symbol: '🧑‍🏫', feedback: 'Bu Sari memberi pensil cadangan.', next: 'c' },
      ] },
      c: { id: 'c', scene: '🔔🍱', text: 'Bel istirahat berbunyi. Dimas mau melakukan apa?', choices: [
        { label: 'Makan bekal', symbol: '🍱', feedback: 'Bekalnya nasi dan telur. Enak!', next: 'akhir' },
        { label: 'Bermain bersama teman', symbol: '⚽', feedback: 'Mereka bermain lempar bola dengan gembira.', next: 'akhir' },
        { label: 'Membaca di perpustakaan', symbol: '📖', feedback: 'Perpustakaan tenang. Dimas membaca buku tentang dinosaurus.', next: 'akhir' },
      ] },
      akhir: { id: 'akhir', scene: '🌈', text: 'Hari ini menyenangkan. Besok Dimas ingin sekolah lagi. Tamat.', choices: [] },
    },
  },
  {
    id: 'taman', title: 'Bermain di Taman', symbol: '🌳', start: 'a',
    nodes: {
      a: { id: 'a', scene: '🌳☀️', text: 'Sore hari, Sinta pergi ke taman bersama Ayah.', choices: [
        { label: 'Main ayunan', symbol: '🛝', feedback: 'Ayah mendorong ayunan pelan-pelan.', next: 'b' },
        { label: 'Melihat bunga', symbol: '🌸', feedback: 'Bunga-bunganya warna-warni dan harum.', next: 'b' },
      ] },
      b: { id: 'b', scene: '🧒🪁', text: 'Ada anak lain yang sedang bermain layang-layang. Ia melihat ke arah Sinta.', choices: [
        { label: 'Tersenyum dan menyapa', symbol: '😊', feedback: 'Anak itu bernama Bayu. Ia menyapa balik.', next: 'c' },
        { label: 'Menonton dari dekat Ayah', symbol: '👀', feedback: 'Sinta menonton dengan nyaman di dekat Ayah.', next: 'c' },
      ] },
      c: { id: 'c', scene: '🌧️', text: 'Tiba-tiba gerimis turun. Apa yang sebaiknya dilakukan?', choices: [
        { label: 'Berteduh bersama Ayah', symbol: '☂️', feedback: 'Mereka berteduh di bawah payung.', next: 'akhir' },
        { label: 'Pulang ke rumah', symbol: '🏠', feedback: 'Di rumah, Ibu sudah menyiapkan teh hangat.', next: 'akhir' },
      ] },
      akhir: { id: 'akhir', scene: '🏡💛', text: 'Sinta senang bermain di taman. Tamat.', choices: [] },
    },
  },
];

export type ChoiceActivityId = 'membaca' | 'menggambar' | 'bermain' | 'mendengarkan' | 'istirahat';
export const CHOICE_ACTIVITIES: { id: ChoiceActivityId; label: string; symbol: string; text: string }[] = [
  { id: 'membaca', label: 'Membaca', symbol: '📖', text: 'Buka materi literasi di Ruang Materi.' },
  { id: 'menggambar', label: 'Menggambar', symbol: '🖍️', text: 'Menggambar bebas atau menempel stiker.' },
  { id: 'bermain', label: 'Bermain', symbol: '🧸', text: 'Pilih permainan di Ruang Bermain.' },
  { id: 'mendengarkan', label: 'Mendengarkan', symbol: '🎧', text: 'Dengarkan cerita pendek yang dibacakan.' },
  { id: 'istirahat', label: 'Istirahat', symbol: '🛋️', text: 'Bernapas pelan dan menenangkan diri.' },
];

export const LISTEN_STORY = 'Di sebuah kebun, hiduplah seekor kupu-kupu kecil bernama Kiki. Setiap pagi Kiki terbang dari bunga ke bunga. Suatu hari, Kiki bertemu semut yang membawa daun besar. "Boleh aku bantu?" tanya Kiki. Semut tersenyum. Mereka pun berjalan bersama sampai ke rumah semut. Sejak hari itu, Kiki dan semut menjadi teman baik.';
