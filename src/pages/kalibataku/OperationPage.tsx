import { useRef, useState, type KeyboardEvent } from 'react';
import { BookOpen, Calculator, PencilLine } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { DifficultyPicker } from '../../components/DifficultyPicker';
import { OP_INFO, type Op } from '../../lib/math';
import type { Difficulty } from '../../data/types';
import { useProgress } from '../../context/ProgressContext';
import { OP_HINT } from './KalibatakuHome';
import { CalculatorMode, LearnMode, PracticeMode } from './modes';

const MODES = [
  { id: 'belajar', label: 'Mode Belajar', icon: BookOpen, hint: 'Masukkan angka sendiri, lihat penjelasan langkah demi langkah.' },
  { id: 'latihan', label: 'Mode Latihan', icon: PencilLine, hint: 'Kerjakan soal dari Kalibataku. Tidak ada batas waktu.' },
  { id: 'kalkulator', label: 'Mode Kalkulator', icon: Calculator, hint: 'Hitung bebas dengan operasi apa saja.' },
] as const;
type ModeId = (typeof MODES)[number]['id'];

export default function OperationPage({ op }: { op: Op }) {
  const { defaultDifficulty } = useProgress();
  const [mode, setMode] = useState<ModeId>('belajar');
  const [level, setLevel] = useState<Difficulty>(defaultDifficulty);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + MODES.length) % MODES.length;
    setMode(MODES[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <>
      <PageHeader title={`${OP_INFO[op].name} (${OP_INFO[op].symbol})`} intro={`${OP_INFO[op].meaning} ${OP_HINT[op]}`} tint={OP_INFO[op].tint}
        back={{ to: 'kalibataku', label: 'Kembali ke Kalibataku' }} symbol={<span className="font-display text-6xl font-bold leading-none text-primary" aria-hidden="true">{OP_INFO[op].symbol}</span>}>
        {mode !== 'kalkulator' && <DifficultyPicker value={level} onChange={setLevel} name={`kb-level-${op}`} />}
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 py-8">
          <div role="tablist" aria-label="Pilih mode" className="grid gap-2 sm:grid-cols-3">
            {MODES.map((m, i) => {
              const sel = mode === m.id;
              return (
                <button key={m.id} ref={(el) => (tabs.current[i] = el)} role="tab" id={`tab-${m.id}`} aria-selected={sel} aria-controls={`panel-${m.id}`}
                  tabIndex={sel ? 0 : -1} type="button" onClick={() => setMode(m.id)} onKeyDown={(e) => onKey(e, i)}
                  className={`rk-outline flex items-center gap-3 rounded-3xl border-[3px] p-4 text-left ${sel ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface hover:border-primary'}`}>
                  <m.icon className="h-7 w-7 shrink-0" aria-hidden="true" />
                  <span><span className="block font-display text-lg font-semibold">{m.label}</span><span className={`block text-sm ${sel ? 'opacity-90' : 'text-muted'}`}>{m.hint}</span></span>
                </button>
              );
            })}
          </div>
          <div role="tabpanel" id={`panel-${mode}`} aria-labelledby={`tab-${mode}`} className="rk-card rounded-blob bg-surface p-5 shadow-soft sm:p-8">
            {mode === 'belajar' && <LearnMode key={`${op}-${level}`} op={op} level={level} />}
            {mode === 'latihan' && <PracticeMode key={`${op}-${level}`} op={op} level={level} />}
            {mode === 'kalkulator' && <CalculatorMode key={op} initialOp={op} />}
          </div>
        </div>
      </div>
    </>
  );
}
