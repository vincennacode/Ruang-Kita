import type { ReactNode } from 'react';
import { Check, CircleHelp } from 'lucide-react';
import { AAC_GROUPS, buildMessage, type AacCard } from '../../data/aacCards';
import { compute, f, OP_INFO } from '../../lib/math';
import { itemResults, isStoredFile } from '../grading';
import type { Answers, Assignment } from '../types';
import { FileLink } from './FileInput';
import { FEELINGS } from '../../data/icebreaking';

const ALL_CARDS: AacCard[] = AAC_GROUPS.flatMap((g) => g.cards);

function Mark({ correct, show }: { correct: boolean | null; show: boolean }) {
  if (!show || correct === null) return null;
  return correct
    ? <span className="inline-flex items-center gap-1 rounded-full bg-good-bg px-2.5 py-0.5 text-sm font-semibold text-good"><Check className="h-4 w-4" aria-hidden="true" /> Tepat</span>
    : <span className="inline-flex items-center gap-1 rounded-full bg-hint-bg px-2.5 py-0.5 text-sm font-semibold text-hint"><CircleHelp className="h-4 w-4" aria-hidden="true" /> Perlu dilatih lagi</span>;
}

/**
 * Read-only view of a student's answers. `audience` controls wording: teachers see the key,
 * students see gentle labels ("Perlu dilatih lagi", never "Salah").
 */
export function AnswerReview({ a, answers, showCorrectness, audience }: { a: Assignment; answers: Answers; showCorrectness: boolean; audience: 'guru' | 'siswa' }) {
  const res = Object.fromEntries(itemResults(a, answers).map((r) => [r.id, r.correct]));
  const c = a.content;
  const empty = <span className="italic text-muted">belum dijawab</span>;
  const row = (key: string, n: number, prompt: ReactNode, answer: ReactNode, extra?: ReactNode) => (
    <li key={key} className="flex flex-col gap-1 rounded-2xl border-2 border-line bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2"><p className="font-semibold">{n}. {prompt}</p><Mark correct={res[key] ?? null} show={showCorrectness} /></div>
      <p><span className="text-muted">Jawaban: </span><span className="font-semibold">{answer}</span></p>
      {extra}
    </li>
  );

  switch (c.type) {
    case 'pilihan-ganda':
      return <ol className="flex flex-col gap-3">{c.questions.map((q, i) => row(q.id, i + 1, <>{q.symbol && <span aria-hidden="true">{q.symbol} </span>}{q.prompt}</>,
        q.options.find((o) => o.id === answers[q.id])?.text ?? empty,
        <>{(audience === 'guru' || showCorrectness) && <p className="text-sm text-muted">Kunci: {q.options.find((o) => o.id === q.correctId)?.text}. {q.feedback}</p>}</>))}</ol>;
    case 'gambar':
      return <ol className="flex flex-col gap-3">{c.items.map((q, i) => { const o = q.options.find((x) => x.id === answers[q.id]); return row(q.id, i + 1, q.prompt, o ? <><span aria-hidden="true">{o.symbol} </span>{o.label}</> : empty,
        audience === 'guru' ? <p className="text-sm text-muted">Kunci: {q.options.find((x) => x.id === q.correctId)?.label}</p> : null); })}</ol>;
    case 'kalibataku':
      return <ol className="flex flex-col gap-3">{c.problems.map((p, i) => { const r = compute(p.a, p.op, p.b); return row(p.id, i + 1, `${f(p.a)} ${OP_INFO[p.op].symbol} ${f(p.b)}`, String(answers[p.id] ?? '') || empty,
        (audience === 'guru' || showCorrectness) && r.ok ? <p className="text-sm text-muted">Hasil yang tepat: {f(r.value)}</p> : null); })}</ol>;
    case 'mencocokkan': {
      const pairs = (answers.pairs as Record<string, string>) ?? {};
      return <ol className="flex flex-col gap-3">{c.pairs.map((p, i) => row(p.id, i + 1, <><span aria-hidden="true">{p.left}</span><span className="sr-only">{p.left}</span> dipasangkan dengan …</>,
        c.pairs.find((x) => x.id === pairs[p.id])?.right ?? empty, audience === 'guru' ? <p className="text-sm text-muted">Pasangan tepat: {p.right}</p> : null))}</ol>;
    }
    case 'jawaban-singkat':
      return <ol className="flex flex-col gap-3">{c.questions.map((q, i) => row(q.id, i + 1, q.prompt, String(answers[q.id] ?? '') || empty,
        audience === 'guru' ? <p className="text-sm text-muted">Contoh jawaban: {q.example} · Rubrik: {q.rubric}</p> : null))}</ol>;
    case 'upload':
      return <div className="rounded-2xl border-2 border-line p-4">{isStoredFile(answers.file) ? <FileLink file={answers.file} /> : empty}{answers.note ? <p className="mt-2">Catatan: {String(answers.note)}</p> : null}</div>;
    case 'interaktif': {
      const feel = FEELINGS.find((x) => x.id === answers.reflection);
      return (
        <div className="flex flex-col gap-2 rounded-2xl border-2 border-line p-4">
          <p><span className="text-muted">Aktivitas: </span><span className="font-semibold">{c.activityLabel}</span> · {answers.done ? 'sudah dilakukan' : 'belum ditandai selesai'}</p>
          <p><span className="text-muted">{c.reflection} </span><span className="font-semibold">{feel ? `${feel.symbol} ${feel.label}` : '—'}</span></p>
          {answers.note ? <p>Catatan: {String(answers.note)}</p> : null}
        </div>
      );
    }
    case 'kartu-komunikasi': {
      const cards = ((answers.message as string[]) ?? []).map((id) => ALL_CARDS.find((x) => x.id === id)).filter(Boolean) as AacCard[];
      return (
        <div className="rounded-2xl border-2 border-line p-4">
          {cards.length ? <><ul className="mb-2 flex flex-wrap gap-2">{cards.map((k) => <li key={k.id} className="rounded-xl bg-sky px-3 py-1"><span aria-hidden="true">{k.symbol} </span>{k.label}</li>)}</ul><p className="font-display text-xl font-semibold">“{buildMessage(cards)}”</p></> : empty}
        </div>
      );
    }
  }
}

