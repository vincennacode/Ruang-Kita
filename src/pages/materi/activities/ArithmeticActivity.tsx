import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { explain, f, OP_INFO, type Op } from '../../../lib/math';
import { ResultCard, StepByStep } from '../../kalibataku/ExplanationView';
import { href } from '../../../router';

/** Worked examples using the Kalibataku engine, with a link to try own numbers. */
export function ArithmeticActivity({ op, examples, onComplete }: { op: Op; examples: [number, number][]; onComplete: () => void }) {
  const [i, setI] = useState(0);
  const ex = useMemo(() => explain(examples[i][0], op, examples[i][1]), [op, examples, i]);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih contoh">
        {examples.map(([a, b], n) => (
          <button key={n} type="button" aria-pressed={i === n} onClick={() => { setI(n); if (n === examples.length - 1) onComplete(); }}
            className={`rk-outline rounded-full border-2 px-5 py-2 font-display text-xl font-semibold ${i === n ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface hover:border-primary'}`}>
            Contoh {n + 1}: {f(a)} {OP_INFO[op].symbol} {f(b)}
          </button>
        ))}
      </div>
      <ResultCard ex={ex} />
      <StepByStep ex={ex} />
      <a href={href(`kalibataku-${op}`)} className="inline-flex w-fit items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-on-accent no-underline">
        <Calculator className="h-5 w-5" aria-hidden="true" /> Coba dengan angkamu sendiri di Kalibataku
      </a>
    </div>
  );
}
