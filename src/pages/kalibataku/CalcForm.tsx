import { useState, type FormEvent } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui';
import { OP_INFO, parseNumber, type Op } from '../../lib/math';
import { applyKey, NumberPad } from './NumberPad';

type Field = 'a' | 'b';

/**
 * Two number fields + operation + big keypad. Validates input and reports friendly errors
 * next to the field (linked with aria-describedby).
 */
export function CalcForm({ op, onOpChange, onSubmit, onReset, submitLabel = 'Hitung', initial = ['', ''] }: {
  op: Op; onOpChange?: (op: Op) => void; onSubmit: (a: number, b: number, op: Op) => void; onReset?: () => void;
  submitLabel?: string; initial?: [string, string];
}) {
  const [vals, setVals] = useState<Record<Field, string>>({ a: initial[0], b: initial[1] });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [active, setActive] = useState<Field>('a');

  const set = (k: Field, v: string) => { setVals((s) => ({ ...s, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const pa = parseNumber(vals.a), pb = parseNumber(vals.b);
    const errs: Partial<Record<Field, string>> = {};
    if (!pa.ok) errs.a = pa.error;
    if (!pb.ok) errs.b = pb.error;
    setErrors(errs);
    if (!pa.ok) { document.getElementById('calc-a')?.focus(); return; }
    if (!pb.ok) { document.getElementById('calc-b')?.focus(); return; }
    onSubmit(pa.value, pb.value, op);
  };

  const reset = () => { setVals({ a: '', b: '' }); setErrors({}); setActive('a'); onReset?.(); document.getElementById('calc-a')?.focus(); };

  const field = (k: Field, label: string) => (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={`calc-${k}`} className="font-semibold">{label}</label>
      <input
        id={`calc-${k}`}
        inputMode="decimal"
        autoComplete="off"
        value={vals[k]}
        onChange={(e) => set(k, e.target.value)}
        onFocus={() => setActive(k)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `calc-${k}-err` : `calc-hint`}
        placeholder="0"
        className={`h-16 w-full rounded-2xl border-[3px] bg-surface px-4 text-center font-display text-3xl font-bold text-ink placeholder:text-muted/50 ${
          errors[k] ? 'border-hint' : active === k ? 'border-primary' : 'border-line'
        }`}
      />
      {errors[k] && <p id={`calc-${k}-err`} className="text-sm font-semibold text-hint">⚠ {errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      {onOpChange && (
        <fieldset>
          <legend className="mb-2 font-semibold">Pilih operasi</legend>
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(OP_INFO) as Op[]).map((o) => (
              <label key={o} className={`flex cursor-pointer flex-col items-center rounded-2xl border-[3px] py-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${op === o ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface'}`}>
                <input type="radio" name="calc-op" className="sr-only" checked={op === o} onChange={() => onOpChange(o)} />
                <span className="font-display text-3xl font-bold" aria-hidden="true">{OP_INFO[o].symbol}</span>
                <span className="text-sm font-semibold">{OP_INFO[o].name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start">
        {field('a', 'Angka pertama')}
        <span className="self-center font-display text-5xl font-bold text-primary sm:mt-9" aria-hidden="true">{OP_INFO[op].symbol}</span>
        {field('b', 'Angka kedua')}
      </div>
      <p id="calc-hint" className="text-sm text-muted">Boleh angka bulat, negatif (−3), atau desimal pakai koma (2,5). Ketik langsung atau pakai papan angka.</p>
      <div>
        <p className="mb-2 text-sm font-semibold text-muted">Papan angka sedang mengisi: <span className="text-ink">{active === 'a' ? 'angka pertama' : 'angka kedua'}</span></p>
        <NumberPad onKey={(k) => set(active, applyKey(vals[active], k))} />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="soft" onClick={() => setActive('a')} aria-pressed={active === 'a'}>Isi angka pertama</Button>
          <Button variant="soft" onClick={() => setActive('b')} aria-pressed={active === 'b'}>Isi angka kedua</Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="accent" className="flex-1 text-xl">
          <Calculator className="h-6 w-6" aria-hidden="true" /> {submitLabel}
        </Button>
        <Button variant="soft" onClick={reset}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Reset</Button>
      </div>
    </form>
  );
}
