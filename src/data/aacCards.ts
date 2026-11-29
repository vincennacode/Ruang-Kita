import type { Tint } from './types';

export interface AacCard {
  id: string;
  symbol: string;
  label: string; // full sentence shown on the card
  speech: string; // what is read aloud
  /** Short form used when several cards are combined into one message. */
  phrase: string;
}

export interface AacGroup {
  id: 'kebutuhan' | 'perasaan' | 'aktivitas';
  title: string;
  tint: Tint;
  cards: AacCard[];
}

const card = (id: string, symbol: string, label: string, phrase: string): AacCard => ({ id, symbol, label, speech: label, phrase });

export const AAC_GROUPS: AacGroup[] = [
  {
    id: 'kebutuhan', title: 'Kebutuhan', tint: 'sky',
    cards: [
      card('minum', '🥤', 'Saya ingin minum', 'ingin minum'),
      card('makan', '🍚', 'Saya ingin makan', 'ingin makan'),
      card('toilet', '🚻', 'Saya ingin ke toilet', 'ingin ke toilet'),
      card('istirahat', '🛏️', 'Saya ingin istirahat', 'ingin istirahat'),
      card('bantuan', '🙋', 'Saya membutuhkan bantuan', 'membutuhkan bantuan'),
    ],
  },
  {
    id: 'perasaan', title: 'Perasaan', tint: 'sun',
    cards: [
      card('senang', '😊', 'Saya senang', 'senang'),
      card('sedih', '😢', 'Saya sedih', 'sedih'),
      card('tidak-nyaman', '😣', 'Saya tidak nyaman', 'tidak nyaman'),
      card('takut', '😨', 'Saya takut', 'takut'),
      card('tenang', '😌', 'Saya tenang', 'tenang'),
    ],
  },
  {
    id: 'aktivitas', title: 'Aktivitas', tint: 'mint',
    cards: [
      card('belajar', '📚', 'Saya ingin belajar', 'ingin belajar'),
      card('bermain', '🧸', 'Saya ingin bermain', 'ingin bermain'),
      card('pulang', '🏡', 'Saya ingin pulang', 'ingin pulang'),
      card('membaca', '📖', 'Saya ingin membaca', 'ingin membaca'),
    ],
  },
];

/** Joins selected cards into one natural sentence: "Saya sedih dan ingin pulang." */
export function buildMessage(cards: AacCard[]): string {
  if (cards.length === 0) return '';
  if (cards.length === 1) return cards[0].label + '.';
  const parts = cards.map((c) => c.phrase);
  const last = parts.pop();
  return `Saya ${parts.join(', ')} dan ${last}.`;
}
