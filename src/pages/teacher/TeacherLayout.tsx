import type { ReactNode } from 'react';
import { BarChart3, BookOpen, ClipboardCheck, ClipboardList, FilePlus2, LayoutDashboard, Library, ListPlus, Settings, Users } from 'lucide-react';
import { href, useRoute } from '../../router';
import { useLms } from '../../lms/LmsContext';
import { RoleGate } from '../auth/RoleGate';

export const TEACHER_NAV = [
  { to: 'guru', label: 'Dashboard', icon: LayoutDashboard },
  { to: 'guru-kelas', label: 'Kelas Saya', icon: Users },
  { to: 'guru-materi', label: 'Materi Pembelajaran', icon: BookOpen },
  { to: 'guru-materi-baru', label: 'Buat Materi', icon: FilePlus2 },
  { to: 'guru-tugas', label: 'Penugasan', icon: ClipboardList },
  { to: 'guru-tugas-baru', label: 'Buat Tugas', icon: ListPlus },
  { to: 'guru-pengumpulan', label: 'Pengumpulan Tugas', icon: ClipboardCheck },
  { to: 'guru-progres', label: 'Progress Siswa', icon: BarChart3 },
  { to: 'guru-bank', label: 'Bank Materi', icon: Library },
  { to: 'guru-pengaturan', label: 'Pengaturan', icon: Settings },
];

/** Which sidebar item a teacher route belongs to. */
function activeOf(route: string): string {
  if (route === 'guru') return 'guru';
  if (route === 'guru-materi-baru' || route.startsWith('guru-materi-edit-')) return 'guru-materi-baru';
  if (route === 'guru-tugas-baru' || route.startsWith('guru-tugas-edit-')) return 'guru-tugas-baru';
  if (route.startsWith('guru-koreksi-')) return 'guru-pengumpulan';
  const hit = [...TEACHER_NAV].sort((a, b) => b.to.length - a.to.length).find((n) => route.startsWith(n.to));
  return hit?.to ?? 'guru';
}

function Sidebar() {
  const route = useRoute();
  const active = activeOf(route);
  const { db, saveError } = useLms();
  const pending = db.submissions.filter((s) => s.status === 'dikumpulkan').length;
  return (
    <nav aria-label="Menu Ruang Guru" className="lg:sticky lg:top-24">
      <ul className="relative -mx-1 flex gap-1 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {TEACHER_NAV.map((n) => {
          const on = active === n.to;
          return (
            <li key={n.to} className="shrink-0">
              <a href={href(n.to)} aria-current={on ? 'page' : undefined}
                className={`flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-xl px-3 font-semibold no-underline ${on ? 'bg-primary text-on-primary' : 'text-ink hover:bg-sky'}`}>
                <n.icon className="h-5 w-5 shrink-0" aria-hidden="true" /> {n.label}
                {n.to === 'guru-pengumpulan' && pending > 0 && <span className={`ml-auto rounded-full px-2 text-sm ${on ? 'bg-on-primary text-primary' : 'bg-accent text-on-accent'}`}>{pending}<span className="sr-only"> menunggu koreksi</span></span>}
              </a>
            </li>
          );
        })}
      </ul>
      {saveError && <p role="alert" className="mt-3 rounded-xl bg-hint-bg p-3 text-sm text-hint">{saveError}</p>}
    </nav>
  );
}

/** Shell for every Ruang Guru page: sidebar + title + optional actions. */
export function TeacherPage({ title, description, actions, children }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <RoleGate role="guru">
      <div className="rk-gutter">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 py-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:py-10">
          <aside className="min-w-0 lg:border-r lg:border-line lg:pr-4">
            <p className="mb-2 hidden text-xs font-semibold uppercase tracking-[0.14em] text-muted lg:block">Ruang Guru</p>
            <Sidebar />
          </aside>
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none">{title}</h1>
                {description && <p className="mt-1 max-w-2xl text-muted">{description}</p>}
              </div>
              {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </RoleGate>
  );
}

export function Panel({ title, children, action, id }: { title: string; children: ReactNode; action?: ReactNode; id?: string }) {
  const hid = id ?? title.toLowerCase().replace(/\W+/g, '-');
  return (
    <section aria-labelledby={hid} className="rk-card min-w-0 rounded-3xl border border-line bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 id={hid} className="text-xl font-bold">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export const inputCls = 'w-full rounded-xl border-2 border-line bg-surface px-3 py-2.5 text-ink';
export const labelCls = 'text-sm font-semibold';
