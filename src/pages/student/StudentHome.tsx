import { ArrowRight, MessageSquareHeart, Play } from 'lucide-react';
import { Symbol, tintBg } from '../../components/ui';
import { useLms, studentAssignments, studentMaterials } from '../../lms/LmsContext';
import { LMS_CATEGORIES, type SubmissionStatus } from '../../lms/types';
import { href } from '../../router';
import { RoleGate } from '../auth/RoleGate';
import { AssignmentCard } from './MyAssignments';
import type { Tint } from '../../data/types';

const DOORS: { to: string; label: string; symbol: string; tint: Tint }[] = [
  { to: 'belajar', label: 'Belajar', symbol: '📚', tint: 'sky' },
  { to: 'materi', label: 'Materi', symbol: '🗂️', tint: 'mint' },
  { to: 'bermain', label: 'Bermain', symbol: '🧩', tint: 'sun' },
  { to: 'ice-breaking', label: 'Ice Breaking', symbol: '🎈', tint: 'lilac' },
  { to: 'kalibataku', label: 'Kalibataku', symbol: '🧮', tint: 'peach' },
  { to: 'komunikasi', label: 'Komunikasi', symbol: '💬', tint: 'mint' },
];

function Home() {
  const { db, me, submissionFor } = useLms();
  if (!me) return null;
  const items = studentAssignments(db, me).map((a) => ({ a, sub: submissionFor(a.id, me.id) }));
  const status = (x: (typeof items)[number]) => (x.sub?.status ?? 'belum') as SubmissionStatus | 'belum';
  const todo = items.filter((x) => ['belum', 'sedang', 'perlu-perbaikan'].includes(status(x)));
  const finished = items.filter((x) => ['dikumpulkan', 'dinilai'].includes(status(x)));
  const continueItem = items.find((x) => status(x) === 'sedang' || status(x) === 'perlu-perbaikan') ?? todo[0];
  const feedback = items.filter((x) => x.sub?.feedback).sort((p, q) => (q.sub!.gradedAt ?? '').localeCompare(p.sub!.gradedAt ?? ''))[0];
  const materials = studentMaterials(db, me).sort((p, q) => q.updatedAt.localeCompare(p.updatedAt)).slice(0, 3);
  const hour = new Date().getHours();
  const greet = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';

  return (
    <div className="rk-gutter">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 py-8">
        <section className="flex flex-col items-start gap-5 rounded-blob bg-sky p-6 sm:flex-row sm:items-center sm:p-8">
          <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-surface text-6xl shadow-soft" aria-hidden="true">{me.avatar}</span>
          <div className="flex-1">
            <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none sm:text-4xl">{greet}, {me.pseudonym}!</h1>
            <p className="mt-1 text-lg text-muted">{todo.length ? `Ada ${todo.length} tugas untukmu. Pelan-pelan saja.` : 'Semua tugas sudah selesai. Kamu boleh belajar atau bermain.'}</p>
          </div>
          {continueItem && (
            <a href={href(`tugas-${continueItem.a.id}`)} className="inline-flex min-h-[64px] items-center gap-3 rounded-full bg-accent px-7 text-xl font-semibold text-on-accent no-underline shadow-soft">
              <Play className="h-6 w-6" aria-hidden="true" /> {status(continueItem) === 'belum' ? 'Mulai tugas' : 'Lanjutkan'}<span className="sr-only">: {continueItem.a.title}</span>
            </a>
          )}
        </section>

        {feedback?.sub && (
          <section aria-labelledby="fb-h" className="flex items-start gap-4 rounded-blob bg-good-bg p-6">
            <MessageSquareHeart className="h-10 w-10 shrink-0 text-good" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="fb-h" className="text-xl font-bold text-good">Catatan dari {db.teacher.displayName}</h2>
              <p className="text-sm text-muted">Untuk tugas: {feedback.a.title}</p>
              <p className="mt-1 text-lg">{feedback.sub.feedback}</p>
              <a href={href(`hasil-${feedback.a.id}`)} className="mt-2 inline-block font-semibold text-primary underline">Lihat hasil tugas</a>
            </div>
          </section>
        )}

        <section aria-labelledby="todo-h">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="todo-h" className="text-2xl font-bold">Tugas yang harus dikerjakan</h2>
            <a href={href('tugas-saya')} className="font-semibold text-primary underline">Semua tugas ({finished.length} selesai)</a>
          </div>
          {todo.length ? (
            <ul className="grid gap-4 sm:grid-cols-2">{todo.slice(0, 2).map((x) => <li key={x.a.id}><AssignmentCard a={x.a} status={status(x)} /></li>)}</ul>
          ) : <p className="rounded-2xl bg-good-bg p-4 font-semibold text-good">Tidak ada tugas yang menunggu. 🎉</p>}
        </section>

        {materials.length > 0 && (
          <section aria-labelledby="mat-h">
            <h2 id="mat-h" className="mb-4 text-2xl font-bold">Materi terbaru dari guru</h2>
            <ul className="grid gap-4 sm:grid-cols-3">
              {materials.map((m) => (
                <li key={m.id}>
                  <a href={href(`materi-kelas-${m.id}`)} className="rk-tile flex h-full items-center gap-3 rounded-3xl bg-surface p-4 no-underline shadow-soft">
                    <Symbol symbol={LMS_CATEGORIES.find((c) => c.id === m.category)?.symbol ?? '📘'} className="text-4xl" />
                    <span className="flex-1 font-display text-lg font-semibold text-ink">{m.title}</span>
                    <ArrowRight className="h-5 w-5 text-primary" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-labelledby="doors-h">
          <h2 id="doors-h" className="mb-4 text-2xl font-bold">Mau ke mana?</h2>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {DOORS.map((d) => (
              <li key={d.to}>
                <a href={href(d.to)} className={`rk-tile flex flex-col items-center gap-1 rounded-3xl ${tintBg[d.tint]} p-4 text-center font-semibold text-ink no-underline`}>
                  <Symbol symbol={d.symbol} className="text-4xl" />{d.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

export default function StudentHome() { return <RoleGate role="siswa"><Home /></RoleGate>; }
