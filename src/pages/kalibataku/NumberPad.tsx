import { Delete } from 'lucide-react';

/** Large on-screen keypad. Works alongside the normal keyboard; never required. */
export function NumberPad({ onKey, allowNegative = true, allowDecimal = true, label = 'Papan angka' }: {
  onKey: (k: string) => void; allowNegative?: boolean; allowDecimal?: boolean; label?: string;
}) {
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', allowNegative ? '−' : '', '0', allowDecimal ? ',' : ''];
  return (
    <div role="group" aria-label={label} className="grid grid-cols-4 gap-2">
      <div className="col-span-3 grid grid-cols-3 gap-2">
        {keys.map((k, i) =>
          k ? (
            <button
              key={i}
              type="button"
              onClick={() => onKey(k)}
              aria-label={k === '−' ? 'tanda minus' : k === ',' ? 'koma' : k}
              className="rk-outline h-14 rounded-2xl border-2 border-line bg-surface font-display text-2xl font-bold text-ink hover:border-primary active:scale-95 sm:h-16"
            >
              {k}
            </button>
          ) : <span key={i} aria-hidden="true" />,
        )}
      </div>
      <button
        type="button"
        onClick={() => onKey('hapus')}
        className="rk-outline flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-line bg-surface font-semibold text-ink hover:border-primary"
      >
        <Delete className="h-7 w-7" aria-hidden="true" /> Hapus
      </button>
    </div>
  );
}

/** Applies a keypad key to a text value. */
export function applyKey(value: string, k: string): string {
  if (k === 'hapus') return value.slice(0, -1);
  if (k === '−') return value.startsWith('-') ? value.slice(1) : '-' + value;
  if (k === ',') return value.includes(',') ? value : (value === '' || value === '-' ? value + '0,' : value + ',');
  if (value.replace(/[-,]/g, '').length >= 10) return value;
  return value === '0' ? k : value === '-0' ? '-' + k : value + k;
}
