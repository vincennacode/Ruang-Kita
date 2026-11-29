import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Save, Send } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, SpeakButton, Symbol } from '../../components/ui';
import { useLms, studentAssignments } from '../../lms/LmsContext';
import { answerProgress } from '../../lms/grading';
import { materialLink } from '../../lms/links';
import { FileLink } from '../../lms/components/FileInput';
import { TYPE_INFO, type Answers } from '../../lms/types';
import { fmtDate, fmtDateTime } from '../../lms/util';
import { href, navigate } from '../../router';
import { useSettings } from '../../context/SettingsContext';
import { RoleGate } from '../auth/RoleGate';
import { CardsWorker, InteractiveWorker, itemCount, MatchWorker, MathWorker, McWorker, PictureWorker, ShortWorker, UploadWorker, type WorkerProps } from './work/Workers';

function Work({ id }: { id: string }) {
  const { db, me, submissionFor, saveProgress, submit } = useLms();
  const { cue, settings: a11y } = useSettings();
  const a = me ? studentAssignments(db, me).find((x) => x.id === id) : undefined;
  const sub = a && me ? submissionFor(a.id, me.id) : undefined;
  const [answers, setAnswers] = useState<Answers>(() => (sub && (sub.status === 'sedang' || sub.status === 'perlu-perbaikan') ? sub.answers : {}));
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [saved, setSaved] = useState('');
  const [done, setDone] = useState(false);
  const confirmRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (confirming) confirmRef.current?.focus(); }, [confirming]);
  const alreadySubmitted = !done && !!sub && (sub.status === 'dikumpulkan' || sub.status === 'dinilai');
  useEffect(() => { if (alreadySubmitted && a) navigate(`hasil-${a.id}`); }, [alreadySubmitted, a]);

  if (!a || !me) {
    return (
      <div className="rk-gutter"><div className="mx-auto max-w-xl py-20 text-center">
        <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none">Tugas tidak ditemukan</h1>
        <p className="mt-2 text-muted">Tugas ini mungkin bukan untuk kelasmu atau sudah ditutup.</p>
        <a href={href('tugas-saya')} className="mt-4 inline-block font-semibold text-primary underline">Kembali ke Tugas Saya</a>
      </div></div>
    );
  }
  if (alreadySubmitted) return null;

  const info = TYPE_INFO[a.content.type];
  const total = itemCount(a);
  const prog = answerProgress(a, answers);
  const mat = materialLink(db, a.materialId);
  const readAloud = a.settings.readAloud && a11y.voice;

  const set = (key: string, v: unknown) => {
    setAnswers((prev) => {
      const next = { ...prev, [key]: v };
      if (a.settings.allowResume) saveProgress(a.id, next);
      return next;
    });
    setSaved('');
  };
  const saveNow = () => { saveProgress(a.id, answers); setSaved(`Tersimpan di perangkat ini, ${fmtDateTime(new Date().toISOString())}.`); cue('tap'); };
  const doSubmit = () => { submit(a.id, answers); cue('success'); setDone(true); setConfirming(false); window.scrollTo({ top: 0 }); };

  if (done) {
    return (
      <div className="rk-gutter"><div className="mx-auto flex max-w-2xl flex-col items-center gap-5 py-16 text-center" role="status">
        <CheckCircle2 className="h-20 w-20 text-good" aria-hidden="true" />
        <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none">Tugasmu sudah dikumpulkan!</h1>
        <p className="text-lg">Terima kasih sudah mengerjakan <span className="font-semibold">{a.title}</span> dengan sabar.</p>
        <p className="rounded-2xl bg-sky p-4 text-sm text-muted">Mode demo: jawaban tersimpan di peramban perangkat ini. Guru bisa melihatnya di Ruang Guru pada perangkat yang sama. Pengiriman antarperangkat memerlukan server.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={() => navigate(`hasil-${a.id}`)}>Lihat hasil</Button>
          <Button variant="soft" onClick={() => navigate('tugas-saya')}>Kembali ke Tugas Saya</Button>
        </div>
      </div></div>
    );
  }

  const props: WorkerProps = { a, answers, set, index, readAloud };
  const W = { 'pilihan-ganda': McWorker, gambar: PictureWorker, 'jawaban-singkat': ShortWorker, kalibataku: MathWorker, mencocokkan: MatchWorker, upload: UploadWorker, interaktif: InteractiveWorker, 'kartu-komunikasi': CardsWorker }[a.content.type];

  return (
    <>
      <PageHeader title={a.title} intro={a.description} tint="sky" back={{ to: 'tugas-saya', label: 'Kembali ke Tugas Saya' }} symbol={<Symbol symbol={info.symbol} className="text-4xl" />}>
        <div className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
          <div className="flex items-start gap-3">
            {readAloud && <SpeakButton text={a.instructions} label="Dengarkan instruksi" />}
            <p className="text-lg"><span className="font-semibold">Instruksi: </span>{a.instructions}</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            <span>Jenis: {info.label}</span>
            {a.dueAt && <span>Tenggat: {fmtDate(a.dueAt)} (tidak ada hitungan waktu)</span>}
            {mat && <a href={href(mat.route)} className="inline-flex items-center gap-1 font-semibold text-primary underline"><BookOpen className="h-4 w-4" aria-hidden="true" /> Materi pendukung: {mat.title}</a>}
          </div>
          {a.attachments.length > 0 && <div className="flex flex-col gap-2"><p className="text-sm font-semibold">Lampiran dari guru:</p>{a.attachments.map((f) => <FileLink key={f.name} file={f} />)}</div>}
        </div>
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 py-8">
          <div>
            <div className="mb-1 flex justify-between text-sm font-semibold"><span>{total > 1 ? `Soal ${index + 1} dari ${total}` : 'Tugas'}</span><span>{prog.answered} dari {prog.total} terjawab</span></div>
            <div className="h-4 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Kemajuan pengerjaan" aria-valuemin={0} aria-valuemax={prog.total} aria-valuenow={prog.answered}>
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(prog.answered / Math.max(1, prog.total)) * 100}%` }} />
            </div>
          </div>

          <section aria-label="Soal" className="rk-card rounded-blob bg-surface p-5 shadow-soft sm:p-8"><W key={index} {...props} /></section>

          {total > 1 && (
            <nav aria-label="Pindah soal" className="flex flex-wrap items-center justify-between gap-3">
              <Button variant="soft" onClick={() => setIndex(index - 1)} disabled={index === 0}><ArrowLeft className="h-5 w-5" aria-hidden="true" /> Sebelumnya</Button>
              <ol className="flex flex-wrap gap-1.5">
                {Array.from({ length: total }).map((_, i) => (
                  <li key={i}><button type="button" onClick={() => setIndex(i)} aria-current={i === index ? 'step' : undefined} aria-label={`Soal ${i + 1}`}
                    className={`h-10 w-10 rounded-full border-2 font-semibold ${i === index ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface'}`}>{i + 1}</button></li>
                ))}
              </ol>
              <Button onClick={() => setIndex(index + 1)} disabled={index === total - 1}>Berikutnya <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
            </nav>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            {a.settings.allowResume && <Button variant="soft" onClick={saveNow}><Save className="h-5 w-5" aria-hidden="true" /> Simpan dulu</Button>}
            <Button variant="accent" className="text-lg" onClick={() => setConfirming(true)}><Send className="h-5 w-5" aria-hidden="true" /> Kumpulkan tugas</Button>
            <p className="text-sm text-muted" aria-live="polite">{saved || (a.settings.allowResume ? 'Jawaban tersimpan otomatis di perangkat ini. Kamu bisa lanjut kapan saja.' : 'Guru meminta tugas ini dikerjakan sekali jalan. Tidak ada batas waktu.')}</p>
          </div>

          {confirming && (
            <div ref={confirmRef} tabIndex={-1} role="alertdialog" aria-labelledby="cf-t" aria-describedby="cf-d" className="flex flex-col gap-3 rounded-blob border-[3px] border-primary bg-sky p-6 outline-none">
              <h2 id="cf-t" className="text-2xl font-bold">Kumpulkan sekarang?</h2>
              <p id="cf-d" className="text-lg">Kamu sudah menjawab {prog.answered} dari {prog.total}. {prog.answered < prog.total ? 'Yang belum dijawab boleh tetap dikumpulkan, atau kembali dulu untuk melengkapi.' : 'Semua sudah terjawab.'}</p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={doSubmit}><Send className="h-5 w-5" aria-hidden="true" /> Ya, kumpulkan</Button>
                <Button variant="soft" onClick={() => setConfirming(false)}>Kembali mengerjakan</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function AssignmentWork({ id }: { id: string }) {
  return <RoleGate role="siswa"><Work id={id} /></RoleGate>;
}
