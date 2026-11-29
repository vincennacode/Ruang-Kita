import type { Material } from './types';

export const KETERAMPILAN: Material[] = [
  {
    id: 'kegiatan-harian', category: 'keterampilan', order: 1, level: 'mudah',
    title: 'Mengenal Kegiatan Sehari-hari', description: 'Kegiatan yang kita lakukan dari pagi sampai malam.',
    objectives: ['Menyebut kegiatan sehari-hari', 'Mengenal waktu pagi, siang, dan malam'],
    methods: ['visual', 'pengulangan', 'multimodal'],
    illustration: { symbol: '📅', alt: 'Kalender' },
    explanation: ['Setiap hari kita melakukan banyak kegiatan.', 'Pagi bangun dan sekolah, siang makan, malam tidur.'],
    activity: {
      type: 'cards', items: [
        { symbol: '🌅', label: 'Bangun pagi', caption: 'Pagi hari' }, { symbol: '🏫', label: 'Berangkat sekolah', caption: 'Pagi hari' },
        { symbol: '🍱', label: 'Makan siang', caption: 'Siang hari' }, { symbol: '🧸', label: 'Bermain', caption: 'Sore hari' },
        { symbol: '🛁', label: 'Mandi sore', caption: 'Sore hari' }, { symbol: '🌙', label: 'Tidur', caption: 'Malam hari' },
      ],
    },
    practice: [
      { prompt: 'Kita tidur pada …', symbol: '🌙', options: ['Malam hari', 'Pagi hari', 'Siang hari'], answer: 'Malam hari' },
      { prompt: 'Setelah bangun pagi, kita …', options: ['Mandi dan bersiap', 'Tidur lagi', 'Makan malam'], answer: 'Mandi dan bersiap' },
    ],
  },
  {
    id: 'kebersihan', category: 'keterampilan', order: 2, level: 'mudah',
    title: 'Mengenal Kebersihan Diri', description: 'Langkah mencuci tangan dengan benar.',
    objectives: ['Mengurutkan langkah mencuci tangan', 'Tahu kapan perlu mencuci tangan'],
    methods: ['bertahap', 'praktik', 'visual'],
    illustration: { symbol: '🧼', alt: 'Sabun' },
    explanation: ['Tangan bisa membawa kuman.', 'Cuci tangan sebelum makan dan setelah dari toilet.', 'Ikuti langkahnya satu per satu.'],
    activity: {
      type: 'sequence', title: 'Mencuci tangan',
      steps: [
        { symbol: '🚰', label: 'Basahi tangan' }, { symbol: '🧼', label: 'Pakai sabun' },
        { symbol: '👐', label: 'Gosok sela jari' }, { symbol: '💧', label: 'Bilas' }, { symbol: '🧻', label: 'Keringkan' },
      ],
    },
    practice: [
      { prompt: 'Kapan kita mencuci tangan?', options: ['Sebelum makan', 'Saat tidur', 'Saat menonton'], answer: 'Sebelum makan' },
      { prompt: 'Setelah memakai sabun, kita …', options: ['Gosok tangan', 'Langsung makan', 'Keringkan'], answer: 'Gosok tangan' },
    ],
  },
  {
    id: 'rutinitas', category: 'keterampilan', order: 3, level: 'sedang',
    title: 'Mengenal Rutinitas', description: 'Menyusun rutinitas pagi sebelum sekolah.',
    objectives: ['Mengurutkan kegiatan pagi', 'Memahami bahwa rutinitas membantu kita siap'],
    methods: ['bertahap', 'praktik', 'pengulangan'],
    illustration: { symbol: '⏰', alt: 'Jam weker' },
    explanation: ['Rutinitas adalah kegiatan yang urutannya sama setiap hari.', 'Rutinitas membuat kita tahu apa yang akan terjadi.', 'Jadwal bergambar bisa membantu.'],
    activity: {
      type: 'sequence', title: 'Rutinitas pagi',
      steps: [
        { symbol: '⏰', label: 'Bangun tidur' }, { symbol: '🪥', label: 'Sikat gigi' }, { symbol: '🚿', label: 'Mandi' },
        { symbol: '👕', label: 'Pakai seragam' }, { symbol: '🍳', label: 'Sarapan' }, { symbol: '🎒', label: 'Berangkat sekolah' },
      ],
    },
    practice: [
      { prompt: 'Sebelum berangkat sekolah, kita …', options: ['Sarapan', 'Tidur', 'Makan malam'], answer: 'Sarapan' },
    ],
  },
  {
    id: 'benda-harian', category: 'keterampilan', order: 4, level: 'mudah',
    title: 'Mengenal Benda Sehari-hari', description: 'Benda untuk mandi, makan, dan berpakaian.',
    objectives: ['Menyebut kegunaan benda', 'Mengelompokkan benda menurut kegunaannya'],
    methods: ['praktik', 'interaktif', 'visual'],
    illustration: { symbol: '🪥', alt: 'Sikat gigi' },
    explanation: ['Setiap benda punya kegunaan.', 'Handuk untuk mengeringkan badan, sendok untuk makan.'],
    activity: {
      type: 'sort', prompt: 'Benda ini dipakai untuk apa?',
      bins: [{ id: 'mandi', label: 'Mandi', symbol: '🛁' }, { id: 'makan', label: 'Makan', symbol: '🍽️' }, { id: 'pakaian', label: 'Berpakaian', symbol: '👕' }],
      items: [
        { symbol: '🧴', label: 'Sampo', bin: 'mandi' }, { symbol: '🥄', label: 'Sendok', bin: 'makan' }, { symbol: '👟', label: 'Sepatu', bin: 'pakaian' },
        { symbol: '🧽', label: 'Spons', bin: 'mandi' }, { symbol: '🥣', label: 'Mangkuk', bin: 'makan' }, { symbol: '🧦', label: 'Kaus kaki', bin: 'pakaian' },
      ],
    },
    practice: [
      { prompt: 'Sampo dipakai untuk …', symbol: '🧴', options: ['Mandi', 'Makan', 'Menulis'], answer: 'Mandi' },
    ],
  },
  {
    id: 'situasi-sosial', category: 'keterampilan', order: 5, level: 'menantang',
    title: 'Mengenal Situasi Sosial', description: 'Beberapa cara menanggapi situasi bersama orang lain.',
    objectives: ['Mengenal beberapa pilihan respons', 'Tahu bahwa kita boleh menyampaikan batas dengan sopan'],
    methods: ['interaktif', 'visual', 'multimodal'],
    illustration: { symbol: '🤝', alt: 'Berjabat tangan' },
    explanation: [
      'Setiap orang bisa merespons dengan cara berbeda.',
      'Kamu boleh bilang "tidak" dengan sopan.',
      'Kamu boleh meminta waktu atau bantuan.',
    ],
    activity: {
      type: 'choices', prompt: 'Apa yang ingin kamu lakukan?',
      situations: [
        {
          scene: '⚽', text: 'Teman mengajakmu bermain bola. Kamu sedang ingin membaca.',
          options: [
            { label: 'Ikut bermain', symbol: '⚽', feedback: 'Boleh. Bermain bersama bisa menyenangkan.' },
            { label: '"Nanti ya, aku sedang membaca."', symbol: '📖', feedback: 'Bagus. Kamu menyampaikan keinginanmu dengan sopan.' },
            { label: 'Ajak teman membaca bersama', symbol: '🤝', feedback: 'Ide yang baik. Kalian bisa melakukan kegiatan bersama.' },
          ],
        },
        {
          scene: '🔊', text: 'Kelas terasa sangat ramai dan berisik.',
          options: [
            { label: 'Pakai penutup telinga', symbol: '🎧', feedback: 'Itu cara yang baik untuk merasa lebih nyaman.' },
            { label: 'Minta izin ke tempat tenang', symbol: '🙋', feedback: 'Bagus. Meminta istirahat itu boleh.' },
            { label: 'Kartu "Saya tidak nyaman"', symbol: '😣', feedback: 'Bagus. Gurumu jadi tahu perasaanmu.' },
          ],
        },
        {
          scene: '😢', text: 'Temanmu terlihat sedih.',
          options: [
            { label: 'Tanya "Kamu kenapa?"', symbol: '💬', feedback: 'Bertanya menunjukkan kamu peduli.' },
            { label: 'Duduk di dekatnya', symbol: '🪑', feedback: 'Ditemani bisa membuat teman merasa lebih baik.' },
            { label: 'Beri tahu guru', symbol: '🧑‍🏫', feedback: 'Guru bisa membantu temanmu.' },
          ],
        },
      ],
    },
    practice: [
      { prompt: 'Kalau tidak mau diajak, kita boleh …', options: ['Bilang "tidak" dengan sopan', 'Berteriak', 'Memukul'], answer: 'Bilang "tidak" dengan sopan' },
    ],
  },
];
