import { BookOpen, CheckCircle2, ClipboardList, Hourglass, School, Users } from 'lucide-react';
import { useLms } from '../../lms/LmsContext';
import { assignmentPairs } from '../../lms/stats';
import { StatusPill } from '../../lms/components/StatusPill';
import { TYPE_INFO, type ActivityKind } from '../../lms/types';
import { fmtDate, fmtDateTime } from '../../lms/util';
import { href } from '../../router';
import { LinkButton } from '../../components/ui';
import { Panel, TeacherPage } from './TeacherLayout';

export const ACT_LABEL: Record<ActivityKind, string> = {
  'materi-dibuka': 'membuka materi', 'aktivitas-selesai': 'menyelesaikan aktivitas', 'tugas-dimulai': 'mulai mengerjakan',
  'tugas-dikumpulkan': 'mengumpulkan tugas', 'feedback-diterima': 'menerima catatan untuk',
};

export default function TeacherDashboard() {
  const { db } = useLms();
  const pairs = assignmentPairs(db);
  const studentCount = new Set(db.classes.flatMap((c) => c.studentIds)).size;
  const stats = [
    { icon: School, label: 'Total kelas', value: db.classes.length, to: 'guru-kelas' },
    { icon: Users, label: 'Jumlah siswa', value: studentCount, to: 'guru-progres' },
    { icon: BookOpen, label: 'Materi dibuat', value: db.materials.length, note: `${db.materials.filter((m) => m.status === 'draft').length} draft`, to: 'guru-materi' },
    { icon: ClipboardList, label: 'Tugas aktif', value: db.assignments.filter((a) => a.status === 'aktif').length, to: 'guru-tugas' },
    { icon: CheckCircle2, label: 'Sudah dikumpulkan', value: pairs.filter((p) => p.status === 'dikumpulkan' || p.status === 'dinilai').length, note: `${pairs.filter((p) => p.status === 'dikumpulkan').length} menunggu koreksi`, to: 'guru-pengumpulan' },
    { icon: Hourglass, label: 'Belum dikerjakan', value: pairs.filter((p) => p.status === 'belum').length, note: `${pairs.filter((p) => p.status === 'sedang').length} sedang dikerjakan`, to: 'guru-pengumpulan' },
  ];
  const toGrade = pairs.filter((p) => p.status === 'dikumpulkan').sort((x, y) => (y.sub?.submittedAt ?? '').localeCompare(x.sub?.submittedAt ?? ''));
  const recent = [...db.assignments].sort((x, y) => y.createdAt.localeCompare(x.createdAt)).slice(0, 4);
  const feed = [...db.activity].sort((x, y) => y.at.localeCompare(x.at)).slice(0, 8);

  return (
    <TeacherPage title={`Halo, ${db.teacherSettings.displayName}`} description="Ringkasan kelas dan tugas hari ini." actions={<><LinkButton to="guru-tugas-baru">Buat tugas</LinkButton><LinkButton to="guru-materi-baru" variant="soft">Buat materi</LinkButton></>}>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <a href={href(s.to)} className="flex h-full items-center gap-4 rounded-2xl border border-line bg-surface p-4 no-underline hover:border-primary">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky text-primary"><s.icon className="h-6 w-6" aria-hidden="true" /></span>
              <span className="min-w-0"><span className="block font-display text-3xl font-bold tabular-nums text-ink">{s.value}</span><span className="block text-sm font-semibold text-ink">{s.label}</span>{s.note && <span className="block text-xs text-muted">{s.note}</span>}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Menunggu koreksi" action={<a className="text-sm font-semibold text-primary underline" href={href('guru-pengumpulan')}>Semua pengumpulan</a>}>
          {toGrade.length ? (
            <ul className="divide-y divide-line">
              {toGrade.slice(0, 5).map((p) => (
                <li key={p.sub!.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="text-2xl" aria-hidden="true">{p.s.avatar}</span>
                  <div className="min-w-0 flex-1"><p className="font-semibold">{p.s.pseudonym} · {p.a.title}</p><p className="text-sm text-muted">Dikumpulkan {fmtDateTime(p.sub!.submittedAt)}</p></div>
                  <a href={href(`guru-koreksi-${p.sub!.id}`)} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary no-underline">Koreksi<span className="sr-only"> tugas {p.s.pseudonym}</span></a>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted">Tidak ada tugas yang menunggu koreksi.</p>}
        </Panel>

        <Panel title="Tugas terbaru" action={<a className="text-sm font-semibold text-primary underline" href={href('guru-tugas')}>Semua tugas</a>}>
          <ul className="divide-y divide-line">
            {recent.map((a) => {
              const ps = pairs.filter((p) => p.a.id === a.id);
              const done = ps.filter((p) => p.status === 'dikumpulkan' || p.status === 'dinilai').length;
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="text-2xl" aria-hidden="true">{TYPE_INFO[a.content.type].symbol}</span>
                  <div className="min-w-0 flex-1">
                    <a href={href(`guru-tugas-edit-${a.id}`)} className="font-semibold hover:text-primary hover:underline">{a.title}</a>
                    <p className="text-sm text-muted">{TYPE_INFO[a.content.type].label} · diberikan {fmtDate(a.givenAt)} · {a.status === 'aktif' ? `${done} dari ${ps.length} siswa mengumpulkan` : a.status}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <Panel title="Aktivitas siswa terbaru">
        <ol className="flex flex-col gap-2">
          {feed.map((x) => {
            const s = db.students.find((y) => y.id === x.studentId);
            return (
              <li key={x.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-bg px-3 py-2">
                <span aria-hidden="true">{s?.avatar}</span><span className="font-semibold">{s?.pseudonym ?? 'Siswa'}</span>
                <span className="text-muted">{ACT_LABEL[x.kind]}</span><span className="font-semibold">{x.label}</span>
                <span className="ml-auto text-sm text-muted">{fmtDateTime(x.at)}</span>
              </li>
            );
          })}
        </ol>
      </Panel>
      <p className="text-sm text-muted">Data demo di perangkat ini. Status contoh: <StatusPill status="dikumpulkan" /> berarti menunggu catatan guru.</p>
    </TeacherPage>
  );
}
