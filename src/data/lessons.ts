import type { LessonItem } from './types';

/** Letters: each letter with one familiar word. */
export const LETTERS: { letter: string; word: string; symbol: string }[] = [
  { letter: 'A', word: 'Apel', symbol: '🍎' }, { letter: 'B', word: 'Bola', symbol: '⚽' },
  { letter: 'C', word: 'Cicak', symbol: '🦎' }, { letter: 'D', word: 'Domba', symbol: '🐑' },
  { letter: 'E', word: 'Elang', symbol: '🦅' }, { letter: 'F', word: 'Foto', symbol: '📷' },
  { letter: 'G', word: 'Gajah', symbol: '🐘' }, { letter: 'H', word: 'Hujan', symbol: '🌧️' },
  { letter: 'I', word: 'Ikan', symbol: '🐟' }, { letter: 'J', word: 'Jeruk', symbol: '🍊' },
  { letter: 'K', word: 'Kucing', symbol: '🐱' }, { letter: 'L', word: 'Lampu', symbol: '💡' },
  { letter: 'M', word: 'Mobil', symbol: '🚗' }, { letter: 'N', word: 'Nanas', symbol: '🍍' },
  { letter: 'O', word: 'Obeng', symbol: '🪛' }, { letter: 'P', word: 'Pisang', symbol: '🍌' },
  { letter: 'Q', word: 'Quran', symbol: '📖' }, { letter: 'R', word: 'Rumah', symbol: '🏠' },
  { letter: 'S', word: 'Sepatu', symbol: '👟' }, { letter: 'T', word: 'Topi', symbol: '🧢' },
  { letter: 'U', word: 'Ular', symbol: '🐍' }, { letter: 'V', word: 'Vas', symbol: '🏺' },
  { letter: 'W', word: 'Wortel', symbol: '🥕' }, { letter: 'X', word: 'Xilofon', symbol: '🎶' },
  { letter: 'Y', word: 'Yoyo', symbol: '🪀' }, { letter: 'Z', word: 'Zebra', symbol: '🦓' },
];

/** Letters shown at each difficulty: start with vowels, then common consonants, then all. */
export const LETTER_SETS = {
  mudah: ['A', 'I', 'U', 'E', 'O'],
  sedang: ['A', 'B', 'I', 'K', 'M', 'P', 'S', 'U', 'E', 'O', 'R', 'T'],
  menantang: LETTERS.map((l) => l.letter),
} as const;

export const COUNT_OBJECTS = ['🍎', '⭐', '🐟', '🎈', '🌼', '🚗', '🍌', '🐥'];
export const NUMBER_RANGE = { mudah: 5, sedang: 10, menantang: 20 } as const;
export const NUMBER_WORDS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh',
  'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas', 'dua puluh'];

/** Card-based lessons for the other categories, keyed by category id. */
export const CARD_LESSONS: Record<string, LessonItem[]> = {
  warna: [
    { id: 'merah', symbol: '', swatch: '#D7263D', title: 'Merah', caption: 'Seperti apel dan stroberi', level: 'mudah' },
    { id: 'kuning', symbol: '', swatch: '#F4E11B', title: 'Kuning', caption: 'Seperti pisang dan matahari', level: 'mudah' },
    { id: 'biru', symbol: '', swatch: '#0035AD', title: 'Biru', caption: 'Seperti langit dan laut', level: 'mudah' },
    { id: 'hijau', symbol: '', swatch: '#2E9E5B', title: 'Hijau', caption: 'Seperti daun dan rumput', level: 'sedang' },
    { id: 'oranye', symbol: '', swatch: '#F28C28', title: 'Oranye', caption: 'Seperti jeruk dan wortel', level: 'sedang' },
    { id: 'ungu', symbol: '', swatch: '#7B4FC9', title: 'Ungu', caption: 'Seperti terong dan anggur', level: 'menantang' },
    { id: 'lingkaran', symbol: '', shape: 'lingkaran', title: 'Lingkaran', caption: 'Bulat, seperti roda dan bola', level: 'mudah' },
    { id: 'persegi', symbol: '', shape: 'persegi', title: 'Persegi', caption: 'Empat sisi sama panjang, seperti jendela', level: 'mudah' },
    { id: 'segitiga', symbol: '', shape: 'segitiga', title: 'Segitiga', caption: 'Tiga sisi, seperti atap rumah', level: 'sedang' },
    { id: 'persegi-panjang', symbol: '', shape: 'persegi-panjang', title: 'Persegi panjang', caption: 'Seperti pintu dan buku', level: 'menantang' },
    { id: 'bintang', symbol: '', shape: 'bintang', title: 'Bintang', caption: 'Lima sudut yang runcing', level: 'menantang' },
  ],
  lingkungan: [
    { id: 'rumah', symbol: '🏠', title: 'Rumah', caption: 'Tempat kita tinggal bersama keluarga', level: 'mudah', detail: 'Di rumah ada kamar, dapur, dan kamar mandi.' },
    { id: 'sekolah', symbol: '🏫', title: 'Sekolah', caption: 'Tempat kita belajar bersama guru', level: 'mudah', detail: 'Di sekolah kita bertemu teman dan guru.' },
    { id: 'pohon', symbol: '🌳', title: 'Pohon', caption: 'Memberi kita udara segar dan teduh', level: 'mudah', detail: 'Pohon punya akar, batang, dan daun.' },
    { id: 'kucing', symbol: '🐱', title: 'Kucing', caption: 'Hewan yang suka mengeong', level: 'mudah', detail: 'Kucing punya bulu yang lembut.' },
    { id: 'pasar', symbol: '🛒', title: 'Pasar', caption: 'Tempat membeli sayur dan buah', level: 'sedang', detail: 'Di pasar kita membayar dengan uang.' },
    { id: 'puskesmas', symbol: '🏥', title: 'Puskesmas', caption: 'Tempat berobat ketika sakit', level: 'sedang', detail: 'Dokter dan perawat membantu kita sehat.' },
    { id: 'hujan', symbol: '🌧️', title: 'Hujan', caption: 'Air yang turun dari awan', level: 'sedang', detail: 'Saat hujan, kita memakai payung.' },
    { id: 'lampu-lalu-lintas', symbol: '🚦', title: 'Lampu lalu lintas', caption: 'Merah berhenti, hijau jalan', level: 'menantang', detail: 'Kita menyeberang di zebra cross bersama orang dewasa.' },
    { id: 'sampah', symbol: '🗑️', title: 'Tempat sampah', caption: 'Buang sampah di tempatnya', level: 'menantang', detail: 'Lingkungan yang bersih membuat kita sehat.' },
  ],
  komunikasi: [
    { id: 'halo', symbol: '👋', title: 'Halo!', caption: 'Untuk menyapa teman atau guru', level: 'mudah', detail: 'Kita bisa melambaikan tangan sambil tersenyum.' },
    { id: 'terima-kasih', symbol: '🙏', title: 'Terima kasih', caption: 'Saat seseorang membantu kita', level: 'mudah', detail: 'Ucapkan atau tunjukkan dengan isyarat.' },
    { id: 'tolong', symbol: '🤝', title: 'Tolong bantu saya', caption: 'Saat kita butuh bantuan', level: 'mudah', detail: 'Meminta bantuan itu baik dan berani.' },
    { id: 'maaf', symbol: '💛', title: 'Maaf', caption: 'Saat kita membuat kesalahan', level: 'sedang', detail: 'Semua orang pernah salah. Kita bisa memperbaikinya.' },
    { id: 'ya', symbol: '✅', title: 'Ya', caption: 'Saat kita setuju', level: 'mudah' },
    { id: 'tidak', symbol: '✋', title: 'Tidak', caption: 'Saat kita tidak mau. Itu boleh.', level: 'mudah' },
    { id: 'giliran', symbol: '🔄', title: 'Sekarang giliran kamu', caption: 'Bergantian saat bermain', level: 'sedang', detail: 'Menunggu giliran membuat bermain lebih seru.' },
    { id: 'tunggu', symbol: '⏳', title: 'Tunggu sebentar', caption: 'Saat kita butuh waktu', level: 'menantang', detail: 'Kita boleh meminta waktu untuk berpikir.' },
  ],
  'sehari-hari': [
    { id: 'cuci-1', symbol: '🚰', title: '1. Basahi tangan', caption: 'Nyalakan keran, basahi kedua tangan', level: 'mudah' },
    { id: 'cuci-2', symbol: '🧼', title: '2. Pakai sabun', caption: 'Gosok tangan sampai berbusa', level: 'mudah' },
    { id: 'cuci-3', symbol: '👐', title: '3. Gosok sela jari', caption: 'Bersihkan punggung tangan dan kuku', level: 'sedang', detail: 'Gosok kira-kira selama satu lagu pendek.' },
    { id: 'cuci-4', symbol: '💧', title: '4. Bilas', caption: 'Bilas sabun dengan air bersih', level: 'mudah' },
    { id: 'cuci-5', symbol: '🧻', title: '5. Keringkan', caption: 'Lap dengan handuk atau tisu', level: 'mudah' },
    { id: 'gigi', symbol: '🪥', title: 'Sikat gigi', caption: 'Pagi setelah makan dan malam sebelum tidur', level: 'sedang', detail: 'Sikat pelan-pelan, depan dan belakang.' },
    { id: 'baju', symbol: '👕', title: 'Memakai baju', caption: 'Masukkan kepala, lalu tangan satu per satu', level: 'menantang', detail: 'Minta bantuan kalau kancingnya sulit.' },
    { id: 'makan', symbol: '🍽️', title: 'Makan bersama', caption: 'Cuci tangan, berdoa, lalu makan', level: 'menantang' },
  ],
};
