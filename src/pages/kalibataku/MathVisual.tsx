import type { Visual } from '../../lib/math';
import { f } from '../../lib/math';

const DOT = 'flex h-7 w-7 items-center justify-center rounded-full text-lg sm:h-8 sm:w-8';

/** Represents a number up to 100 as tens bars and unit dots (place value), or objects when small. */
function Quantity({ n, symbol = '🍎' }: { n: number; symbol?: string }) {
  if (n <= 10) {
    return (
      <span className="flex flex-wrap gap-1" aria-hidden="true">
        {Array.from({ length: n }).map((_, i) => <span key={i} className={DOT}>{symbol}</span>)}
      </span>
    );
  }
  const tens = Math.floor(n / 10), ones = n % 10;
  return (
    <span className="flex flex-wrap items-end gap-1" aria-hidden="true">
      {Array.from({ length: tens }).map((_, i) => (
        <span key={'t' + i} className="flex h-16 w-4 flex-col overflow-hidden rounded border-2 border-primary bg-sky">
          {Array.from({ length: 10 }).map((__, j) => <span key={j} className="flex-1 border-b border-primary/40 last:border-0" />)}
        </span>
      ))}
      {Array.from({ length: ones }).map((_, i) => <span key={'o' + i} className="h-4 w-4 rounded border-2 border-primary bg-accent" />)}
    </span>
  );
}

function Legend() {
  return (
    <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
      <span className="inline-flex items-center gap-1"><span className="inline-block h-6 w-3 rounded border-2 border-primary bg-sky" aria-hidden="true" /> = 10 (puluhan)</span>
      <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded border-2 border-primary bg-accent" aria-hidden="true" /> = 1 (satuan)</span>
    </p>
  );
}

export function MathVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'objects-add':
      return (
        <figure className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl bg-sky p-3"><Quantity n={visual.a} /></div>
            <span className="font-display text-3xl font-bold" aria-hidden="true">+</span>
            <div className="rounded-2xl bg-sun p-3"><Quantity n={visual.b} symbol="🍊" /></div>
          </div>
          <figcaption className="text-muted">{f(visual.a)} apel digabung dengan {f(visual.b)} jeruk menjadi {f(visual.a + visual.b)} buah.</figcaption>
        </figure>
      );
    case 'objects-sub':
      return (
        <figure className="flex flex-col gap-3">
          <ul className="flex flex-wrap gap-1.5 rounded-2xl bg-peach p-3" aria-hidden="true">
            {Array.from({ length: visual.a }).map((_, i) => {
              const taken = i >= visual.a - visual.b;
              return (
                <li key={i} className={`relative ${DOT} ${taken ? 'opacity-40' : ''}`}>
                  🍪{taken && <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-ink">╳</span>}
                </li>
              );
            })}
          </ul>
          <figcaption className="text-muted">Ada {f(visual.a)} kue. {f(visual.b)} kue diambil (dicoret). Sisa {f(visual.a - visual.b)} kue.</figcaption>
        </figure>
      );
    case 'groups':
      return (
        <figure className="flex flex-col gap-3">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" aria-hidden="true">
            {Array.from({ length: visual.groups }).map((_, i) => (
              <li key={i} className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-primary bg-surface p-2">
                <span className="text-sm font-semibold text-muted">Kelompok {i + 1}: {f(visual.perGroup)}</span>
                <Quantity n={visual.perGroup} symbol="⭐" />
              </li>
            ))}
          </ul>
          {visual.perGroup > 10 && <Legend />}
          <figcaption className="text-muted">{f(visual.groups)} kelompok, setiap kelompok berisi {f(visual.perGroup)}. Semuanya {f(visual.groups * visual.perGroup)}.</figcaption>
        </figure>
      );
    case 'share':
      return (
        <figure className="flex flex-col gap-3">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" aria-hidden="true">
            {Array.from({ length: visual.groups }).map((_, i) => (
              <li key={i} className="flex min-h-[90px] flex-col gap-2 rounded-2xl border-2 border-dashed border-primary bg-surface p-2">
                <span className="text-sm font-semibold text-muted">Piring {i + 1}</span>
                <Quantity n={visual.perGroup} symbol="🍬" />
              </li>
            ))}
          </ul>
          {visual.remainder > 0 && (
            <div className="flex items-center gap-2 rounded-2xl bg-hint-bg p-2 text-hint">
              <span className="font-semibold">Sisa:</span><Quantity n={visual.remainder} symbol="🍬" />
            </div>
          )}
          <figcaption className="text-muted">
            {f(visual.total)} permen dibagi ke {f(visual.groups)} piring. Setiap piring mendapat {f(visual.perGroup)}{visual.remainder ? `, sisa ${f(visual.remainder)}` : ''}.
          </figcaption>
        </figure>
      );
    case 'column': {
      const width = Math.max(String(visual.a).length, String(visual.b).length, String(visual.result).length);
      const cell = (n: number) => String(n).padStart(width, ' ').split('');
      const row = (digits: string[], prefix: string) => (
        <div className="flex font-display text-4xl font-bold tabular-nums">
          <span className="w-10 text-primary">{prefix}</span>
          {digits.map((d, i) => <span key={i} className="w-10 text-center">{d.trim()}</span>)}
        </div>
      );
      return (
        <figure className="flex flex-col gap-2">
          <div className="w-fit max-w-full overflow-x-auto rounded-2xl bg-surface p-4" aria-hidden="true">
            {row(cell(visual.a), '')}
            {row(cell(visual.b), visual.op === 'tambah' ? '+' : '−')}
            <div className="my-1 h-1 rounded bg-ink" />
            {row(cell(visual.result), '')}
          </div>
          <figcaption className="text-muted">Bersusun ke bawah: kerjakan dari kanan (satuan) ke kiri.</figcaption>
        </figure>
      );
    }
    case 'number-line': {
      const lo = Math.min(visual.start, visual.end, 0) - 1, hi = Math.max(visual.start, visual.end, 0) + 1;
      const nums = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
      const minV = Math.min(visual.start, visual.end), maxV = Math.max(visual.start, visual.end);
      return (
        <figure className="flex flex-col gap-2">
          <div className="overflow-x-auto pb-2">
            <ol className="flex w-max items-end gap-1" aria-hidden="true">
              {nums.map((n) => {
                const onPath = n >= minV && n <= maxV;
                const mark = n === visual.start ? 'Mulai' : n === visual.end ? 'Hasil' : '';
                return (
                  <li key={n} className="flex w-9 flex-col items-center gap-1">
                    <span className="h-5 text-[0.7rem] font-semibold text-primary">{mark}</span>
                    <span className={`h-3 w-full ${onPath ? 'bg-primary' : 'bg-line'}`} />
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${n === visual.end ? 'bg-accent text-on-accent' : n === visual.start ? 'bg-primary text-on-primary' : n === 0 ? 'border-2 border-ink' : ''}`}>{f(n)}</span>
                  </li>
                );
              })}
            </ol>
          </div>
          <figcaption className="text-muted">
            Garis bilangan: mulai dari {f(visual.start)}, {visual.change >= 0 ? 'maju' : 'mundur'} {f(Math.abs(visual.change))} langkah, sampai di {f(visual.end)}.
          </figcaption>
        </figure>
      );
    }
  }
}
