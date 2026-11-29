import type { Tint } from './types';

export interface GameInfo {
  id: string;
  route: string;
  title: string;
  description: string;
  symbol: string;
  tint: Tint;
  skill: string;
}

export const GAMES: GameInfo[] = [
  { id: 'cocok', route: 'bermain-cocok', title: 'Cocokkan Gambar', description: 'Pilih kata yang cocok dengan gambar.', symbol: '🧩', tint: 'sky', skill: 'Kosakata & membaca' },
  { id: 'angka', route: 'bermain-angka', title: 'Hitung Bersama', description: 'Hitung bendanya, lalu pilih angkanya.', symbol: '🔢', tint: 'sun', skill: 'Berhitung' },
  { id: 'warna', route: 'bermain-warna', title: 'Cari Warna', description: 'Temukan benda dengan warna yang diminta.', symbol: '🎨', tint: 'peach', skill: 'Mengenal warna' },
  { id: 'urutan', route: 'bermain-urutan', title: 'Urutkan Kegiatan', description: 'Susun langkah kegiatan sehari-hari.', symbol: '🪜', tint: 'mint', skill: 'Urutan & kemandirian' },
  { id: 'puzzle', route: 'bermain-puzzle', title: 'Puzzle Sederhana', description: 'Tukar kepingan sampai gambarnya utuh.', symbol: '🖼️', tint: 'lilac', skill: 'Visual & motorik' },
];

/** Picture-word pairs for the matching game. */
export const MATCH_ITEMS = [
  { symbol: '🐱', word: 'Kucing' }, { symbol: '🍎', word: 'Apel' }, { symbol: '⚽', word: 'Bola' },
  { symbol: '🚗', word: 'Mobil' }, { symbol: '🏠', word: 'Rumah' }, { symbol: '🐟', word: 'Ikan' },
  { symbol: '🌳', word: 'Pohon' }, { symbol: '📖', word: 'Buku' }, { symbol: '🍌', word: 'Pisang' },
  { symbol: '👟', word: 'Sepatu' }, { symbol: '🌞', word: 'Matahari' }, { symbol: '🐘', word: 'Gajah' },
];

/** Colours used in the colour game. Each has a pattern too, so colour is never the only cue. */
export const COLOR_ITEMS = [
  { id: 'merah', name: 'Merah', hex: '#D7263D', things: ['🍎', '🍓', '🌹'] },
  { id: 'kuning', name: 'Kuning', hex: '#F4E11B', things: ['🍌', '🌻', '🐥'] },
  { id: 'biru', name: 'Biru', hex: '#1F5BD8', things: ['🫐', '🐳', '💙'] },
  { id: 'hijau', name: 'Hijau', hex: '#2E9E5B', things: ['🥦', '🐸', '🍀'] },
  { id: 'oranye', name: 'Oranye', hex: '#F28C28', things: ['🍊', '🥕', '🎃'] },
  { id: 'ungu', name: 'Ungu', hex: '#7B4FC9', things: ['🍇', '🍆', '💜'] },
];

/** Daily routines for the sequencing game. */
export const SEQUENCES = [
  {
    id: 'cuci-tangan', title: 'Mencuci tangan',
    steps: [
      { symbol: '🚰', label: 'Basahi tangan' },
      { symbol: '🧼', label: 'Pakai sabun' },
      { symbol: '💧', label: 'Bilas' },
      { symbol: '🧻', label: 'Keringkan' },
    ],
  },
  {
    id: 'pagi', title: 'Bangun pagi',
    steps: [
      { symbol: '⏰', label: 'Bangun tidur' },
      { symbol: '🪥', label: 'Sikat gigi' },
      { symbol: '🚿', label: 'Mandi' },
      { symbol: '👕', label: 'Pakai baju' },
      { symbol: '🍳', label: 'Sarapan' },
    ],
  },
  {
    id: 'tanam', title: 'Menanam bunga',
    steps: [
      { symbol: '🕳️', label: 'Gali tanah' },
      { symbol: '🌱', label: 'Masukkan bibit' },
      { symbol: '🚿', label: 'Siram air' },
      { symbol: '🌷', label: 'Bunga tumbuh' },
    ],
  },
];

/** Scenes for the puzzle game (drawn in components/PuzzleScenes.tsx). */
export const PUZZLE_SCENES = [
  { id: 'rumah', title: 'Rumah di bawah matahari' },
  { id: 'laut', title: 'Perahu di laut' },
] as const;
export type PuzzleSceneId = (typeof PUZZLE_SCENES)[number]['id'];
