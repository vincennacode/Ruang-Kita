import { useState } from 'react';
import { ArrowLeft, ArrowRight, Save } from 'lucide-react';
import { Button } from '../../components/ui';
import { useLms } from '../../lms/LmsContext';
import { AnswerReview } from '../../lms/components/AnswerReview';
import { StatusPill } from '../../lms/components/StatusPill';
import { TYPE_INFO } from '../../lms/types';
import { fmtDateTime } from '../../lms/util';
import { href, navigate } from '../../router';
import { inputCls, labelCls, Panel, TeacherPage } from './TeacherLayout';

export default function Grading({ id }: { id: string }) {
  const { db, grade } = useLms();
  const sub = db.submissions.find((s) => s.id === id);
  const a = sub && db.assignments.find((x) => x.id === sub.assignmentId);
  const st = sub && db.students.find((x) => x.id === sub.studentId);
  const [feedback, setFeedback] = useState(sub?.feedback ?? '');
  const [score, setScore] = useState(sub?.grade != null ? String(sub.grade) : '');
  const [status, setStatus] = useState<'dinilai' | 'perlu-perbaikan'>(sub?.status === 'perlu-perbaikan' ? 'perlu-perbaikan' : 'dinilai');
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState('');
  if (!sub || !a || !st) return <TeacherPage title="Pengumpulan tidak ditemukan"><a href={href('guru-pengumpulan')} className="font-semibold text-primary underline">Kembali</a></TeacherPage>;

  const queue = db.submissions.filter((s) => s.status === 'dikumpulkan' && s.id !== sub.id);
  const save = () => {
    if (!feedback.trim()) { setErr('Tulis catatan untuk siswa. Catatan membantu siswa memahami perkembangannya.'); document.getElementById('g-fb')?.focus(); return; }
    let g: number | null = null;
    if (score.trim()) { const n = Number(score); if (!Number.isFinite(n) || n < 0 || n > 100) { setErr('Nilai harus angka 0 sampai 100, atau kosongkan.'); document.getElementById('g-score')?.focus(); return; } g = Math.round(n); }
    grade(sub.id, { feedback: feedback.trim(), grade: g, status });
    setErr(''); setSaved(`Catatan tersimpan. ${st.pseudonym} akan melihatnya di Beranda dan halaman hasil (di perangkat ini).`);
  };

  return (
    <TeacherPage title={`Koreksi: ${a.title}`} description={`${TYPE_INFO[a.content.type].label}`} actions={<Button variant="soft" onClick={() => navigate('guru-pengumpulan')}><ArrowLeft className="h-5 w-5" aria-hidden="true" /> Daftar pengumpulan</Button>}>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-4">
        <span className="text-4xl" aria-hidden="true">{st.avatar}</span>
        <div className="min-w-0 flex-1"><p className="text-lg font-semibold">{st.pseudonym}</p><p className="text-sm text-muted">Dikumpulkan {fmtDateTime(sub.submittedAt)} · percobaan ke-{sub.attempt}</p></div>
        <StatusPill status={sub.status} />
        {sub.auto && <span className="rounded-full bg-bg px-3 py-1 text-sm font-semibold">Otomatis: {sub.auto.correct}/{sub.auto.total} tepat</span>}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Jawaban siswa"><AnswerReview a={a} answers={sub.answers} showCorrectness audience="guru" /></Panel>
        <div className="flex flex-col gap-6">
          <Panel title="Catatan dan nilai">
            <form onSubmit={(e) => { e.preventDefault(); save(); }} noValidate className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="g-fb" className={labelCls}>Catatan untuk siswa</label>
                <textarea id="g-fb" rows={5} value={feedback} onChange={(e) => { setFeedback(e.target.value); setSaved(''); }} className={inputCls} aria-describedby="g-fb-h" />
                <p id="g-fb-h" className="text-xs text-muted">Sebutkan yang sudah baik, lalu satu langkah berikutnya. Hindari kata yang mempermalukan.</p>
              </div>
              <div className="flex flex-col gap-1">
                <p className={labelCls}>Templat catatan</p>
                <div className="flex flex-col gap-1.5">{db.teacherSettings.feedbackTemplates.map((t) => <button key={t} type="button" onClick={() => setFeedback((f) => (f ? `${f} ${t}` : t))} className="rk-outline rounded-xl border-2 border-line bg-bg px-3 py-2 text-left text-sm hover:border-primary">+ {t}</button>)}</div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1"><label htmlFor="g-score" className={labelCls}>Nilai (opsional, 0–100)</label><input id="g-score" inputMode="numeric" value={score} onChange={(e) => setScore(e.target.value)} className={inputCls} /></div>
                <fieldset className="flex flex-col gap-1"><legend className={labelCls}>Status penilaian</legend>
                  {(['dinilai', 'perlu-perbaikan'] as const).map((s) => <label key={s} className="flex min-h-[36px] items-center gap-2"><input type="radio" name="g-st" checked={status === s} onChange={() => setStatus(s)} className="h-5 w-5 accent-[var(--primary)]" />{s === 'dinilai' ? 'Sudah dinilai' : 'Boleh diperbaiki siswa'}</label>)}</fieldset>
              </div>
              {!db.teacherSettings.showGrades && <p className="text-xs text-muted">Nilai angka tidak ditampilkan ke siswa (bisa diubah di Pengaturan). Siswa selalu melihat catatan Anda.</p>}
              {err && <p role="alert" className="font-semibold text-hint">⚠ {err}</p>}
              {saved && <p role="status" className="rounded-xl bg-good-bg p-3 font-semibold text-good">{saved}</p>}
              <Button type="submit" className="self-start"><Save className="h-5 w-5" aria-hidden="true" /> Simpan catatan</Button>
            </form>
          </Panel>
          {queue.length > 0 && <Button variant="soft" className="self-start" onClick={() => navigate(`guru-koreksi-${queue[0].id}`)}>Koreksi berikutnya ({queue.length}) <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>}
        </div>
      </div>
    </TeacherPage>
  );
}
