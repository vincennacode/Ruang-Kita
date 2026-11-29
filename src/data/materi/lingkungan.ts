import type { Material } from './types';

export const LINGKUNGAN: Material[] = [
  {
    id: 'rumah', category: 'lingkungan', order: 1, level: 'mudah',
    title: 'Mengenal Lingkungan Rumah', description: 'Ruangan di rumah dan benda di dalamnya.',
    objectives: ['Menyebut ruangan di rumah', 'Mengelompokkan benda sesuai ruangannya'],
    methods: ['praktik', 'visual', 'interaktif'],
    illustration: { symbol: '🏠', alt: 'Rumah' },
    explanation: ['Rumah punya beberapa ruangan.', 'Kita tidur di kamar, memasak di dapur, dan mandi di kamar mandi.', 'Setiap benda punya tempatnya.'],
    activity: {
      type: 'sort', prompt: 'Benda ini biasanya ada di mana?',
      bins: [{ id: 'kamar', label: 'Kamar tidur', symbol: '🛏️' }, { id: 'dapur', label: 'Dapur', symbol: '🍳' }, { id: 'mandi', label: 'Kamar mandi', symbol: '🛁' }],
      items: [
        { symbol: '🧸', label: 'Boneka', bin: 'kamar' }, { symbol: '🍲', label: 'Panci', bin: 'dapur' }, { symbol: '🧼', label: 'Sabun', bin: 'mandi' },
        { symbol: '🛌', label: 'Bantal', bin: 'kamar' }, { symbol: '🥄', label: 'Sendok', bin: 'dapur' }, { symbol: '🪥', label: 'Sikat gigi', bin: 'mandi' },
      ],
    },
    practice: [
      { prompt: 'Kita memasak di …', symbol: '🍳', options: ['Dapur', 'Kamar tidur', 'Teras'], answer: 'Dapur' },
      { prompt: 'Kita tidur di …', symbol: '🛏️', options: ['Kamar mandi', 'Kamar tidur', 'Dapur'], answer: 'Kamar tidur' },
    ],
  },
  {
    id: 'sekolah', category: 'lingkungan', order: 2, level: 'mudah',
    title: 'Mengenal Sekolah', description: 'Tempat, orang, dan benda di sekolah.',
    objectives: ['Mengenal orang-orang di sekolah', 'Mengenal tempat di sekolah'],
    methods: ['visual', 'pengulangan', 'multimodal'],
    illustration: { symbol: '🏫', alt: 'Gedung sekolah' },
    explanation: ['Di sekolah kita belajar dan bermain bersama teman.', 'Guru membantu kita belajar.', 'Ada kelas, perpustakaan, halaman, dan toilet.'],
    activity: {
      type: 'cards', items: [
        { symbol: '🧑‍🏫', label: 'Guru', caption: 'Membantu kita belajar' }, { symbol: '🧒', label: 'Teman', caption: 'Belajar dan bermain bersama' },
        { symbol: '🏫', label: 'Kelas', caption: 'Tempat belajar' }, { symbol: '📚', label: 'Perpustakaan', caption: 'Tempat membaca buku' },
        { symbol: '🌳', label: 'Halaman', caption: 'Tempat bermain dan upacara' }, { symbol: '🚻', label: 'Toilet', caption: 'Minta izin dulu kepada guru' },
      ],
    },
    practice: [
      { prompt: 'Siapa yang membantu kita belajar di kelas?', options: ['Guru', 'Sopir', 'Penjual'], answer: 'Guru' },
      { prompt: 'Kita meminjam buku di …', symbol: '📚', options: ['Perpustakaan', 'Halaman', 'Toilet'], answer: 'Perpustakaan' },
    ],
  },
  {
    id: 'transportasi', category: 'lingkungan', order: 3, level: 'sedang',
    title: 'Mengenal Transportasi', description: 'Kendaraan di darat, di air, dan di udara.',
    objectives: ['Menyebut nama kendaraan', 'Mengelompokkan kendaraan menurut tempatnya'],
    methods: ['interaktif', 'visual', 'praktik'],
    illustration: { symbol: '🚌', alt: 'Bus' },
    explanation: ['Kendaraan membantu kita pergi ke tempat yang jauh.', 'Ada kendaraan di darat, di air, dan di udara.'],
    activity: {
      type: 'sort', prompt: 'Kendaraan ini berjalan di mana?',
      bins: [{ id: 'darat', label: 'Darat', symbol: '🛣️' }, { id: 'air', label: 'Air', symbol: '🌊' }, { id: 'udara', label: 'Udara', symbol: '☁️' }],
      items: [
        { symbol: '🚌', label: 'Bus', bin: 'darat' }, { symbol: '⛵', label: 'Perahu', bin: 'air' }, { symbol: '✈️', label: 'Pesawat', bin: 'udara' },
        { symbol: '🚲', label: 'Sepeda', bin: 'darat' }, { symbol: '🚢', label: 'Kapal', bin: 'air' }, { symbol: '🚁', label: 'Helikopter', bin: 'udara' },
        { symbol: '🛺', label: 'Bajaj', bin: 'darat' },
      ],
    },
    practice: [
      { prompt: 'Kendaraan yang terbang adalah …', options: ['Pesawat', 'Bus', 'Perahu'], answer: 'Pesawat' },
      { prompt: 'Kapal berjalan di …', symbol: '🚢', options: ['Air', 'Jalan raya', 'Udara'], answer: 'Air' },
    ],
  },
  {
    id: 'benda-sekitar', category: 'lingkungan', order: 4, level: 'mudah',
    title: 'Mengenal Benda di Sekitar', description: 'Benda yang kita lihat dan pakai setiap hari.',
    objectives: ['Menyebut nama benda di sekitar', 'Menemukan benda sesuai petunjuk'],
    methods: ['praktik', 'interaktif', 'multimodal'],
    illustration: { symbol: '🪑', alt: 'Kursi' },
    explanation: ['Di sekitar kita ada banyak benda.', 'Kita duduk di kursi, melihat jam, dan memakai lampu saat gelap.'],
    activity: {
      type: 'instructions',
      choices: [
        { id: 'kursi', symbol: '🪑', label: 'Kursi' }, { id: 'jam', symbol: '⏰', label: 'Jam' },
        { id: 'lampu', symbol: '💡', label: 'Lampu' }, { id: 'pintu', symbol: '🚪', label: 'Pintu' },
      ],
      tasks: [
        { text: 'Pilih benda untuk duduk.', target: 'kursi' }, { text: 'Pilih benda untuk melihat waktu.', target: 'jam' },
        { text: 'Pilih benda yang menyala saat gelap.', target: 'lampu' }, { text: 'Pilih benda untuk masuk ke ruangan.', target: 'pintu' },
      ],
    },
    practice: [
      { prompt: 'Saat gelap, kita menyalakan …', options: ['Lampu', 'Kursi', 'Pintu'], answer: 'Lampu' },
      { prompt: 'Untuk melihat waktu, kita melihat …', options: ['Jam', 'Meja', 'Sepatu'], answer: 'Jam' },
    ],
  },
  {
    id: 'keselamatan', category: 'lingkungan', order: 5, level: 'sedang',
    title: 'Mengenal Keselamatan Dasar', description: 'Mengenali yang aman dan yang perlu dihindari.',
    objectives: ['Membedakan benda atau tindakan yang aman dan berbahaya', 'Tahu kapan meminta bantuan orang dewasa'],
    methods: ['interaktif', 'visual', 'praktik'],
    illustration: { symbol: '🦺', alt: 'Rompi keselamatan' },
    explanation: ['Beberapa benda bisa melukai kita, misalnya api dan pisau.', 'Kalau ragu, jangan disentuh. Panggil orang dewasa.', 'Menyeberang jalan bersama orang dewasa.'],
    activity: {
      type: 'sort', prompt: 'Aman, atau minta bantuan orang dewasa?',
      bins: [{ id: 'aman', label: 'Aman', symbol: '✅' }, { id: 'bantuan', label: 'Minta bantuan orang dewasa', symbol: '🙋' }],
      items: [
        { symbol: '🧸', label: 'Bermain boneka', bin: 'aman' }, { symbol: '🔥', label: 'Api kompor', bin: 'bantuan' },
        { symbol: '🔪', label: 'Pisau', bin: 'bantuan' }, { symbol: '📖', label: 'Membaca buku', bin: 'aman' },
        { symbol: '🔌', label: 'Colokan listrik', bin: 'bantuan' }, { symbol: '🚸', label: 'Menyeberang jalan', bin: 'bantuan' },
        { symbol: '🖍️', label: 'Menggambar', bin: 'aman' },
      ],
    },
    practice: [
      { prompt: 'Melihat kabel listrik terkelupas, sebaiknya …', options: ['Panggil orang dewasa', 'Pegang kabelnya', 'Diam saja'], answer: 'Panggil orang dewasa' },
      { prompt: 'Lampu lalu lintas merah artinya …', symbol: '🚦', options: ['Berhenti', 'Jalan', 'Lari'], answer: 'Berhenti' },
    ],
  },
];
