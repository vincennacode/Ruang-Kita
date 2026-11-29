import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '../../components/ui';
import { DIFFICULTIES, type Difficulty } from '../../data/types';
import { BASE_MATERIALS } from '../../data/materi';
import { useLms } from '../../lms/LmsContext';
import { FileInput, FileLink } from '../../lms/components/FileInput';
import { TYPE_INFO, type Assignment, type AssignmentContent, type AssignmentSettings, type AssignmentStatus, type AssignmentType } from '../../lms/types';
import { nowIso, todayDate, uid } from '../../lms/util';
import { navigate } from '../../router';
import { setFlash, takeFlash } from '../../lms/flash';
import { CardsEditor, contentProblems, defaultContent, InteractiveEditor, MatchEditor, MathEditor, McEditor, PictureEditor, ShortEditor, UploadEditor } from './editors/contentEditors';
import { inputCls, labelCls, Panel, TeacherPage } from './TeacherLayout';

const TYPES = Object.keys(TYPE_INFO) as AssignmentType[];
const SETTINGS: { key: keyof AssignmentSettings; label: string; hint: string }[] = [
  { key: 'allowResume', label: 'Boleh disimpan dan dilanjutkan nanti', hint: 'Jawaban tersimpan otomatis.' },
  { key: 'allowRetry', label: 'Boleh mengulang setelah dikumpulkan', hint: 'Percobaan sebelumnya tetap tercatat.' },
  { key: 'showResult', label: 'Tampilkan hasil otomatis setelah dikumpulkan', hint: 'Untuk soal yang bisa dinilai otomatis.' },
  { key: 'readAloud', label: 'Tampilkan tombol suara', hint: 'Soal dan instruksi bisa dibacakan.' },
];

export default function AssignmentBuilder({ id }: { id?: string }) {
  const { db, saveAssignment, taskPrefill, setTaskPrefill } = useLms();
  const existing = id ? db.assignments.find((a) => a.id === id) : undefined;
  const initial = useMemo<Assignment>(() => {
    if (existing) return existing;
    const prefill = taskPrefill;
    const mat = prefill ? (prefill.startsWith('rm:') ? BASE_MATERIALS.find((m) => `rm:${m.id}` === prefill) : db.materials.find((m) => m.id === prefill)) : undefined;
    return {
      id: uid('t'), title: mat ? `Tugas: ${mat.title}` : '', description: '', instructions: '', classIds: mat && 'classIds' in mat ? mat.classIds : db.classes.slice(0, 1).map((c) => c.id),
      materialId: prefill ?? undefined, level: (mat?.level as Difficulty) ?? 'mudah', givenAt: todayDate(), settings: { ...db.teacherSettings.defaultSettings },
      attachments: [], status: 'draft', content: defaultContent('pilihan-ganda'), authorId: db.teacher.id, createdAt: nowIso(), updatedAt: nowIso(),
    };
  }, []);
  const [a, setA] = useState<Assignment>(initial);
  // The prefill is used once, then cleared so the next "Buat Tugas" starts blank.
  useEffect(() => { if (taskPrefill) setTaskPrefill(null); }, []);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState(() => takeFlash());
  const errRef = useRef<HTMLDivElement>(null);
  const hasSubmissions = db.submissions.some((s) => s.assignmentId === a.id && s.status !== 'sedang');
  if (id && !existing) return <TeacherPage title="Tugas tidak ditemukan"><p>Tugas ini sudah dihapus.</p></TeacherPage>;

  const set = <K extends keyof Assignment>(k: K, v: Assignment[K]) => { setA((x) => ({ ...x, [k]: v })); setSaved(''); };
  const setType = (t: AssignmentType) => { if (t !== a.content.type) set('content', defaultContent(t)); };

  const save = (status: AssignmentStatus) => {
    const errs: string[] = [];
    if (!a.title.trim()) errs.push('Judul tugas belum diisi.');
    if (status === 'aktif') {
      if (!a.instructions.trim()) errs.push('Instruksi pengerjaan belum diisi.');
      if (!a.classIds.length) errs.push('Pilih minimal satu kelas tujuan.');
      if (a.dueAt && a.dueAt < a.givenAt) errs.push('Tenggat tidak boleh sebelum tanggal pemberian.');
      errs.push(...contentProblems(a.content));
    }
    setErrors(errs);
    if (errs.length) { requestAnimationFrame(() => errRef.current?.focus()); return; }
    const next = { ...a, status };
    saveAssignment(next); setA(next);
    const msg = status === 'aktif' ? 'Tugas aktif. Siswa di kelas tujuan bisa melihatnya di Tugas Saya (pada perangkat ini).' : status === 'ditutup' ? 'Tugas ditutup dan tidak lagi tampil untuk siswa.' : 'Draft tersimpan di perangkat ini.';
    // A new task moves to its own edit page, so "Buat Tugas" always opens an empty form.
    if (!existing) { setFlash(msg); navigate(`guru-tugas-edit-${next.id}`); } else setSaved(msg);
  };

  const mats = [...db.materials.map((m) => ({ id: m.id, label: `${m.title}${m.status === 'draft' ? ' (draft)' : ''}` })), ...BASE_MATERIALS.map((m) => ({ id: `rm:${m.id}`, label: `Ruang Materi: ${m.title}` }))];
  const editorProps = { set: (c: AssignmentContent) => set('content', c) };
  const c = a.content;

  return (
    <TeacherPage title={existing ? `Edit tugas: ${a.title}` : 'Buat Tugas'} description="Isi informasi tugas, pilih jenisnya, lalu susun soal. Tidak ada penghitung waktu untuk siswa.">
      {errors.length > 0 && (
        <div ref={errRef} tabIndex={-1} role="alert" className="rounded-2xl border-2 border-hint bg-hint-bg p-4 text-hint outline-none">
          <p className="font-semibold">Ada {errors.length} hal yang perlu dilengkapi:</p><ul className="mt-1 list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
      {saved && <p role="status" className="rounded-2xl bg-good-bg p-3 font-semibold text-good">{saved}</p>}
      {hasSubmissions && <p className="rounded-2xl bg-sky p-3 text-sm">Tugas ini sudah dikumpulkan oleh siswa. Mengubah soal dapat membuat jawaban lama tidak cocok; pertimbangkan menduplikat tugas.</p>}

      <Panel title="Informasi tugas">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1 md:col-span-2"><label htmlFor="t-title" className={labelCls}>Judul tugas</label><input id="t-title" value={a.title} onChange={(e) => set('title', e.target.value)} className={inputCls} /></div>
          <div className="flex flex-col gap-1"><label htmlFor="t-desc" className={labelCls}>Deskripsi tugas</label><textarea id="t-desc" rows={2} value={a.description} onChange={(e) => set('description', e.target.value)} className={inputCls} /></div>
          <div className="flex flex-col gap-1"><label htmlFor="t-ins" className={labelCls}>Instruksi pengerjaan</label><textarea id="t-ins" rows={2} value={a.instructions} onChange={(e) => set('instructions', e.target.value)} className={inputCls} placeholder="Kalimat pendek, satu langkah per kalimat." /></div>
          <fieldset className="flex flex-col gap-1"><legend className={labelCls}>Kelas tujuan</legend>
            {db.classes.map((k) => <label key={k.id} className="flex min-h-[40px] items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={a.classIds.includes(k.id)} onChange={(e) => set('classIds', e.target.checked ? [...a.classIds, k.id] : a.classIds.filter((x) => x !== k.id))} />{k.name} ({k.studentIds.length} siswa)</label>)}</fieldset>
          <div className="flex flex-col gap-1"><label htmlFor="t-mat" className={labelCls}>Materi terkait</label>
            <select id="t-mat" value={a.materialId ?? ''} onChange={(e) => set('materialId', e.target.value || undefined)} className={inputCls}><option value="">Tanpa materi</option>{mats.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></div>
          <div className="flex flex-col gap-1"><label htmlFor="t-given" className={labelCls}>Tanggal pemberian</label><input id="t-given" type="date" value={a.givenAt} onChange={(e) => set('givenAt', e.target.value)} className={inputCls} /></div>
          <div className="flex flex-col gap-1"><label htmlFor="t-due" className={labelCls}>Tenggat (opsional)</label><input id="t-due" type="date" value={a.dueAt ?? ''} onChange={(e) => set('dueAt', e.target.value || undefined)} className={inputCls} /><p className="text-xs text-muted">Hanya informasi. Siswa tetap bisa mengumpulkan setelah tenggat.</p></div>
          <div className="flex flex-col gap-1"><label htmlFor="t-lvl" className={labelCls}>Tingkat kesulitan</label><select id="t-lvl" value={a.level} onChange={(e) => set('level', e.target.value as Difficulty)} className={inputCls}>{DIFFICULTIES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select></div>
          <div className="flex flex-col gap-1"><p className={labelCls}>Status saat ini</p><p className="font-semibold capitalize">{a.status}</p></div>
        </div>
      </Panel>

      <Panel title="Jenis tugas">
        <div role="radiogroup" aria-label="Jenis tugas" className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {TYPES.map((t) => {
            const on = c.type === t;
            return (
              <button key={t} type="button" role="radio" aria-checked={on} onClick={() => setType(t)}
                className={`rk-outline flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left ${on ? 'border-primary bg-sky' : 'border-line bg-surface hover:border-primary'}`}>
                <span className="flex w-full items-center gap-2 font-semibold"><span aria-hidden="true" className="text-2xl">{TYPE_INFO[t].symbol}</span>{TYPE_INFO[t].label}{on && <Check className="ml-auto h-5 w-5 text-primary" aria-hidden="true" />}</span>
                <span className="text-xs text-muted">{TYPE_INFO[t].hint}{TYPE_INFO[t].autoGraded ? ' Dinilai otomatis.' : ' Dikoreksi guru.'}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted">Mengganti jenis tugas akan mengosongkan soal yang sudah dibuat.</p>
      </Panel>

      <Panel title={`Soal: ${TYPE_INFO[c.type].label}`}>
        {c.type === 'pilihan-ganda' && <McEditor c={c} {...editorProps} />}
        {c.type === 'jawaban-singkat' && <ShortEditor c={c} {...editorProps} />}
        {c.type === 'mencocokkan' && <MatchEditor c={c} {...editorProps} />}
        {c.type === 'kalibataku' && <MathEditor c={c} level={a.level} {...editorProps} />}
        {c.type === 'gambar' && <PictureEditor c={c} {...editorProps} />}
        {c.type === 'upload' && <UploadEditor c={c} {...editorProps} />}
        {c.type === 'interaktif' && <InteractiveEditor c={c} {...editorProps} />}
        {c.type === 'kartu-komunikasi' && <CardsEditor c={c} {...editorProps} />}
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Pengaturan pengerjaan">
          <ul className="flex flex-col gap-2">
            {SETTINGS.map((s) => (
              <li key={s.key}><label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl bg-bg p-3">
                <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--primary)]" checked={a.settings[s.key]} onChange={(e) => set('settings', { ...a.settings, [s.key]: e.target.checked })} />
                <span><span className="font-semibold">{s.label}</span><span className="block text-sm text-muted">{s.hint}</span></span></label></li>
            ))}
            <li className="rounded-xl bg-bg p-3 text-sm text-muted">Penghitung waktu mundur tidak digunakan. Siswa mengerjakan sesuai temponya.</li>
          </ul>
        </Panel>
        <Panel title="Lampiran">
          <div className="flex flex-col gap-3">
            {a.attachments.map((f, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3 rounded-xl bg-bg p-3"><FileLink file={f} /><Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => set('attachments', a.attachments.filter((_, j) => j !== i))}>Hapus<span className="sr-only"> lampiran {f.name}</span></Button></div>
            ))}
            {a.attachments.length < 3 && <FileInput key={a.attachments.length} label="Tambah lampiran" rule={{ mime: ['application/pdf', 'image/jpeg', 'image/png', 'audio/mpeg'], ext: '.pdf,.jpg,.jpeg,.png,.mp3', maxMb: 1, label: 'PDF, JPG, PNG, MP3' }} onChange={(f) => f && set('attachments', [...a.attachments, f])} />}
          </div>
        </Panel>
      </div>

      <div className="sticky bottom-[calc(env(safe-area-inset-bottom,0px)+72px)] z-20 flex flex-wrap gap-3 rounded-2xl border border-line bg-surface p-3 shadow-lift md:bottom-4">
        <Button variant="soft" onClick={() => save('draft')}>Simpan draft</Button>
        <Button onClick={() => save('aktif')}>{a.status === 'aktif' ? 'Simpan perubahan' : 'Aktifkan tugas'}</Button>
        {a.status === 'aktif' && <Button variant="soft" onClick={() => save('ditutup')}>Tutup tugas</Button>}
        {existing && <Button variant="ghost" onClick={() => navigate('guru-pengumpulan')}>Lihat pengumpulan</Button>}
      </div>
    </TeacherPage>
  );
}
