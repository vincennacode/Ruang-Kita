import { compute } from '../lib/math';
import type { Answers, Assignment, StoredFile } from './types';

export interface ItemResult { id: string; correct: boolean | null } // null = needs teacher review

/** Per-item correctness. Open-ended types return null so the teacher reviews them. */
export function itemResults(a: Assignment, ans: Answers): ItemResult[] {
  const c = a.content;
  switch (c.type) {
    case 'pilihan-ganda': return c.questions.map((q) => ({ id: q.id, correct: ans[q.id] === q.correctId }));
    case 'gambar': return c.items.map((q) => ({ id: q.id, correct: ans[q.id] === q.correctId }));
    case 'mencocokkan': {
      const pairs = (ans.pairs as Record<string, string> | undefined) ?? {};
      return c.pairs.map((p) => ({ id: p.id, correct: pairs[p.id] === p.id }));
    }
    case 'kalibataku': return c.problems.map((p) => {
      const r = compute(p.a, p.op, p.b);
      const given = Number(String(ans[p.id] ?? '').replace(',', '.'));
      return { id: p.id, correct: r.ok && String(ans[p.id] ?? '').trim() !== '' && Math.abs(given - r.value) < 1e-9 };
    });
    case 'jawaban-singkat': return c.questions.map((q) => ({ id: q.id, correct: null }));
    default: return [{ id: 'main', correct: null }];
  }
}

export function autoScore(a: Assignment, ans: Answers): { correct: number; total: number } | undefined {
  const r = itemResults(a, ans);
  if (r.some((x) => x.correct === null)) return undefined;
  return { correct: r.filter((x) => x.correct).length, total: r.length };
}

/** How many items exist and how many have an answer, for the progress bar. */
export function answerProgress(a: Assignment, ans: Answers): { answered: number; total: number } {
  const c = a.content;
  const has = (v: unknown) => v !== undefined && v !== null && String(v).trim() !== '';
  switch (c.type) {
    case 'pilihan-ganda': case 'jawaban-singkat': return { answered: c.questions.filter((q) => has(ans[q.id])).length, total: c.questions.length };
    case 'gambar': return { answered: c.items.filter((q) => has(ans[q.id])).length, total: c.items.length };
    case 'kalibataku': return { answered: c.problems.filter((q) => has(ans[q.id])).length, total: c.problems.length };
    case 'mencocokkan': return { answered: Object.keys((ans.pairs as object) ?? {}).length, total: c.pairs.length };
    case 'upload': return { answered: ans.file ? 1 : 0, total: 1 };
    case 'interaktif': return { answered: ans.done ? 1 : 0, total: 1 };
    case 'kartu-komunikasi': return { answered: ((ans.message as string[]) ?? []).length >= c.minCards ? 1 : 0, total: 1 };
  }
}

export const isStoredFile = (v: unknown): v is StoredFile => !!v && typeof v === 'object' && 'name' in (v as object);
