import { CheckCircle2, Circle, Clock, MessageSquareHeart, RotateCcw } from 'lucide-react';
import { SUBMISSION_LABEL, type SubmissionStatus } from '../types';

const STYLE: Record<SubmissionStatus | 'belum', { cls: string; Icon: typeof Circle }> = {
  belum: { cls: 'bg-bg text-ink border-line', Icon: Circle },
  sedang: { cls: 'bg-sun text-ink border-transparent', Icon: Clock },
  dikumpulkan: { cls: 'bg-sky text-ink border-transparent', Icon: CheckCircle2 },
  dinilai: { cls: 'bg-good-bg text-good border-transparent', Icon: MessageSquareHeart },
  'perlu-perbaikan': { cls: 'bg-hint-bg text-hint border-transparent', Icon: RotateCcw },
};

/** Status shown with icon + text, never colour alone. */
export function StatusPill({ status }: { status: SubmissionStatus | 'belum' }) {
  const { cls, Icon } = STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-3 py-1 text-sm font-semibold ${cls}`}>
      <Icon className="h-4 w-4" aria-hidden="true" /> {SUBMISSION_LABEL[status]}
    </span>
  );
}

export function PubPill({ status }: { status: 'draft' | 'terbit' | 'aktif' | 'ditutup' }) {
  const map = { draft: ['Draft', 'bg-bg text-muted border-line'], terbit: ['Terbit', 'bg-good-bg text-good border-transparent'], aktif: ['Aktif', 'bg-good-bg text-good border-transparent'], ditutup: ['Ditutup', 'bg-bg text-muted border-line'] } as const;
  const [label, cls] = map[status];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full border-2 px-3 py-0.5 text-sm font-semibold ${cls}`}>{label}</span>;
}
