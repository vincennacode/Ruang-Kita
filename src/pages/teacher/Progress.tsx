import { useState } from 'react';
import { useLms } from '../../lms/LmsContext';
import { studentSummary } from '../../lms/stats';
import { fmtDateTime } from '../../lms/util';
import { href } from '../../router';
import { inputCls, labelCls, TeacherPage } from './TeacherLayout';

export function Meter({ label, value, max, suffix }: { label: string; value: number; max?: number; suffix?: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm"><span>{label}</span><span className="font-semibold tabular-nums">{max != null ? `${value} dari ${max}` : value}{suffix ?? ''}</span></div>
      {max != null && <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-line" aria-hidden="true"><div className="h-full rounded-full bg-primary" style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div>}
    </div>
  );
}

export default function Progress() {
  const { db } = useLms();
  const [cls, setCls] = useState('semua');
  const students = db.students.filter((s) => (cls === 'semua' ? s.classIds.length > 0 : s.classIds.includes(cls))).sort((a, b) => a.pseudonym.localeCompare(b.pseudonym));
  return (
    <TeacherPage title="Progress Siswa" description="Perkembangan setiap siswa dibandingkan dengan dirinya sendiri. Tidak ada peringkat atau perbandingan antarsiswa.">
      <div className="flex flex-col gap-1 self-start"><label htmlFor="pf-c" className={labelCls}>Kelas</label><select id="pf-c" value={cls} onChange={(e) => setCls(e.target.value)} className={inputCls}><option value="semua">Semua kelas</option>{db.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <p className="text-sm text-muted">Diurutkan menurut abjad nama samaran.</p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {students.map((s) => {
          const sum = studentSummary(db, s.id);
          return (
            <li key={s.id}>
              <a href={href(`guru-progres-${s.id}`)} className="flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-4 no-underline hover:border-primary">
                <span className="flex items-center gap-3"><span className="text-3xl" aria-hidden="true">{s.avatar}</span><span className="flex-1"><span className="block font-semibold text-ink">{s.pseudonym}</span><span className="block text-xs text-muted">{s.classIds.map((id) => db.classes.find((c) => c.id === id)?.name).join(', ')}</span></span></span>
                <span className="flex flex-col gap-2 text-ink">
                  <Meter label="Tugas dikumpulkan" value={sum.submitted} max={sum.assigned} />
                  <Meter label="Materi dibuka" value={sum.materialsOpened} />
                  <Meter label="Aktivitas diselesaikan" value={sum.activitiesDone} />
                </span>
                <span className="mt-auto text-xs text-muted">{sum.lastActive ? `Terakhir aktif ${fmtDateTime(sum.lastActive)}` : 'Belum ada aktivitas tercatat'}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </TeacherPage>
  );
}
