import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Eye, Keyboard, ListOrdered, SkipForward } from 'lucide-react';
import { Button, SpeakButton, tintBg } from '../../components/ui';
import { Feedback } from '../../components/Feedback';
import { compute, explain, f, makeProblem, OP_INFO, parseNumber, type Explanation, type Op } from '../../lib/math';
import { shuffle } from '../../lib/random';
import type { Difficulty } from '../../data/types';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';
import { CalcForm } from './CalcForm';
import { ResultCard, StepByStep } from './ExplanationView';
import { applyKey, NumberPad } from './NumberPad';

const EXAMPLES: Record<Op, Record<Difficulty, [number, number][]>> = {
  tambah: { mudah: [[2, 3], [4, 1], [5, 5]], sedang: [[7, 8], [12, 6], [25, 17]], menantang: [[48, 37], [125, 99], [-3, 5]] },
  kurang: { mudah: [[5, 2], [4, 3], [6, 1]], sedang: [[15, 6], [20, 8], [52, 27]], menantang: [[503, 278], [3, 8], [10, 2.5]] },
  kali: { mudah: [[2, 3], [3, 3], [5, 2]], sedang: [[4, 5], [6, 3], [25, 4]], menantang: [[25, 14], [2.5, 4], [-3, 4]] },
  bagi: { mudah: [[6, 2], [4, 2], [9, 3]], sedang: [[12, 3], [20, 4], [14, 4]], menantang: [[100, 7], [7.5, 2.5], [5, 0]] },
};

/** MODE BELAJAR: child enters numbers, gets a visual step-by-step explanation. */
export function LearnMode({ op, level }: { op: Op; level: Difficulty }) {
  const [ex, setEx] = useState<Explanation | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [initial, setInitial] = useState<[string, string]>(['', '']);
  const { cue } = useSettings();
  const { complete } = useProgress();
  const resultRef = useRef<HTMLDivElement>(null);

  const run = (a: number, b: number) => {
    const e = explain(a, op, b);
    setEx(e);
    cue(e.ok ? 'success' : 'retry');
    if (e.ok) complete(`kalibataku:${op}:belajar`);
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="flex flex-col gap-5">
        <div>
          <p className="mb-2 font-semibold">Coba contoh:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES[op][level].map(([a, b]) => (
              <button key={`${a}-${b}`} type="button" onClick={() => { setInitial([String(a).replace('.', ','), String(b).replace('.', ',')]); setFormKey((k) => k + 1); run(a, b); }}
                className="rk-outline rounded-full border-2 border-line bg-surface px-4 py-2 font-display text-lg font-semibold hover:border-primary">
                {f(a)} {OP_INFO[op].symbol} {b < 0 ? `(${f(b)})` : f(b)}
              </button>
            ))}
          </div>
        </div>
        <CalcForm key={formKey} initial={initial} op={op} submitLabel="Hitung dan jelaskan" onSubmit={(a, b) => run(a, b)} onReset={() => setEx(null)} />
      </div>
      <div ref={resultRef} tabIndex={-1} className="flex flex-col gap-6 outline-none">
        {ex ? (
          <>
            <ResultCard ex={ex} />
            <StepByStep ex={ex} />
          </>
        ) : (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 rounded-blob border-2 border-dashed border-line p-8 text-center text-muted">
            <ListOrdered className="h-10 w-10 text-primary" aria-hidden="true" />
            <p className="text-lg">Masukkan dua angka, lalu tekan <span className="font-semibold text-ink">Hitung dan jelaskan</span>. Penjelasan langkah demi langkah akan muncul di sini.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** MODE KALKULATOR: free calculation with any operation, result and a short explanation. */
export function CalculatorMode({ initialOp }: { initialOp: Op }) {
  const [op, setOp] = useState<Op>(initialOp);
  const [ex, setEx] = useState<Explanation | null>(null);
  const [full, setFull] = useState(false);
  const { cue } = useSettings();
  const { complete } = useProgress();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <CalcForm op={op} onOpChange={(o) => { setOp(o); setEx(null); }} onReset={() => setEx(null)}
        onSubmit={(a, b, o) => { const e = explain(a, o, b); setEx(e); setFull(false); cue(e.ok ? 'success' : 'retry'); if (e.ok) complete(`kalibataku:${o}:kalkulator`); requestAnimationFrame(() => ref.current?.focus()); }} />
      <div ref={ref} tabIndex={-1} className="flex flex-col gap-5 outline-none">
        {ex ? (
          <>
            <ResultCard ex={ex} />
            {ex.ok && (
              <div className="rounded-2xl bg-sky p-4">
                <p className="font-semibold">Penjelasan singkat</p>
                <p className="text-muted">{ex.summary}</p>
                {ex.quick && <p className="mt-1 break-words font-display text-2xl font-bold text-primary">{ex.quick}</p>}
              </div>
            )}
            <Button variant="soft" onClick={() => setFull((v) => !v)} aria-expanded={full} className="self-start">
              <Eye className="h-5 w-5" aria-hidden="true" /> {full ? 'Sembunyikan langkah' : 'Lihat langkah lengkap'}
            </Button>
            {full && <StepByStep ex={ex} revealAll />}
          </>
        ) : (
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-blob border-2 border-dashed border-line p-8 text-center text-muted">
            <p className="text-lg">Hasil hitungan akan tampil di sini dengan huruf besar.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** MODE LATIHAN: generated problems, typed or multiple-choice answers, kind feedback, no timer. */
export function PracticeMode({ op, level }: { op: Op; level: Difficulty }) {
  const { cue, say, settings } = useSettings();
  const { complete } = useProgress();
  const [seed, setSeed] = useState(0);
  // seed changes whenever the child asks for a new problem
  const p = useMemo(() => makeProblem(op, level), [op, level, seed]);
  const [answerMode, setAnswerMode] = useState<'pilih' | 'ketik'>(settings.simpleMode || level === 'mudah' ? 'pilih' : 'ketik');
  const [typed, setTyped] = useState('');
  const [state, setState] = useState<'idle' | 'retry' | 'correct'>('idle');
  const [tried, setTried] = useState<number[]>([]);
  const [help, setHelp] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [inputError, setInputError] = useState('');
  const sym = OP_INFO[op].symbol;
  const ex = useMemo(() => explain(p.a, op, p.b), [p, op]);
  const choices = useMemo(() => {
    const set = new Set<number>([p.answer]);
    const deltas = shuffle([1, 2, -1, -2, 3, 10, -10]);
    for (const d of deltas) { if (set.size >= 3) break; const c = p.answer + d; if (c >= 0) set.add(c); }
    return shuffle([...set]);
  }, [p]);
  const questionRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (seed > 0) questionRef.current?.focus(); }, [seed]);

  const check = (value: number) => {
    if (state === 'correct') return;
    const c = compute(p.a, op, p.b);
    if (c.ok && c.value === value) {
      setState('correct'); cue('success'); say(`Hebat! ${f(p.a)} ${OP_INFO[op].name.toLowerCase()} ${f(p.b)} sama dengan ${f(p.answer)}.`);
      setDoneCount((n) => n + 1);
      complete(`kalibataku:${op}:latihan`);
    } else {
      setState('retry'); cue('retry'); setTried((t) => [...t, value]);
    }
  };

  const submitTyped = () => {
    const parsed = parseNumber(typed);
    if (!parsed.ok) { setInputError(parsed.error); return; }
    setInputError('');
    check(parsed.value);
  };

  const next = () => { setSeed((s) => s + 1); setTyped(''); setState('idle'); setTried([]); setHelp(false); setInputError(''); };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col gap-5">
        <p className="text-sm font-semibold text-muted">Soal yang sudah kamu selesaikan: {doneCount}. Tidak ada batas waktu.</p>
        <div className={`rk-card flex flex-col items-center gap-3 rounded-blob p-8 text-center ${tintBg[OP_INFO[op].tint]}`}>
          <h2 ref={questionRef} tabIndex={-1} className="font-display text-6xl font-bold outline-none">
            {f(p.a)} {sym} {f(p.b)} = <span className="text-primary">{state === 'correct' ? f(p.answer) : '?'}</span>
          </h2>
          <SpeakButton text={`Berapa ${f(p.a)} ${OP_INFO[op].name.toLowerCase()} ${f(p.b)}?`} label="Dengarkan soal" />
        </div>

        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 w-full text-sm font-semibold text-muted">Cara menjawab</legend>
          {([['pilih', 'Pilih jawaban', ListOrdered], ['ketik', 'Ketik jawaban', Keyboard]] as const).map(([id, label, Icon]) => (
            <label key={id} className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${answerMode === id ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface'}`}>
              <input type="radio" name="answer-mode" className="sr-only" checked={answerMode === id} onChange={() => setAnswerMode(id)} />
              <Icon className="h-5 w-5" aria-hidden="true" /> {label}
            </label>
          ))}
        </fieldset>

        {answerMode === 'pilih' ? (
          <div className="grid grid-cols-3 gap-3" role="group" aria-label="Pilihan jawaban">
            {choices.map((c) => {
              const isTried = tried.includes(c), isRight = state === 'correct' && c === p.answer;
              return (
                <button key={c} type="button" onClick={() => check(c)}
                  aria-label={`${f(c)}${isRight ? ', benar' : isTried ? ', coba yang lain' : ''}`}
                  className={`rk-outline min-h-[88px] rounded-3xl border-[3px] font-display text-4xl font-bold ${isRight ? 'border-good bg-good-bg text-good' : isTried ? 'border-dashed border-hint bg-hint-bg text-hint' : 'border-line bg-surface hover:border-primary'}`}>
                  {f(c)}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <label htmlFor="practice-answer" className="font-semibold">Jawabanmu</label>
            <div className="flex gap-2">
              <input id="practice-answer" inputMode="decimal" autoComplete="off" value={typed}
                onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submitTyped()}
                aria-invalid={!!inputError} aria-describedby={inputError ? 'practice-err' : undefined}
                className="h-16 min-w-0 flex-1 rounded-2xl border-[3px] border-line bg-surface px-4 text-center font-display text-3xl font-bold focus:border-primary" />
              <Button onClick={submitTyped} variant="accent" className="text-lg">Cek</Button>
            </div>
            {inputError && <p id="practice-err" className="font-semibold text-hint">⚠ {inputError}</p>}
            <NumberPad onKey={(k) => setTyped((v) => applyKey(v, k))} allowNegative={false} allowDecimal={false} label="Papan angka jawaban" />
          </div>
        )}

        {state === 'retry' && <Feedback kind="hint" title="Belum tepat, tidak apa-apa" message="Coba hitung lagi pelan-pelan, atau tekan Lihat cara untuk bantuan." />}
        {state === 'correct' && <Feedback kind="good" title="Hebat, jawabanmu benar!" message={ex.quick} />}

        <div className="flex flex-wrap gap-3">
          {state === 'correct' ? (
            <Button onClick={next} className="text-lg">Soal berikutnya <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
          ) : (
            <Button variant="soft" onClick={next}><SkipForward className="h-5 w-5" aria-hidden="true" /> Lewati soal ini</Button>
          )}
          <Button variant="soft" onClick={() => setHelp((h) => !h)} aria-expanded={help}>
            <Eye className="h-5 w-5" aria-hidden="true" /> {help ? 'Sembunyikan cara' : 'Lihat cara'}
          </Button>
        </div>
      </div>
      <div>
        {help || state === 'correct' ? (
          <StepByStep ex={ex} />
        ) : (
          <div className="flex min-h-[200px] flex-col items-center justify-center rounded-blob border-2 border-dashed border-line p-8 text-center text-muted">
            <p className="text-lg">Butuh bantuan? Tekan <span className="font-semibold text-ink">Lihat cara</span> untuk melihat gambarnya langkah demi langkah.</p>
          </div>
        )}
      </div>
    </div>
  );
}
