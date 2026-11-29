import type { MateriCategory } from './types';

export const MATERI_CATEGORIES: MateriCategory[] = [
  { id: 'literasi', title: 'Literasi', description: 'Huruf, suku kata, kata, dan kalimat.', symbol: '🔤', tint: 'sky' },
  { id: 'numerasi', title: 'Numerasi', description: 'Angka, menghitung, dan Kalibataku.', symbol: '🔢', tint: 'sun' },
  { id: 'lingkungan', title: 'Lingkungan & Sehari-hari', description: 'Rumah, sekolah, transportasi, dan keselamatan.', symbol: '🏡', tint: 'mint' },
  { id: 'komunikasi', title: 'Komunikasi', description: 'Kosakata, instruksi, dan pilihan visual.', symbol: '💬', tint: 'lilac' },
  { id: 'keterampilan', title: 'Keterampilan Hidup', description: 'Kebersihan, rutinitas, dan situasi sosial.', symbol: '🧼', tint: 'peach' },
];
