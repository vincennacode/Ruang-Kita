import { useLms } from '../../lms/LmsContext';
import { studentSummary } from '../../lms/stats';
import { StatusPill } from '../../lms/components/StatusPill';
import { TYPE_INFO } from '../../lms/types';
import { fmtDateTime } from '../../lms/util';
import { href } from '../../router';
import { ACT_LABEL } from './Dashboard';
import { Meter } from './Progress';
import { Panel, TeacherPage } from './TeacherLayout';

export default function StudentProgress({ id }: { id: string }) {
  const { db } = useLms();
  const s = db.students.find((x) => x.id === id);
  if (!s) return <TeacherPage title="Siswa tidak ditemukan"><a className="font-semibold text-primary underline" href={href('guru-progres')}>Kembali</a></TeacherPage>;
  const sum = studentSummary(db, id);

  // Activity in the last 14 days, one cell per day.
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (13 - i)); return d; });
  const perDay = days.map((d) => { const next = new Date(d); next.setDate(d.getDate() + 1); return sum.acts.filter((x) => { const t = new Date(x.at); return t >= d && t < next; }).length; });
  const maxDay = Math.max(1, ...perDay);
  const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric' });
  const materials = [...new Map(sum.acts.filter((x) => x.kind === 'materi-dibuka').map((x) => [x.ref, x])).values()];

  return (
    <TeacherPage title={`${s.avatar} ${s.pseudonym}`} description="Ringkasan belajar individu. Gunakan sebagai bahan diskusi dengan orang tua/wali dan untuk menyesuaikan PPI, bukan untuk membandingkan siswa.">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-4"><Meter label="Tugas dikumpulkan" value={sum.submitted} max={sum.assigned} /></div>
        <div className="rounded-2xl border border-line bg-surface p-4"><Meter label="Materi dibuka" value={sum.materialsOpened} /></div>
        <div className="rounded-2xl border border-line bg-surface p-4"><Meter label="Aktivitas diselesaikan" value={sum.activitiesDone} /></div>
      </div>

      <Panel title="Aktivitas 14 hari terakhir">
        <ol className="grid grid-cols-7 gap-2">
          {days.map((d, i) => (
            <li key={i} className="flex flex-col items-center gap-1">
              <span className="flex h-16 w-full items-end overflow-hidden rounded-lg bg-bg" aria-hidden="true"><span className="w-full rounded-lg bg-primary" style={{ height: `${(perDay[i] / maxDay) * 100}%` }} /></span>
              <span className="text-xs font-semibold tabular-nums">{perDay[i]}</span>
              <span className="text-[0.65rem] text-muted">{dayFmt.format(d)}</span>
              <span className="sr-only">{perDay[i]} aktivitas</span>
            </li>
          ))}
        </ol>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Tugas dan catatan guru">
          <ul className="flex flex-col gap-3">
            {sum.pairs.map((p) => (
              <li key={p.a.id} className="rounded-xl bg-bg p-3">
                <div className="flex flex-wrap items-center gap-2"><span aria-hidden="true">{TYPE_INFO[p.a.content.type].symbol}</span><span className="flex-1 font-semibold">{p.a.title}</span><StatusPill status={p.status} /></div>
                {p.sub?.auto && <p className="mt-1 text-sm">Hasil otomatis: {p.sub.auto.correct}/{p.sub.auto.total} tepat</p>}
                {p.sub?.feedback && <p className="mt-1 text-sm"><span className="font-semibold">Catatan: </span>{p.sub.feedback}</p>}
                {p.sub && p.status !== 'sedang' && <a href={href(`guru-koreksi-${p.sub.id}`)} className="mt-1 inline-block text-sm font-semibold text-primary underline">Buka jawaban</a>}
              </li>
            ))}
            {!sum.pairs.length && <li className="text-muted">Belum ada tugas aktif.</li>}
          </ul>
        </Panel>
        <div className="flex flex-col gap-6">
          <Panel title="Materi yang telah dibuka">
            {materials.length ? <ul className="flex flex-col gap-1">{materials.map((m) => <li key={m.ref} className="flex justify-between gap-2 text-sm"><span className="font-semibold">{m.label}</span><span className="text-muted">{fmtDateTime(m.at)}</span></li>)}</ul> : <p className="text-muted">Belum ada.</p>}
          </Panel>
          <Panel title="Riwayat aktivitas">
            <ol className="flex flex-col gap-1.5">
              {[...sum.acts].sort((x, y) => y.at.localeCompare(x.at)).slice(0, 15).map((x) => (
                <li key={x.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-bg px-3 py-1.5 text-sm"><span>{ACT_LABEL[x.kind]} <span className="font-semibold">{x.label}</span></span><span className="text-muted">{fmtDateTime(x.at)}</span></li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </TeacherPage>
  );
}
