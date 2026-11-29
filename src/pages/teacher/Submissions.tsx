import { useState } from 'react';
import { useLms } from '../../lms/LmsContext';
import { assignmentPairs } from '../../lms/stats';
import { StatusPill } from '../../lms/components/StatusPill';
import { SUBMISSION_LABEL, TYPE_INFO, type SubmissionStatus } from '../../lms/types';
import { fmtDateTime } from '../../lms/util';
import { href } from '../../router';
import { inputCls, labelCls, TeacherPage } from './TeacherLayout';

export default function Submissions() {
  const { db } = useLms();
  const [cls, setCls] = useState('semua');
  const [task, setTask] = useState('semua');
  const [st, setSt] = useState<'semua' | SubmissionStatus | 'belum'>('dikumpulkan');
  const pairs = assignmentPairs(db, { includeInactive: true, classId: cls === 'semua' ? undefined : cls }).filter((p) => p.a.status !== 'draft');
  const list = pairs.filter((p) => (task === 'semua' || p.a.id === task) && (st === 'semua' || p.status === st))
    .sort((x, y) => (y.sub?.submittedAt ?? y.sub?.updatedAt ?? '').localeCompare(x.sub?.submittedAt ?? x.sub?.updatedAt ?? ''));
  const count = (s: string) => pairs.filter((p) => (task === 'semua' || p.a.id === task) && p.status === s).length;

  return (
    <TeacherPage title="Pengumpulan Tugas" description="Buka jawaban siswa, beri catatan, dan nilai bila perlu.">
      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1"><label htmlFor="sf-c" className={labelCls}>Kelas</label><select id="sf-c" value={cls} onChange={(e) => setCls(e.target.value)} className={inputCls}><option value="semua">Semua kelas</option>{db.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="flex flex-col gap-1"><label htmlFor="sf-t" className={labelCls}>Tugas</label><select id="sf-t" value={task} onChange={(e) => setTask(e.target.value)} className={inputCls}><option value="semua">Semua tugas</option>{db.assignments.filter((a) => a.status !== 'draft').map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select></div>
        <div className="flex flex-col gap-1"><label htmlFor="sf-s" className={labelCls}>Status</label><select id="sf-s" value={st} onChange={(e) => setSt(e.target.value as typeof st)} className={inputCls}><option value="semua">Semua status</option>{(['dikumpulkan', 'dinilai', 'perlu-perbaikan', 'sedang', 'belum'] as const).map((s) => <option key={s} value={s}>{SUBMISSION_LABEL[s]} ({count(s)})</option>)}</select></div>
      </div>
      <p className="font-semibold" aria-live="polite">{list.length} baris</p>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[720px] text-left">
          <caption className="sr-only">Pengumpulan tugas</caption>
          <thead className="bg-bg text-sm"><tr><th scope="col" className="p-3">Siswa</th><th scope="col" className="p-3">Tugas</th><th scope="col" className="p-3">Status</th><th scope="col" className="p-3">Waktu</th><th scope="col" className="p-3">Hasil otomatis</th><th scope="col" className="p-3"><span className="sr-only">Aksi</span></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={`${p.a.id}-${p.s.id}`} className="border-t border-line bg-surface">
                <th scope="row" className="p-3 font-semibold"><span aria-hidden="true">{p.s.avatar} </span>{p.s.pseudonym}</th>
                <td className="p-3"><span className="block">{p.a.title}</span><span className="text-sm text-muted">{TYPE_INFO[p.a.content.type].label}</span></td>
                <td className="p-3"><StatusPill status={p.status} /></td>
                <td className="p-3 text-sm">{p.sub?.submittedAt ? fmtDateTime(p.sub.submittedAt) : p.sub ? `diperbarui ${fmtDateTime(p.sub.updatedAt)}` : '—'}</td>
                <td className="p-3 text-sm tabular-nums">{p.sub?.auto ? `${p.sub.auto.correct}/${p.sub.auto.total} tepat` : TYPE_INFO[p.a.content.type].autoGraded ? '—' : 'dikoreksi guru'}</td>
                <td className="p-3 text-right">{p.sub && p.status !== 'sedang' ? <a href={href(`guru-koreksi-${p.sub.id}`)} className="inline-flex min-h-[40px] items-center rounded-full bg-primary px-4 text-sm font-semibold text-on-primary no-underline">{p.status === 'dikumpulkan' ? 'Koreksi' : 'Buka'}<span className="sr-only"> tugas {p.s.pseudonym}</span></a> : <span className="text-sm text-muted">{p.status === 'sedang' ? 'belum dikumpulkan' : '—'}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {list.length === 0 && <p className="text-muted">Tidak ada data untuk saringan ini.</p>}
    </TeacherPage>
  );
}
