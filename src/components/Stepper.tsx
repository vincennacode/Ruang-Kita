import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from './ui';

/** Previous / next controls plus a step indicator that uses numbers and shapes, not colour alone. */
export function Stepper({ index, count, onChange, onFinish, finishLabel = 'Selesai' }: {
  index: number; count: number; onChange: (i: number) => void; onFinish: () => void; finishLabel?: string;
}) {
  const last = index === count - 1;
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="font-semibold text-muted" aria-live="polite">
        {index + 1} dari {count}
      </p>
      <div className="flex max-w-full flex-wrap justify-center gap-1.5" aria-hidden="true">
        {Array.from({ length: count }).map((_, i) => (
          <span
            key={i}
            className={`h-3 rounded-full transition-all ${i === index ? 'w-8 bg-primary' : i < index ? 'w-3 bg-primary opacity-50' : 'w-3 border-2 border-line bg-surface'}`}
          />
        ))}
      </div>
      <div className="flex w-full flex-wrap justify-center gap-3">
        <Button variant="soft" onClick={() => onChange(index - 1)} disabled={index === 0} className="min-w-[150px] text-lg">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Sebelumnya
        </Button>
        {last ? (
          <Button variant="accent" onClick={onFinish} className="min-w-[150px] text-lg">
            <Check className="h-5 w-5" aria-hidden="true" /> {finishLabel}
          </Button>
        ) : (
          <Button onClick={() => onChange(index + 1)} className="min-w-[150px] text-lg">
            Berikutnya <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
