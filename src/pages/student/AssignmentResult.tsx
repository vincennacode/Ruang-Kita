import { MessageSquareHeart, RotateCcw } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Symbol } from '../../components/ui';
import { useLms, studentAssignments } from '../../lms/LmsContext';
import { AnswerReview } from '../../lms/components/AnswerReview';
import { StatusPill } from '../../lms/components/StatusPill';
import { TYPE_INFO } from '../../lms/types';
import { fmtDateTime } from '../../lms/util';
import { href, navigate } from '../../router';
import { RoleGate } from '../auth/RoleGate';

function Result({ id }: { id: string }) {
  const { db, me, submissionFor, retry } = useLms();
  const a = me ? studentAssignments(db, me).find((x) => x.id === id) : undefined;
  const sub = a && me ? submissionFor(a.id, me.id) : undefined;
  if (!a || !sub || !me) {
    return <div className="rk-gutter"><div className="mx-auto max-w-xl py-20 text-center"><h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none">Belum ada hasil</h1><a className="mt-4 inline-block font-semibold text-primary underline" href={href('tugas-saya')}>Kembali ke Tugas Saya</a></div></div>;
  }
  const graded = sub.status === 'dinilai' || sub.status === 'perlu-perbaikan';
  const showCorrect = a.settings.showResult || graded;
  const canRetry = a.settings.allowRetry && (sub.status === 'dikumpulkan' || sub.status === 'dinilai');

  return (
    <>
      <PageHeader title={`Hasil: ${a.title}`} intro={TYPE_INFO[a.content.type].label} tint="mint" back={{ to: 'tugas-saya', label: 'Kembali ke Tugas Saya' }} symbol={<Symbol symbol={TYPE_INFO[a.content.type].symbol} className="text-4xl" />}>
        <div className="flex flex-wrap items-center gap-3"><StatusPill status={sub.status} />{sub.submittedAt && <span className="text-sm text-muted">Dikumpulkan {fmtDateTime(sub.submittedAt)}</span>}{sub.attempt > 1 && <span className="text-sm text-muted">Percobaan ke-{sub.attempt}</span>}</div>
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 py-8">
          {graded && sub.feedback ? (
            <section aria-labelledby="fb" className="flex items-start gap-4 rounded-blob bg-good-bg p-6">
              <MessageSquareHeart className="h-10 w-10 shrink-0 text-good" aria-hidden="true" />
              <div>
                <h2 id="fb" className="text-2xl font-bold text-good">Catatan dari {db.teacher.displayName}</h2>
                <p className="mt-1 text-lg">{sub.feedback}</p>
                {db.teacherSettings.showGrades && sub.grade != null && <p className="mt-2 text-sm text-muted">Nilai: {sub.grade}</p>}
              </div>
            </section>
          ) : (
            <p className="rounded-2xl bg-sky p-4 text-lg">Guru belum memberi catatan. Catatan akan muncul di sini dan di Beranda kamu.</p>
          )}
          {showCorrect && sub.auto && (
            <p className="rounded-2xl bg-bg p-4 text-lg"><span className="font-semibold">{sub.auto.correct} dari {sub.auto.total}</span> sudah tepat. Yang lain bisa kita latih lagi bersama.</p>
          )}
          <section aria-labelledby="jw"><h2 id="jw" className="mb-3 text-2xl font-bold">Jawabanmu</h2><AnswerReview a={a} answers={sub.answers} showCorrectness={showCorrect} audience="siswa" /></section>
          <div className="flex flex-wrap gap-3">
            {sub.status === 'perlu-perbaikan' && <Button onClick={() => navigate(`tugas-${a.id}`)}>Perbaiki tugas</Button>}
            {canRetry && <Button variant="soft" onClick={() => { retry(a.id); navigate(`tugas-${a.id}`); }}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Kerjakan lagi</Button>}
            <Button variant="soft" onClick={() => navigate('tugas-saya')}>Kembali ke Tugas Saya</Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function AssignmentResult({ id }: { id: string }) { return <RoleGate role="siswa"><Result id={id} /></RoleGate>; }
