import type { Material } from './types';

export const KOMUNIKASI: Material[] = [
  {
    id: 'kartu-komunikasi', category: 'komunikasi', order: 1, level: 'mudah',
    title: 'Kartu Komunikasi', description: 'Memakai kartu gambar untuk menyampaikan kebutuhan dan perasaan.',
    objectives: ['Memilih kartu untuk menyampaikan kebutuhan', 'Menggabungkan kartu menjadi pesan'],
    methods: ['visual', 'praktik', 'multimodal'],
    illustration: { symbol: '🗂️', alt: 'Kartu-kartu' },
    explanation: ['Kartu bisa membantu kita bercerita.', 'Pilih kartu, lalu tekan Bacakan.', 'Kamu tetap boleh bicara, berisyarat, atau menunjuk.'],
    activity: { type: 'link', route: 'komunikasi', label: 'Buka Ruang Komunikasi', text: 'Pilih kartu Kebutuhan, Perasaan, atau Aktivitas, lalu susun menjadi pesan.', symbol: '💬' },
    practice: [
      { prompt: 'Kalau haus, kartu apa yang dipilih?', options: ['Saya ingin minum', 'Saya ingin pulang', 'Saya senang'], answer: 'Saya ingin minum' },
      { prompt: 'Kalau butuh bantuan, kartu apa yang dipilih?', options: ['Saya membutuhkan bantuan', 'Saya ingin bermain', 'Saya tenang'], answer: 'Saya membutuhkan bantuan' },
    ],
  },
  {
    id: 'kosakata', category: 'komunikasi', order: 2, level: 'mudah',
    title: 'Mengenal Kosakata', description: 'Kata-kata penting untuk berkomunikasi setiap hari.',
    objectives: ['Mengenal kata ya, tidak, tolong, terima kasih', 'Memakai kata sesuai situasi'],
    methods: ['visual', 'pengulangan', 'multimodal'],
    illustration: { symbol: '🗣️', alt: 'Orang berbicara' },
    explanation: ['Beberapa kata sangat berguna setiap hari.', 'Dengarkan, lihat, lalu tirukan dengan caramu sendiri.'],
    activity: {
      type: 'cards', items: [
        { symbol: '✅', label: 'Ya', caption: 'Saat setuju' }, { symbol: '✋', label: 'Tidak', caption: 'Saat tidak mau. Itu boleh.' },
        { symbol: '🙏', label: 'Tolong', caption: 'Saat meminta bantuan' }, { symbol: '💛', label: 'Terima kasih', caption: 'Saat dibantu' },
        { symbol: '👋', label: 'Halo', caption: 'Saat bertemu' }, { symbol: '⏸️', label: 'Berhenti', caption: 'Saat ingin jeda' },
      ],
    },
    practice: [
      { prompt: 'Teman meminjamkan pensil. Kita bilang …', options: ['Terima kasih', 'Tidak', 'Berhenti'], answer: 'Terima kasih' },
      { prompt: 'Kita tidak mau. Kita boleh bilang …', options: ['Tidak', 'Halo', 'Tolong'], answer: 'Tidak' },
    ],
  },
  {
    id: 'instruksi', category: 'komunikasi', order: 3, level: 'sedang',
    title: 'Memahami Instruksi Sederhana', description: 'Mendengar atau membaca instruksi, lalu melakukannya.',
    objectives: ['Mengikuti instruksi satu langkah', 'Mengenal kata kerja sederhana'],
    methods: ['praktik', 'bertahap', 'multimodal'],
    illustration: { symbol: '👂', alt: 'Telinga' },
    explanation: ['Instruksi memberi tahu kita apa yang harus dilakukan.', 'Baca atau dengarkan sampai selesai, lalu lakukan.', 'Boleh minta instruksinya diulang.'],
    activity: {
      type: 'instructions',
      choices: [
        { id: 'duduk', symbol: '🪑', label: 'Duduk' }, { id: 'tulis', symbol: '✍️', label: 'Menulis' },
        { id: 'dengar', symbol: '👂', label: 'Mendengarkan' }, { id: 'baca', symbol: '📖', label: 'Membaca' },
      ],
      tasks: [
        { text: 'Guru berkata: "Silakan duduk." Pilih gambarnya.', target: 'duduk' },
        { text: 'Guru berkata: "Buka bukumu dan baca." Pilih gambarnya.', target: 'baca' },
        { text: 'Guru berkata: "Tulis namamu." Pilih gambarnya.', target: 'tulis' },
        { text: 'Guru berkata: "Dengarkan cerita ini." Pilih gambarnya.', target: 'dengar' },
      ],
    },
    practice: [
      { prompt: '"Silakan duduk" artinya kita …', options: ['Duduk', 'Berlari', 'Tidur'], answer: 'Duduk' },
      { prompt: 'Kalau belum paham instruksi, kita boleh …', options: ['Minta diulang', 'Diam saja', 'Pergi'], answer: 'Minta diulang' },
    ],
  },
  {
    id: 'pilihan-visual', category: 'komunikasi', order: 4, level: 'mudah',
    title: 'Pilihan Visual', description: 'Menyampaikan keinginan dengan memilih gambar.',
    objectives: ['Memilih di antara dua atau tiga pilihan', 'Menyampaikan keinginan sendiri'],
    methods: ['visual', 'interaktif', 'praktik'],
    illustration: { symbol: '👉', alt: 'Tangan menunjuk' },
    explanation: ['Kamu boleh memilih apa yang kamu suka.', 'Tidak ada pilihan yang salah.', 'Pilihanmu akan dibacakan.'],
    activity: {
      type: 'choices', prompt: 'Kamu mau yang mana?',
      situations: [
        { scene: '🥤', text: 'Mau minum apa?', options: [{ label: 'Air putih', symbol: '💧', feedback: 'Kamu memilih air putih.' }, { label: 'Susu', symbol: '🥛', feedback: 'Kamu memilih susu.' }, { label: 'Jus', symbol: '🧃', feedback: 'Kamu memilih jus.' }] },
        { scene: '🎨', text: 'Mau bermain apa?', options: [{ label: 'Menggambar', symbol: '🖍️', feedback: 'Kamu memilih menggambar.' }, { label: 'Balok', symbol: '🧱', feedback: 'Kamu memilih bermain balok.' }, { label: 'Bola', symbol: '⚽', feedback: 'Kamu memilih bermain bola.' }] },
        { scene: '🎵', text: 'Mau suasana seperti apa?', options: [{ label: 'Tenang', symbol: '🤫', feedback: 'Kamu memilih suasana tenang.' }, { label: 'Musik', symbol: '🎶', feedback: 'Kamu memilih mendengar musik.' }] },
      ],
    },
    practice: [
      { prompt: 'Saat memilih minuman kesukaan, apakah ada jawaban yang salah?', options: ['Tidak ada, semua pilihan boleh', 'Ada'], answer: 'Tidak ada, semua pilihan boleh' },
    ],
  },
];
