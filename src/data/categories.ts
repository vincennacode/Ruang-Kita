import type { Category } from './types';

export const CATEGORIES: Category[] = [
  {
    id: 'huruf', route: 'belajar-huruf', title: 'Mengenal Huruf', short: 'Huruf A sampai Z',
    description: 'Lihat huruf, dengar bunyinya, dan temukan kata yang dimulai dengan huruf itu.',
    symbol: 'Aa', tint: 'sky', kind: 'letters',
    howTo: 'Pilih huruf. Tekan tombol suara untuk mendengar. Tekan "Berikutnya" kalau sudah siap.',
  },
  {
    id: 'angka', route: 'belajar-angka', title: 'Mengenal Angka', short: 'Menghitung benda',
    description: 'Hitung benda satu per satu dengan menyentuhnya. Tidak perlu terburu-buru.',
    symbol: '123', tint: 'sun', kind: 'numbers',
    howTo: 'Sentuh setiap benda untuk menghitung. Angka akan muncul di bawah.',
  },
  {
    id: 'warna', route: 'belajar-warna', title: 'Warna dan Bentuk', short: 'Merah, bulat, segitiga',
    description: 'Kenali warna dan bentuk di sekitar kita.',
    symbol: '🔺', tint: 'peach', kind: 'cards',
    howTo: 'Lihat gambar, dengarkan namanya, lalu tekan "Berikutnya".',
  },
  {
    id: 'lingkungan', route: 'belajar-lingkungan', title: 'Mengenal Lingkungan', short: 'Rumah, sekolah, alam',
    description: 'Tempat, hewan, dan benda yang kita temui setiap hari.',
    symbol: '🌳', tint: 'mint', kind: 'cards',
    howTo: 'Lihat gambar, dengarkan namanya, lalu tekan "Berikutnya".',
  },
  {
    id: 'komunikasi', route: 'belajar-komunikasi', title: 'Belajar Berkomunikasi', short: 'Sapaan dan ungkapan',
    description: 'Kalimat sederhana untuk menyapa, meminta, dan berterima kasih.',
    symbol: '💬', tint: 'lilac', kind: 'cards',
    howTo: 'Dengarkan kalimatnya. Coba tirukan dengan cara kamu sendiri: bicara, isyarat, atau menunjuk.',
  },
  {
    id: 'sehari-hari', route: 'belajar-sehari-hari', title: 'Keterampilan Sehari-hari', short: 'Cuci tangan, makan, berpakaian',
    description: 'Langkah-langkah kecil untuk kegiatan sehari-hari.',
    symbol: '🧼', tint: 'sky', kind: 'cards',
    howTo: 'Ikuti langkahnya satu per satu. Ulangi kapan saja.',
  },
];

export const categoryByRoute = (route: string) => CATEGORIES.find((c) => c.route === route);
