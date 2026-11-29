import type { Material } from './types';

export const LITERASI: Material[] = [
  {
    id: 'huruf', category: 'literasi', order: 1, level: 'mudah',
    title: 'Mengenal Huruf', description: 'Melihat, mendengar, dan mengenal huruf A sampai Z.',
    objectives: ['Menyebut nama huruf', 'Mengenal huruf besar dan huruf kecil', 'Menghubungkan huruf dengan kata'],
    methods: ['visual', 'multimodal', 'pengulangan'],
    illustration: { symbol: '🔤', alt: 'Huruf-huruf' },
    explanation: ['Huruf adalah tanda untuk bunyi.', 'Setiap huruf punya bentuk besar dan kecil, misalnya A dan a.', 'Huruf disusun menjadi kata.'],
    activity: { type: 'module', module: 'letters' },
    practice: [
      { prompt: 'Kata "Apel" dimulai dengan huruf apa?', symbol: '🍎', options: ['A', 'B', 'K'], answer: 'A' },
      { prompt: 'Kata "Bola" dimulai dengan huruf apa?', symbol: '⚽', options: ['M', 'B', 'S'], answer: 'B' },
      { prompt: 'Mana huruf kecil dari "M"?', options: ['n', 'w', 'm'], answer: 'm', hint: 'Bentuknya seperti dua bukit kecil.' },
    ],
  },
  {
    id: 'suku-kata', category: 'literasi', order: 2, level: 'mudah',
    title: 'Mengenal Suku Kata', description: 'Menggabungkan potongan bunyi menjadi kata.',
    objectives: ['Mengenal suku kata seperti ba, bu, ma', 'Menyusun dua suku kata menjadi kata'],
    methods: ['interaktif', 'bertahap', 'multimodal'],
    illustration: { symbol: '🧩', alt: 'Kepingan puzzle' },
    explanation: ['Kata bisa dipotong menjadi bagian kecil yang disebut suku kata.', 'Bo + la menjadi bola.', 'Ucapkan pelan-pelan sambil bertepuk untuk setiap suku kata.'],
    activity: {
      type: 'syllables', words: [
        { word: 'bola', parts: ['bo', 'la'], symbol: '⚽' }, { word: 'buku', parts: ['bu', 'ku'], symbol: '📖' },
        { word: 'sapi', parts: ['sa', 'pi'], symbol: '🐄' }, { word: 'meja', parts: ['me', 'ja'], symbol: '🪑' },
        { word: 'topi', parts: ['to', 'pi'], symbol: '🧢' }, { word: 'kelinci', parts: ['ke', 'lin', 'ci'], symbol: '🐇' },
      ],
    },
    practice: [
      { prompt: 'bu + ku = ?', symbol: '📖', options: ['buku', 'kubu', 'baku'], answer: 'buku' },
      { prompt: 'sa + pi = ?', symbol: '🐄', options: ['pisa', 'sapi', 'sepi'], answer: 'sapi' },
      { prompt: 'Kata "topi" punya berapa suku kata?', symbol: '🧢', options: ['1', '2', '3'], answer: '2', hint: 'Tepuk: to - pi.' },
    ],
  },
  {
    id: 'kata-sederhana', category: 'literasi', order: 3, level: 'sedang',
    title: 'Membaca Kata Sederhana', description: 'Membaca kata pendek yang sering kita temui.',
    objectives: ['Membaca kata dua suku kata', 'Mencocokkan kata dengan gambar'],
    methods: ['visual', 'pengulangan', 'multimodal'],
    illustration: { symbol: '📖', alt: 'Buku terbuka' },
    explanation: ['Baca kata dari kiri ke kanan.', 'Lihat gambarnya untuk membantu.', 'Tekan tombol suara untuk mendengar cara membacanya.'],
    activity: {
      type: 'cards', items: [
        { symbol: '🏠', label: 'rumah' }, { symbol: '🐱', label: 'kucing' }, { symbol: '🍌', label: 'pisang' },
        { symbol: '👕', label: 'baju' }, { symbol: '🚗', label: 'mobil' }, { symbol: '🌙', label: 'bulan' },
      ],
    },
    practice: [
      { prompt: 'Gambar ini dibaca …', symbol: '🐱', options: ['kucing', 'kuda', 'kaki'], answer: 'kucing' },
      { prompt: 'Gambar ini dibaca …', symbol: '🌙', options: ['bola', 'bulan', 'batu'], answer: 'bulan' },
      { prompt: 'Gambar ini dibaca …', symbol: '👕', options: ['baju', 'buku', 'bayi'], answer: 'baju' },
    ],
  },
  {
    id: 'kalimat', category: 'literasi', order: 4, level: 'menantang',
    title: 'Membaca Kalimat', description: 'Membaca kalimat pendek kata demi kata.',
    objectives: ['Membaca kalimat 3 sampai 4 kata', 'Memahami isi kalimat'],
    methods: ['bertahap', 'multimodal', 'pengulangan'],
    illustration: { symbol: '📝', alt: 'Kertas bertulisan' },
    explanation: ['Kalimat adalah beberapa kata yang punya arti.', 'Kalimat dimulai dengan huruf besar dan diakhiri titik.', 'Sentuh setiap kata untuk membacanya satu per satu.'],
    activity: {
      type: 'sentences', sentences: [
        { text: 'Ani makan apel.', symbol: '🍎' }, { text: 'Budi minum susu.', symbol: '🥛' },
        { text: 'Kucing tidur di kursi.', symbol: '🐈' }, { text: 'Ibu membaca buku.', symbol: '📖' },
      ],
    },
    practice: [
      { prompt: '"Ani makan apel." Apa yang dimakan Ani?', options: ['Apel', 'Roti', 'Nasi'], answer: 'Apel' },
      { prompt: '"Kucing tidur di kursi." Di mana kucing tidur?', options: ['Di meja', 'Di kursi', 'Di lantai'], answer: 'Di kursi' },
      { prompt: '"Budi minum susu." Siapa yang minum?', options: ['Ibu', 'Ani', 'Budi'], answer: 'Budi' },
    ],
  },
  {
    id: 'benda-kata', category: 'literasi', order: 5, level: 'sedang',
    title: 'Mengenal Benda Melalui Kata', description: 'Membaca nama benda, lalu menemukan gambarnya.',
    objectives: ['Membaca nama benda', 'Menunjuk benda yang sesuai dengan kata'],
    methods: ['praktik', 'interaktif', 'visual'],
    illustration: { symbol: '🔍', alt: 'Kaca pembesar' },
    explanation: ['Setiap benda punya nama.', 'Baca kata, lalu cari gambarnya.', 'Kalau sulit, tekan tombol suara.'],
    activity: {
      type: 'instructions',
      choices: [
        { id: 'gelas', symbol: '🥛', label: 'gelas' }, { id: 'sendok', symbol: '🥄', label: 'sendok' },
        { id: 'tas', symbol: '🎒', label: 'tas' }, { id: 'pensil', symbol: '✏️', label: 'pensil' },
      ],
      tasks: [
        { text: 'Sentuh gambar: tas', target: 'tas' }, { text: 'Sentuh gambar: pensil', target: 'pensil' },
        { text: 'Sentuh gambar: gelas', target: 'gelas' }, { text: 'Sentuh gambar: sendok', target: 'sendok' },
      ],
    },
    practice: [
      { prompt: 'Kita menulis dengan …', symbol: '✏️', options: ['pensil', 'sendok', 'gelas'], answer: 'pensil' },
      { prompt: 'Buku dibawa ke sekolah di dalam …', symbol: '🎒', options: ['tas', 'gelas', 'piring'], answer: 'tas' },
    ],
  },
];
