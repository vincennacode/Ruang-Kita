import { ArrowRight, BookOpen, CalendarDays } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Symbol } from '../../components/ui';
import { useLms, studentAssignments } from '../../lms/LmsContext';
import { StatusPill } from '../../lms/components/StatusPill';
import { materialLink } from '../../lms/links';
import { TYPE_INFO, type Assignment, type SubmissionStatus } from '../../lms/types';
import { fmtDate } from '../../lms/util';
import { href } from '../../router';
import { RoleGate } from '../auth/RoleGate';

type Bucket = 'belum' | 'sedang' | 'dikumpulkan' | 'dinilai';
const BUCKETS: { id: Bucket; title: string; empty: string }[] = [
  { id: 'belum', title: 'Belum dikerjakan', empty: 'Tidak ada tugas baru. Hebat!' },
  { id: 'sedang', title: 'Sedang dikerjakan', empty: 'Tidak ada tugas yang sedang dikerjakan.' },
  { id: 'dikumpulkan', title: 'Sudah dikumpulkan', empty: 'Belum ada tugas yang dikumpulkan.' },
  { id: 'dinilai', title: 'Sudah dinilai', empty: 'Belum ada catatan dari guru.' },
];
const bucketOf = (s: SubmissionStatus | 'belum'): Bucket => (s === 'perlu-perbaikan' ? 'sedang' : s);

export function AssignmentCard({ a, status }: { a: Assignment; status: SubmissionStatus | 'belum' }) {
  const { db } = useLms();
  const info = TYPE_INFO[a.content.type];
  const mat = materialLink(db, a.materialId);
  const action = status === 'belum' ? ['Mulai tugas', `tugas-${a.id}`] : status === 'sedang' || status === 'perlu-perbaikan' ? ['Lanjutkan', `tugas-${a.id}`] : ['Lihat hasil', `hasil-${a.id}`];
  return (
    <article className="rk-card flex h-full flex-col gap-3 rounded-3xl bg-surface p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky"><Symbol symbol={info.symbol} className="text-3xl" /></span>
        <div className="min-w-0">
          <h3 className="font-display text-xl font-semibold">{a.title}</h3>
          <p className="text-sm text-muted">{info.label}</p>
        </div>
      </div>
      <p className="text-muted">{a.instructions}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {a.dueAt && <span className="inline-flex items-center gap-1"><CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" /> Tenggat {fmtDate(a.dueAt)}</span>}
        {mat && <a href={href(mat.route)} className="inline-flex items-center gap-1 font-semibold text-primary underline"><BookOpen className="h-4 w-4" aria-hidden="true" /> {mat.title}</a>}
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
        <StatusPill status={status} />
        <a href={href(action[1])} className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 font-semibold no-underline ${status === 'belum' ? 'bg-accent text-on-accent' : 'bg-primary text-on-primary'}`}>
          {action[0]}<span className="sr-only">: {a.title}</span> <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

function List() {
  const { db, me, submissionFor } = useLms();
  if (!me) return null;
  const items = studentAssignments(db, me).map((a) => ({ a, status: (submissionFor(a.id, me.id)?.status ?? 'belum') as SubmissionStatus | 'belum' }));
  return (
    <>
      <PageHeader title="Tugas Saya" intro="Kerjakan pelan-pelan. Tidak ada hitungan waktu." tint="sun" symbol={<Symbol symbol="📋" className="text-4xl" />} />
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 py-10">
          {BUCKETS.map((b) => {
            const list = items.filter((x) => bucketOf(x.status) === b.id);
            return (
              <section key={b.id} aria-labelledby={`b-${b.id}`}>
                <h2 id={`b-${b.id}`} className="mb-4 flex items-center gap-3 text-2xl font-bold">{b.title} <span className="rounded-full bg-bg px-3 py-0.5 text-base">{list.length}</span></h2>
                {list.length ? (
                  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((x) => <li key={x.a.id}><AssignmentCard a={x.a} status={x.status} /></li>)}</ul>
                ) : <p className="rounded-2xl border-2 border-dashed border-line p-4 text-muted">{b.empty}</p>}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default function MyAssignments() { return <RoleGate role="siswa"><List /></RoleGate>; }
