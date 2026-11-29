import type { Difficulty, Tint } from '../types';
import type { Op } from '../../lib/math';

/**
 * Content model for Ruang Materi. Everything a lesson needs is plain data, so it can come
 * from a CMS or API later. Activities are a tagged union: add a new `type` plus a renderer
 * in pages/materi/activities to support a new format.
 */
export type MateriCategoryId = 'literasi' | 'numerasi' | 'lingkungan' | 'komunikasi' | 'keterampilan';

export type Method = 'visual' | 'pengulangan' | 'praktik' | 'interaktif' | 'bertahap' | 'multimodal';
export const METHOD_LABEL: Record<Method, string> = {
  visual: 'Belajar visual',
  pengulangan: 'Pengulangan',
  praktik: 'Belajar sambil melakukan',
  interaktif: 'Interaktif',
  bertahap: 'Langkah demi langkah',
  multimodal: 'Multimodal (lihat, dengar, sentuh)',
};

export interface Pic { symbol: string; label: string; caption?: string }

export type Activity =
  | { type: 'cards'; intro?: string; items: Pic[] }
  | { type: 'module'; module: 'letters' | 'numbers' }
  | { type: 'syllables'; words: { word: string; parts: string[]; symbol: string }[] }
  | { type: 'sentences'; sentences: { text: string; symbol: string }[] }
  | { type: 'arithmetic'; op: Op; examples: [number, number][] }
  | { type: 'sequence'; title: string; steps: Pic[] }
  | { type: 'sort'; prompt: string; bins: { id: string; label: string; symbol: string }[]; items: (Pic & { bin: string })[] }
  | { type: 'instructions'; choices: (Pic & { id: string })[]; tasks: { text: string; target: string }[] }
  | { type: 'choices'; prompt: string; situations: { scene: string; text: string; options: { label: string; symbol: string; feedback: string }[] }[] }
  | { type: 'link'; route: string; label: string; text: string; symbol: string };

export const ACTIVITY_LABEL: Record<Activity['type'], string> = {
  cards: 'Kartu bergambar', module: 'Modul interaktif', syllables: 'Menyusun suku kata', sentences: 'Membaca kalimat',
  arithmetic: 'Visualisasi hitung', sequence: 'Menyusun urutan', sort: 'Mengelompokkan', instructions: 'Mengikuti instruksi',
  choices: 'Pilihan situasi', link: 'Ruang terhubung',
};

export interface PracticeQuestion { prompt: string; symbol?: string; options: string[]; answer: string; hint?: string }

export interface Media {
  /** Text read aloud with speech synthesis (always available). */
  narration?: string;
  /** Optional recorded audio file. */
  audio?: { src: string; transcript: string };
  /** Optional video. Captions (WebVTT) are required so Deaf learners get the same content. */
  video?: { src: string; captions: string; title: string; poster?: string };
  /** Optional image URL (otherwise `illustration.symbol` is used). */
  image?: { src: string; alt: string };
}

export interface Material {
  id: string; // unique, used in the URL
  category: MateriCategoryId;
  order: number;
  title: string;
  description: string;
  objectives: string[];
  level: Difficulty;
  methods: Method[];
  illustration: { symbol: string; alt: string };
  explanation: string[];
  media?: Media;
  activity: Activity;
  practice?: PracticeQuestion[];
  custom?: boolean; // created in Ruang Pendamping
}

export interface MateriCategory { id: MateriCategoryId; title: string; description: string; symbol: string; tint: Tint }
