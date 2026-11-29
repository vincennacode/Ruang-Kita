import type { Difficulty } from '../../data/types';

/** Number of answer choices: fewer in simple mode so the screen stays calm. */
export function optionCount(level: Difficulty, simple: boolean): number {
  const n = level === 'mudah' ? 2 : level === 'sedang' ? 3 : 4;
  return simple ? Math.min(n, 2) : n;
}

export function roundCount(level: Difficulty): number {
  return level === 'mudah' ? 3 : level === 'sedang' ? 4 : 5;
}

export const PRAISE = ['Hebat!', 'Pintar!', 'Bagus sekali!', 'Kamu berhasil!', 'Luar biasa!'];
export const GENTLE = 'Hampir! Coba pilih yang lain, pelan-pelan saja.';
