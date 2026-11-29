export type Difficulty = 'mudah' | 'sedang' | 'menantang';

export const DIFFICULTIES: { id: Difficulty; label: string; hint: string }[] = [
  { id: 'mudah', label: 'Mudah', hint: 'Sedikit pilihan, langkah pendek' },
  { id: 'sedang', label: 'Sedang', hint: 'Pilihan lebih banyak' },
  { id: 'menantang', label: 'Menantang', hint: 'Untuk yang sudah siap' },
];

export type Tint = 'sky' | 'mint' | 'sun' | 'lilac' | 'peach';

/** One thing to learn: a picture, a word, and an optional sentence. */
export interface LessonItem {
  id: string;
  symbol: string; // pictogram (emoji for the prototype; swap for an AAC symbol set later)
  title: string;
  caption?: string;
  /** Extra sentence read aloud and shown for "sedang" and "menantang". */
  detail?: string;
  level: Difficulty; // lowest level at which the item appears
  /** Optional colour swatch (for colours) */
  swatch?: string;
  /** Optional shape key (for shapes) */
  shape?: 'lingkaran' | 'persegi' | 'segitiga' | 'bintang' | 'hati' | 'persegi-panjang';
}

export interface Category {
  id: string;
  route: string; // hash name
  title: string;
  short: string;
  description: string;
  symbol: string;
  tint: Tint;
  kind: 'letters' | 'numbers' | 'cards';
  howTo: string; // short instruction shown at top of the module
}
