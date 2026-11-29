import { useState } from 'react';
import { ArrowRight, Eye, Undo2, Volume2 } from 'lucide-react';
import { Button, SpeakButton, Symbol } from '../../../components/ui';
import { AAC_GROUPS, buildMessage, type AacCard } from '../../../data/aacCards';
import { FEELINGS } from '../../../data/icebreaking';
import { explain, f, OP_INFO } from '../../../lib/math';
import { useSettings } from '../../../context/SettingsContext';
import { FileInput } from '../../../lms/components/FileInput';
import { isStoredFile } from '../../../lms/grading';
import { UPLOAD_KINDS, type Answers, type Assignment, type StoredFile } from '../../../lms/types';
import { href } from '../../../router';
import { StepByStep } from '../../kalibataku/ExplanationView';
import { applyKey, NumberPad } from '../../kalibataku/NumberPad';

export interface WorkerProps { a: Assignment; answers: Answers; set: (key: string, v: unknown) => void; index: number; readAloud: boolean }

const choiceCls = (sel: boolean) =>
  `rk-outline flex min-h-[88px] w-full items-center justify-center gap-3 rounded-3xl border-[3px] p-4 text-center font-display text-2xl font-semibold ${sel ? 'border-primary bg-sky ring-4 ring-[var(--accent)]' : 'border-line bg-surface hover:border-primary'}`;

function Prompt({ text, symbol, readAloud }: { text: string; symbol?: string; readAloud: boolean }) {
  return (
    <div className="flex items-center gap-4 rounded-blob bg-bg p-5">
      {symbol && <Symbol symbol={symbol} className="text-7xl" />}
      <h2 className="flex-1 font-display text-2xl font-semibold sm:text-3xl">{text}</h2>
      {readAloud && <SpeakButton text={text} size="lg" />}
    </div>
  );
}

export function McWorker({ a, answers, set, index, readAloud }: WorkerProps) {
  if (a.content.type !== 'pilihan-ganda') return null;
  const q = a.content.questions[index];
  return (
    <div className="flex flex-col gap-4">
      <Prompt text={q.prompt} symbol={q.symbol} readAloud={readAloud} />
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Pilihan jawaban">
        {q.options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={answers[q.id] === o.id} onClick={() => set(q.id, o.id)} className={choiceCls(answers[q.id] === o.id)}>
            {answers[q.id] === o.id && <span aria-hidden="true">✓</span>}{o.text}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted">Pilih satu. Kamu boleh mengganti pilihan sebelum mengumpulkan.</p>
    </div>
  );
}

export function PictureWorker({ a, answers, set, index, readAloud }: WorkerProps) {
  if (a.content.type !== 'gambar') return null;
  const q = a.content.items[index];
  return (
    <div className="flex flex-col gap-4">
      <Prompt text={q.prompt} readAloud={readAloud} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Pilih gambar">
        {q.options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={answers[q.id] === o.id} onClick={() => set(q.id, o.id)} className={`${choiceCls(answers[q.id] === o.id)} min-h-[150px] flex-col`}>
            <Symbol symbol={o.symbol} className="text-6xl" /><span className="text-lg">{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ShortWorker({ a, answers, set, index, readAloud }: WorkerProps) {
  if (a.content.type !== 'jawaban-singkat') return null;
  const q = a.content.questions[index];
  return (
    <div className="flex flex-col gap-4">
      <Prompt text={q.prompt} readAloud={readAloud} />
      <label htmlFor={`ans-${q.id}`} className="font-semibold">Jawabanmu</label>
      <textarea id={`ans-${q.id}`} rows={4} value={String(answers[q.id] ?? '')} onChange={(e) => set(q.id, e.target.value)}
        className="w-full rounded-3xl border-[3px] border-line bg-surface p-4 text-xl focus:border-primary" aria-describedby={`ans-${q.id}-hint`} />
      <p id={`ans-${q.id}-hint`} className="text-sm text-muted">Tulis dengan kata-katamu sendiri. Pendamping boleh membantu menuliskan apa yang kamu katakan atau isyaratkan.</p>
    </div>
  );
}

export function MathWorker({ a, answers, set, index, readAloud }: WorkerProps) {
  const [help, setHelp] = useState(false);
  if (a.content.type !== 'kalibataku') return null;
  const p = a.content.problems[index];
  const val = String(answers[p.id] ?? '');
  const text = `${f(p.a)} ${OP_INFO[p.op].symbol} ${f(p.b)}`;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-2 rounded-blob bg-sun p-6 text-center">
          <h2 className="font-display text-5xl font-bold">{text} = <span className="text-primary">{val || '?'}</span></h2>
          {readAloud && <SpeakButton text={`Berapa ${f(p.a)} ${OP_INFO[p.op].name.toLowerCase()} ${f(p.b)}?`} />}
        </div>
        <label htmlFor={`m-${p.id}`} className="font-semibold">Jawabanmu</label>
        <input id={`m-${p.id}`} inputMode="decimal" autoComplete="off" value={val} onChange={(e) => set(p.id, e.target.value)}
          className="h-16 rounded-2xl border-[3px] border-line bg-surface px-4 text-center font-display text-3xl font-bold focus:border-primary" />
        <NumberPad onKey={(k) => set(p.id, applyKey(val, k))} label="Papan angka jawaban" />
        <Button variant="soft" className="self-start" onClick={() => setHelp((h) => !h)} aria-expanded={help}><Eye className="h-5 w-5" aria-hidden="true" /> {help ? 'Sembunyikan bantuan' : 'Lihat bantuan'}</Button>
      </div>
      <div>{help ? <StepByStep key={p.id} ex={explain(p.a, p.op, p.b)} /> : <p className="rounded-blob border-2 border-dashed border-line p-6 text-muted">Bantuan bergambar akan muncul di sini jika kamu menekan "Lihat bantuan".</p>}</div>
    </div>
  );
}

export function MatchWorker({ a, answers, set, readAloud }: WorkerProps) {
  const [left, setLeft] = useState<string | null>(null);
  const { cue } = useSettings();
  if (a.content.type !== 'mencocokkan') return null;
  const pairs = (answers.pairs as Record<string, string>) ?? {};
  const rights = [...a.content.pairs].sort((x, y) => x.right.localeCompare(y.right));
  const used = new Set(Object.values(pairs));
  const choose = (rightId: string) => {
    if (!left) return;
    const next = { ...pairs };
    for (const k of Object.keys(next)) if (next[k] === rightId) delete next[k];
    next[left] = rightId; set('pairs', next); setLeft(null); cue('tap');
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg font-semibold" aria-live="polite">{left ? 'Sekarang sentuh nama yang cocok.' : 'Sentuh satu gambar dulu.'}</p>
      <div className="grid grid-cols-2 gap-4">
        <ul className="flex flex-col gap-3" aria-label="Gambar">
          {a.content.pairs.map((p) => {
            const matched = pairs[p.id] ? a.content.type === 'mencocokkan' && a.content.pairs.find((x) => x.id === pairs[p.id])?.right : null;
            return (
              <li key={p.id}>
                <button type="button" onClick={() => setLeft(p.id)} aria-pressed={left === p.id} aria-label={`${p.left}${matched ? `, dipasangkan dengan ${matched}` : ''}`}
                  className={`rk-outline flex min-h-[88px] w-full items-center justify-between gap-2 rounded-3xl border-[3px] px-4 ${left === p.id ? 'border-primary bg-sky ring-4 ring-[var(--accent)]' : matched ? 'border-primary bg-surface' : 'border-line bg-surface'}`}>
                  <span className="text-5xl" aria-hidden="true">{p.left}</span>
                  {matched && <span className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-on-primary">{matched}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="flex flex-col gap-3" aria-label="Nama">
          {rights.map((p) => (
            <li key={p.id} className="flex items-center gap-2">
              <button type="button" onClick={() => choose(p.id)} disabled={!left}
                className={`rk-outline min-h-[88px] flex-1 rounded-3xl border-[3px] px-4 font-display text-2xl font-semibold ${used.has(p.id) ? 'border-primary bg-bg' : 'border-line bg-surface'} disabled:cursor-not-allowed`}>
                {p.right}
              </button>
              {readAloud && <SpeakButton text={p.right} className="!h-10 !w-10" />}
            </li>
          ))}
        </ul>
      </div>
      <Button variant="soft" className="self-start" onClick={() => set('pairs', {})} disabled={!Object.keys(pairs).length}><Undo2 className="h-5 w-5" aria-hidden="true" /> Ulangi semua pasangan</Button>
    </div>
  );
}

export function UploadWorker({ a, answers, set }: WorkerProps) {
  if (a.content.type !== 'upload') return null;
  const kinds = a.content.allowed;
  const rule = { mime: kinds.flatMap((k) => UPLOAD_KINDS[k].mime), ext: kinds.map((k) => UPLOAD_KINDS[k].ext).join(','), maxMb: a.content.maxMb, label: kinds.map((k) => UPLOAD_KINDS[k].label).join(', ') };
  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-2xl bg-sky p-4 text-lg">{a.content.guidance}</p>
      <FileInput label="File tugasmu" rule={rule} value={isStoredFile(answers.file) ? answers.file : undefined} onChange={(fl?: StoredFile) => set('file', fl)} />
      <label htmlFor="up-note" className="font-semibold">Catatan untuk guru (boleh dikosongkan)</label>
      <textarea id="up-note" rows={3} value={String(answers.note ?? '')} onChange={(e) => set('note', e.target.value)} className="rounded-2xl border-2 border-line bg-surface p-3" />
    </div>
  );
}

export function InteractiveWorker({ a, answers, set }: WorkerProps) {
  if (a.content.type !== 'interaktif') return null;
  return (
    <div className="flex flex-col gap-5">
      <a href={href(a.content.activityRoute)} className="flex w-fit items-center gap-2 rounded-full bg-accent px-6 py-3 text-lg font-semibold text-on-accent no-underline">
        Buka aktivitas: {a.content.activityLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </a>
      <p className="text-muted">Jawabanmu tersimpan otomatis. Setelah selesai beraktivitas, kembali ke Tugas Saya dan tekan Lanjutkan.</p>
      <label className="flex min-h-[56px] cursor-pointer items-center gap-3 rounded-2xl bg-bg px-4 text-lg font-semibold">
        <input type="checkbox" className="h-6 w-6 accent-[var(--primary)]" checked={!!answers.done} onChange={(e) => set('done', e.target.checked)} />
        Saya sudah melakukan aktivitasnya
      </label>
      <fieldset>
        <legend className="mb-2 text-lg font-semibold">{a.content.reflection}</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {FEELINGS.map((fe) => (
            <button key={fe.id} type="button" aria-pressed={answers.reflection === fe.id} onClick={() => set('reflection', fe.id)}
              className={`rk-outline flex flex-col items-center gap-1 rounded-2xl border-[3px] p-3 font-semibold ${answers.reflection === fe.id ? 'border-primary bg-sky' : 'border-line bg-surface'}`}>
              <span className="text-4xl" aria-hidden="true">{fe.symbol}</span>{fe.label}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function CardsWorker({ a, answers, set, readAloud }: WorkerProps) {
  const { say, cue } = useSettings();
  if (a.content.type !== 'kartu-komunikasi') return null;
  const groups = AAC_GROUPS.filter((g) => (a.content.type === 'kartu-komunikasi' ? a.content.groups : []).includes(g.id));
  const all = AAC_GROUPS.flatMap((g) => g.cards);
  const ids = (answers.message as string[]) ?? [];
  const chosen = ids.map((id) => all.find((c) => c.id === id)).filter(Boolean) as AacCard[];
  const msg = buildMessage(chosen);
  const toggle = (id: string) => { cue('tap'); set('message', ids.includes(id) ? ids.filter((x) => x !== id) : ids.length >= 4 ? ids : [...ids, id]); };
  return (
    <div className="flex flex-col gap-5">
      <Prompt text={a.content.prompt} readAloud={readAloud} />
      <div className="flex flex-wrap items-center gap-3 rounded-blob border-2 border-primary bg-surface p-4">
        <p className="min-w-0 flex-1 font-display text-2xl font-semibold" aria-live="polite">{msg || 'Pesanmu masih kosong.'}</p>
        <Button onClick={() => say(msg)} disabled={!msg}><Volume2 className="h-5 w-5" aria-hidden="true" /> Bacakan</Button>
      </div>
      {groups.map((g) => (
        <section key={g.id} aria-label={g.title}>
          <h3 className="mb-2 text-xl font-bold">{g.title}</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {g.cards.map((c) => (
              <li key={c.id}>
                <button type="button" aria-pressed={ids.includes(c.id)} onClick={() => toggle(c.id)}
                  className={`rk-outline flex min-h-[130px] w-full flex-col items-center justify-center gap-2 rounded-3xl border-[3px] p-3 font-semibold ${ids.includes(c.id) ? 'border-primary bg-sky ring-4 ring-[var(--accent)]' : 'border-line bg-surface'}`}>
                  <Symbol symbol={c.symbol} className="text-5xl" />{c.label}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm text-muted">Pilih paling banyak 4 kartu. Sentuh lagi untuk menghapus.</p>
    </div>
  );
}

export const itemCount = (a: Assignment) => {
  const c = a.content;
  return c.type === 'pilihan-ganda' || c.type === 'jawaban-singkat' ? c.questions.length : c.type === 'gambar' ? c.items.length : c.type === 'kalibataku' ? c.problems.length : 1;
};
