import { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CircleHelp, Copy, Eye, FileText, Heading, Image, Info, Music, Paperclip, PencilLine, Plus, Shapes, Trash2, Video } from 'lucide-react';
import { Button } from '../../components/ui';
import { DIFFICULTIES, type Difficulty } from '../../data/types';
import { useLms } from '../../lms/LmsContext';
import { BlocksView } from '../../lms/components/BlocksView';
import { FileInput } from '../../lms/components/FileInput';
import { LMS_CATEGORIES, type Block, type BlockKind, type LmsCategory, type LmsMaterial, type PublishStatus, type StoredFile } from '../../lms/types';
import { nowIso, uid } from '../../lms/util';
import { navigate } from '../../router';
import { setFlash, takeFlash } from '../../lms/flash';
import { inputCls, labelCls, Panel, TeacherPage } from './TeacherLayout';

const KINDS: { kind: BlockKind; label: string; icon: typeof Heading }[] = [
  { kind: 'heading', label: 'Judul bagian', icon: Heading },
  { kind: 'paragraph', label: 'Paragraf', icon: FileText },
  { kind: 'instruction', label: 'Instruksi', icon: Info },
  { kind: 'visual', label: 'Konten visual', icon: Shapes },
  { kind: 'image', label: 'Gambar', icon: Image },
  { kind: 'video', label: 'Video', icon: Video },
  { kind: 'audio', label: 'Audio', icon: Music },
  { kind: 'question', label: 'Pertanyaan', icon: CircleHelp },
  { kind: 'file', label: 'File pendukung', icon: Paperclip },
];
const kindLabel = (k: BlockKind) => KINDS.find((x) => x.kind === k)!.label;

function newBlock(kind: BlockKind): Block {
  const id = uid('b');
  switch (kind) {
    case 'heading': return { id, kind, text: '' };
    case 'paragraph': return { id, kind, text: '' };
    case 'instruction': return { id, kind, text: '' };
    case 'visual': return { id, kind, symbols: '', caption: '' };
    case 'image': return { id, kind, src: '', alt: '', caption: '' };
    case 'video': return { id, kind, url: '', title: '', captionsUrl: '', transcript: '' };
    case 'audio': return { id, kind, src: '', transcript: '' };
    case 'question': return { id, kind, prompt: '', options: ['', ''], answer: 0, feedback: '' };
    case 'file': return { id, kind, file: { name: '', type: '', size: 0 }, description: '' };
  }
}

/** Returns a human-readable problem for a block, or '' when it is complete. */
function blockProblem(b: Block): string {
  switch (b.kind) {
    case 'heading': case 'paragraph': case 'instruction': return b.text.trim() ? '' : 'teksnya masih kosong';
    case 'visual': return b.symbols.trim() && b.caption.trim() ? '' : 'isi simbol dan keterangannya';
    case 'image': return !b.src ? 'pilih gambar' : !b.alt.trim() ? 'isi teks alternatif (alt) untuk pembaca layar' : '';
    case 'video': return !b.url.trim() ? 'isi tautan video' : !b.transcript.trim() ? 'isi transkrip agar bisa diakses siswa Tuli' : '';
    case 'audio': return !b.src ? 'pilih file audio' : !b.transcript.trim() ? 'isi transkrip audio' : '';
    case 'question': return !b.prompt.trim() ? 'isi pertanyaannya' : b.options.filter((o) => o.trim()).length < 2 ? 'isi minimal 2 pilihan' : !b.options[b.answer]?.trim() ? 'pilih jawaban yang benar' : '';
    case 'file': return b.file.name ? '' : 'pilih file';
  }
}

function BlockEditor({ b, onChange }: { b: Block; onChange: (b: Block) => void }) {
  const id = b.id;
  const text = (label: string, value: string, key: string, area = false, hint?: string) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={`${id}-${key}`} className={labelCls}>{label}</label>
      {area ? <textarea id={`${id}-${key}`} rows={3} value={value} onChange={(e) => onChange({ ...b, [key]: e.target.value } as Block)} className={inputCls} />
        : <input id={`${id}-${key}`} value={value} onChange={(e) => onChange({ ...b, [key]: e.target.value } as Block)} className={inputCls} />}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
  switch (b.kind) {
    case 'heading': return text('Teks judul', b.text, 'text');
    case 'paragraph': return text('Isi paragraf', b.text, 'text', true, 'Gunakan kalimat pendek dan sederhana.');
    case 'instruction': return text('Instruksi untuk siswa', b.text, 'text', true, 'Satu instruksi, satu langkah.');
    case 'visual': return <div className="grid gap-3 sm:grid-cols-2">{text('Simbol / emoji', b.symbols, 'symbols', false, 'Contoh: 🍎 🍌 🍊')}{text('Keterangan', b.caption, 'caption')}</div>;
    case 'image': return (
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <FileInput label="Unggah gambar" rule={{ mime: ['image/jpeg', 'image/png', 'image/webp'], ext: '.jpg,.jpeg,.png,.webp', maxMb: 1, label: 'JPG, PNG, WEBP' }}
            value={b.src.startsWith('data:') ? { name: 'gambar', type: 'image/', size: 0, dataUrl: b.src } : undefined} onChange={(fl) => onChange({ ...b, src: fl?.dataUrl ?? '' })} />
          {text('Atau tautan gambar (https://…)', b.src.startsWith('data:') ? '' : b.src, 'src')}
        </div>
        <div className="flex flex-col gap-3">{text('Teks alternatif (wajib)', b.alt, 'alt', true, 'Jelaskan isi gambar untuk siswa yang memakai pembaca layar.')}{text('Keterangan (opsional)', b.caption ?? '', 'caption')}</div>
      </div>
    );
    case 'video': return (
      <div className="grid gap-3 sm:grid-cols-2">
        {text('Tautan file video (.mp4)', b.url, 'url', false, 'Video diputar dengan tombol, tidak otomatis.')}{text('Judul video', b.title, 'title')}
        {text('Tautan subtitle WebVTT (.vtt)', b.captionsUrl ?? '', 'captionsUrl', false, 'Disarankan untuk siswa Tuli dan hard of hearing.')}{text('Transkrip (wajib)', b.transcript, 'transcript', true)}
      </div>
    );
    case 'audio': return (
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <FileInput label="Unggah audio" rule={{ mime: ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav'], ext: '.mp3,.m4a,.wav', maxMb: 1, label: 'MP3, M4A, WAV' }}
            value={b.src.startsWith('data:') ? { name: 'audio', type: 'audio/', size: 0, dataUrl: b.src } : undefined} onChange={(fl) => onChange({ ...b, src: fl?.dataUrl ?? '' })} />
          {text('Atau tautan audio (https://…)', b.src.startsWith('data:') ? '' : b.src, 'src')}
        </div>
        {text('Transkrip (wajib)', b.transcript, 'transcript', true, 'Tulis isi audio agar bisa dibaca.')}
      </div>
    );
    case 'question': return (
      <div className="flex flex-col gap-3">
        {text('Pertanyaan', b.prompt, 'prompt')}
        <fieldset className="flex flex-col gap-2">
          <legend className={labelCls}>Pilihan jawaban (pilih yang benar)</legend>
          {b.options.map((o, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="radio" name={`${id}-ans`} checked={b.answer === i} onChange={() => onChange({ ...b, answer: i })} className="h-5 w-5 accent-[var(--primary)]" aria-label={`Pilihan ${i + 1} adalah jawaban benar`} />
              <label htmlFor={`${id}-o${i}`} className="sr-only">Pilihan {i + 1}</label>
              <input id={`${id}-o${i}`} value={o} onChange={(e) => onChange({ ...b, options: b.options.map((x, j) => (j === i ? e.target.value : x)) })} className={inputCls} placeholder={`Pilihan ${i + 1}`} />
              {b.options.length > 2 && <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => onChange({ ...b, options: b.options.filter((_, j) => j !== i), answer: b.answer === i ? 0 : b.answer > i ? b.answer - 1 : b.answer })}><Trash2 className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Hapus pilihan {i + 1}</span></Button>}
            </div>
          ))}
          {b.options.length < 4 && <Button variant="ghost" className="self-start" onClick={() => onChange({ ...b, options: [...b.options, ''] })}><Plus className="h-4 w-4" aria-hidden="true" /> Tambah pilihan</Button>}
        </fieldset>
        {text('Feedback saat benar', b.feedback, 'feedback')}
      </div>
    );
    case 'file': return (
      <div className="grid gap-3 sm:grid-cols-2">
        <FileInput label="File pendukung" rule={{ mime: ['application/pdf', 'image/jpeg', 'image/png', 'audio/mpeg'], ext: '.pdf,.jpg,.jpeg,.png,.mp3', maxMb: 1, label: 'PDF, JPG, PNG, MP3' }}
          value={b.file.name ? b.file : undefined} onChange={(fl?: StoredFile) => onChange({ ...b, file: fl ?? { name: '', type: '', size: 0 } })} />
        {text('Keterangan file', b.description, 'description')}
      </div>
    );
  }
}

export default function MaterialEditor({ id }: { id?: string }) {
  const { db, saveMaterial } = useLms();
  const existing = id ? db.materials.find((m) => m.id === id) : undefined;
  const initial = useMemo<LmsMaterial>(() => existing ?? {
    id: uid('m'), title: '', description: '', category: 'umum', classIds: db.classes.slice(0, 1).map((c) => c.id), level: 'mudah', objectives: [], tags: [],
    blocks: [newBlock('heading'), newBlock('paragraph')], status: 'draft', authorId: db.teacher.id, createdAt: nowIso(), updatedAt: nowIso(),
  }, []);
  const [m, setM] = useState<LmsMaterial>(initial);
  const [objectives, setObjectives] = useState(initial.objectives.join('\n'));
  const [tags, setTags] = useState(initial.tags.join(', '));
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState<{ id: string; msg: string }[]>([]);
  const [status, setStatus] = useState(() => takeFlash());
  const errRef = useRef<HTMLDivElement>(null);
  const isNew = !db.materials.some((x) => x.id === m.id);

  if (id && !existing) return <TeacherPage title="Materi tidak ditemukan"><p>Materi ini sudah dihapus.</p></TeacherPage>;

  const set = <K extends keyof LmsMaterial>(k: K, v: LmsMaterial[K]) => setM((x) => ({ ...x, [k]: v }));
  const setBlock = (i: number, b: Block) => setM((x) => ({ ...x, blocks: x.blocks.map((y, j) => (j === i ? b : y)) }));
  const move = (i: number, d: -1 | 1) => setM((x) => { const bl = [...x.blocks]; const j = i + d; if (j < 0 || j >= bl.length) return x; [bl[i], bl[j]] = [bl[j], bl[i]]; return { ...x, blocks: bl }; });

  const save = (st: PublishStatus) => {
    const next: LmsMaterial = { ...m, status: st, objectives: objectives.split('\n').map((s) => s.trim()).filter(Boolean), tags: tags.split(',').map((s) => s.trim()).filter(Boolean) };
    const errs: { id: string; msg: string }[] = [];
    if (!next.title.trim()) errs.push({ id: 'mt-title', msg: 'Judul materi belum diisi.' });
    if (st === 'terbit') {
      if (!next.classIds.length) errs.push({ id: 'mt-classes', msg: 'Pilih minimal satu kelas tujuan sebelum menerbitkan.' });
      if (!next.blocks.length) errs.push({ id: 'mt-blocks', msg: 'Tambahkan minimal satu blok isi materi.' });
      next.blocks.forEach((b, i) => { const p = blockProblem(b); if (p) errs.push({ id: `blk-${b.id}`, msg: `Blok ${i + 1} (${kindLabel(b.kind)}): ${p}.` }); });
    }
    setErrors(errs);
    if (errs.length) { requestAnimationFrame(() => errRef.current?.focus()); return; }
    saveMaterial(next);
    setM(next);
    const msg = st === 'terbit' ? 'Materi diterbitkan dan terlihat oleh siswa di kelas tujuan (di perangkat ini).' : 'Draft tersimpan di perangkat ini.';
    // A new material moves to its own edit page, so "Buat Materi" always opens an empty form.
    if (!existing) { setFlash(msg); navigate(`guru-materi-edit-${next.id}`); } else setStatus(msg);
  };

  return (
    <TeacherPage title={isNew ? 'Buat Materi' : `Edit: ${m.title || 'Materi'}`} description="Susun materi dari blok-blok. Gunakan tombol panah untuk mengatur urutan."
      actions={<Button variant="soft" onClick={() => setPreview(!preview)} aria-pressed={preview}>{preview ? <><PencilLine className="h-5 w-5" aria-hidden="true" /> Kembali mengedit</> : <><Eye className="h-5 w-5" aria-hidden="true" /> Pratinjau siswa</>}</Button>}>
      {errors.length > 0 && (
        <div ref={errRef} tabIndex={-1} role="alert" className="rounded-2xl border-2 border-hint bg-hint-bg p-4 text-hint outline-none">
          <p className="font-semibold">Ada {errors.length} hal yang perlu dilengkapi:</p>
          <ul className="mt-1 list-disc pl-5">{errors.map((e) => <li key={e.id}><a href={`#${e.id}`} onClick={(ev) => { ev.preventDefault(); const el = document.getElementById(e.id); el?.scrollIntoView({ block: 'center' }); (el?.querySelector('input,textarea,select,button') as HTMLElement | null ?? el)?.focus(); }} className="underline">{e.msg}</a></li>)}</ul>
        </div>
      )}
      {status && <p role="status" className="rounded-2xl bg-good-bg p-3 font-semibold text-good">{status}</p>}

      {preview ? (
        <Panel title={m.title || 'Tanpa judul'}><p className="mb-4 text-muted">{m.description}</p><BlocksView blocks={m.blocks.filter((b) => !blockProblem(b))} /></Panel>
      ) : (
        <>
          <Panel title="Informasi materi">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1 md:col-span-2"><label htmlFor="mt-title" className={labelCls}>Judul materi</label><input id="mt-title" value={m.title} onChange={(e) => set('title', e.target.value)} className={inputCls} /></div>
              <div className="flex flex-col gap-1 md:col-span-2"><label htmlFor="mt-desc" className={labelCls}>Deskripsi</label><input id="mt-desc" value={m.description} onChange={(e) => set('description', e.target.value)} className={inputCls} /></div>
              <div className="flex flex-col gap-1"><label htmlFor="mt-cat" className={labelCls}>Kategori</label>
                <select id="mt-cat" value={m.category} onChange={(e) => set('category', e.target.value as LmsCategory)} className={inputCls}>{LMS_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
              <div className="flex flex-col gap-1"><label htmlFor="mt-lvl" className={labelCls}>Tingkat kesulitan</label>
                <select id="mt-lvl" value={m.level} onChange={(e) => set('level', e.target.value as Difficulty)} className={inputCls}>{DIFFICULTIES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select></div>
              <fieldset id="mt-classes" className="flex flex-col gap-1"><legend className={labelCls}>Kelas tujuan</legend>
                {db.classes.map((c) => (
                  <label key={c.id} className="flex min-h-[40px] items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={m.classIds.includes(c.id)} onChange={(e) => set('classIds', e.target.checked ? [...m.classIds, c.id] : m.classIds.filter((x) => x !== c.id))} />{c.name}</label>
                ))}</fieldset>
              <div className="flex flex-col gap-1"><label htmlFor="mt-obj" className={labelCls}>Tujuan pembelajaran (satu per baris)</label><textarea id="mt-obj" rows={3} value={objectives} onChange={(e) => setObjectives(e.target.value)} className={inputCls} /></div>
              <div className="flex flex-col gap-1"><label htmlFor="mt-tags" className={labelCls}>Label untuk Bank Materi (pisahkan dengan koma)</label><input id="mt-tags" value={tags} onChange={(e) => setTags(e.target.value)} className={inputCls} placeholder="buah, kosakata" /></div>
              <p className="text-sm text-muted md:col-span-2">Status saat ini: <span className="font-semibold">{m.status === 'terbit' ? 'Terbit' : 'Draft'}</span>. Gambar, audio, video, dan file pendukung ditambahkan sebagai blok di bawah.</p>
            </div>
          </Panel>

          <Panel title={`Isi materi (${m.blocks.length} blok)`} id="mt-blocks">
            <ol className="flex flex-col gap-4">
              {m.blocks.map((b, i) => (
                <li key={b.id} id={`blk-${b.id}`} className="rounded-2xl border-2 border-line bg-bg p-4">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary px-3 py-0.5 text-sm font-semibold text-on-primary">{i + 1}. {kindLabel(b.kind)}</span>
                    {blockProblem(b) && <span className="text-sm text-hint">Belum lengkap: {blockProblem(b)}</span>}
                    <span className="ml-auto flex gap-1">
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Pindahkan blok {i + 1} ke atas</span></Button>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => move(i, 1)} disabled={i === m.blocks.length - 1}><ArrowDown className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Pindahkan blok {i + 1} ke bawah</span></Button>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setM((x) => ({ ...x, blocks: [...x.blocks.slice(0, i + 1), { ...b, id: uid('b') }, ...x.blocks.slice(i + 1)] }))}><Copy className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Duplikat blok {i + 1}</span></Button>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setM((x) => ({ ...x, blocks: x.blocks.filter((y) => y.id !== b.id) }))}><Trash2 className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Hapus blok {i + 1}</span></Button>
                    </span>
                  </div>
                  <BlockEditor b={b} onChange={(nb) => setBlock(i, nb)} />
                </li>
              ))}
            </ol>
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold">Tambah blok:</p>
              <div className="flex flex-wrap gap-2">
                {KINDS.map((k) => (
                  <Button key={k.kind} variant="soft" className="!min-h-[44px] !px-4" onClick={() => { const nb = newBlock(k.kind); setM((x) => ({ ...x, blocks: [...x.blocks, nb] })); requestAnimationFrame(() => (document.querySelector(`#blk-${nb.id} input, #blk-${nb.id} textarea`) as HTMLElement | null)?.focus()); }}>
                    <k.icon className="h-4 w-4" aria-hidden="true" /> {k.label}
                  </Button>
                ))}
              </div>
            </div>
          </Panel>
        </>
      )}

      <div className="sticky bottom-[calc(env(safe-area-inset-bottom,0px)+72px)] z-20 flex flex-wrap gap-3 rounded-2xl border border-line bg-surface p-3 shadow-lift md:bottom-4">
        <Button variant="soft" onClick={() => save('draft')}>Simpan draft</Button>
        <Button onClick={() => save('terbit')}>{m.status === 'terbit' ? 'Simpan & tetap terbit' : 'Terbitkan materi'}</Button>
        {!isNew && <Button variant="ghost" onClick={() => navigate(`guru-materi-lihat-${m.id}`)}>Lihat sebagai siswa</Button>}
      </div>
    </TeacherPage>
  );
}
