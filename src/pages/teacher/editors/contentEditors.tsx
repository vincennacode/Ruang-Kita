import { Plus, Shuffle, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui';
import { compute, explain, f, makeProblem, OP_INFO, type Op } from '../../../lib/math';
import { DIFFICULTIES, type Difficulty } from '../../../data/types';
import { GAMES } from '../../../data/games';
import { ICE_GAMES } from '../../../data/icebreaking';
import { BASE_MATERIALS } from '../../../data/materi';
import { UPLOAD_KINDS, type AssignmentContent, type AssignmentType, type UploadKind } from '../../../lms/types';
import { uid } from '../../../lms/util';
import { inputCls, labelCls } from '../TeacherLayout';

type C<T extends AssignmentType> = Extract<AssignmentContent, { type: T }>;
type EP<T extends AssignmentType> = { c: C<T>; set: (c: C<T>) => void };

const small = '!min-h-[40px] !px-3';
const Del = ({ onClick, label }: { onClick: () => void; label: string }) => <Button variant="soft" className={small} onClick={onClick}><Trash2 className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{label}</span></Button>;
const Field = ({ id, label, value, onChange, area, placeholder, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; area?: boolean; placeholder?: string; hint?: string }) => (
  <div className="flex min-w-0 flex-col gap-1">
    <label htmlFor={id} className={labelCls}>{label}</label>
    {area ? <textarea id={id} rows={2} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} placeholder={placeholder} /> : <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} placeholder={placeholder} />}
    {hint && <p className="text-xs text-muted">{hint}</p>}
  </div>
);

export function defaultContent(t: AssignmentType): AssignmentContent {
  switch (t) {
    case 'pilihan-ganda': return { type: t, questions: [{ id: uid('q'), prompt: '', options: [{ id: 'a', text: '' }, { id: 'b', text: '' }], correctId: 'a', feedback: '' }] };
    case 'jawaban-singkat': return { type: t, questions: [{ id: uid('q'), prompt: '', example: '', rubric: '' }] };
    case 'mencocokkan': return { type: t, pairs: [{ id: uid('p'), left: '', right: '' }, { id: uid('p'), left: '', right: '' }, { id: uid('p'), left: '', right: '' }] };
    case 'kalibataku': return { type: t, op: 'tambah', mode: 'otomatis', count: 5, problems: [] };
    case 'gambar': return { type: t, items: [{ id: uid('i'), prompt: '', options: [{ id: 'a', symbol: '', label: '' }, { id: 'b', symbol: '', label: '' }], correctId: 'a' }] };
    case 'upload': return { type: t, allowed: ['gambar'], maxMb: 1, guidance: '' };
    case 'interaktif': return { type: t, activityRoute: 'bermain-cocok', activityLabel: 'Cocokkan Gambar', reflection: 'Bagaimana perasaanmu setelah bermain?' };
    case 'kartu-komunikasi': return { type: t, prompt: '', groups: ['perasaan', 'kebutuhan'], minCards: 1 };
  }
}

/** Plain-language problems for the teacher, empty when the content is ready. */
export function contentProblems(c: AssignmentContent): string[] {
  const out: string[] = [];
  switch (c.type) {
    case 'pilihan-ganda': c.questions.forEach((q, i) => {
      if (!q.prompt.trim()) out.push(`Soal ${i + 1}: pertanyaan belum diisi.`);
      if (q.options.filter((o) => o.text.trim()).length < 2) out.push(`Soal ${i + 1}: isi minimal 2 pilihan.`);
      if (!q.options.find((o) => o.id === q.correctId)?.text.trim()) out.push(`Soal ${i + 1}: tentukan jawaban yang benar.`);
    }); if (!c.questions.length) out.push('Tambahkan minimal satu soal.'); break;
    case 'jawaban-singkat': c.questions.forEach((q, i) => { if (!q.prompt.trim()) out.push(`Pertanyaan ${i + 1} belum diisi.`); }); if (!c.questions.length) out.push('Tambahkan minimal satu pertanyaan.'); break;
    case 'mencocokkan': if (c.pairs.length < 2) out.push('Buat minimal 2 pasangan.'); c.pairs.forEach((p, i) => { if (!p.left.trim() || !p.right.trim()) out.push(`Pasangan ${i + 1} belum lengkap.`); });
      if (new Set(c.pairs.map((p) => p.right.trim().toLowerCase())).size !== c.pairs.length) out.push('Setiap pasangan kanan harus berbeda.'); break;
    case 'kalibataku': if (!c.problems.length) out.push('Buat soal terlebih dahulu (otomatis atau manual).'); c.problems.forEach((p, i) => { if (!compute(p.a, p.op, p.b).ok) out.push(`Soal ${i + 1}: pembagian dengan nol tidak bisa dihitung.`); }); break;
    case 'gambar': c.items.forEach((q, i) => {
      if (!q.prompt.trim()) out.push(`Soal ${i + 1}: petunjuk belum diisi.`);
      if (q.options.filter((o) => o.symbol.trim() && o.label.trim()).length < 2) out.push(`Soal ${i + 1}: isi minimal 2 gambar beserta namanya.`);
    }); break;
    case 'upload': if (!c.allowed.length) out.push('Pilih minimal satu jenis file.'); if (!c.guidance.trim()) out.push('Tulis instruksi unggah.'); break;
    case 'interaktif': if (!c.activityRoute) out.push('Pilih aktivitas.'); break;
    case 'kartu-komunikasi': if (!c.prompt.trim()) out.push('Tulis pertanyaan untuk siswa.'); if (!c.groups.length) out.push('Pilih minimal satu kelompok kartu.'); break;
  }
  return out;
}

export function McEditor({ c, set }: EP<'pilihan-ganda'>) {
  const upd = (i: number, patch: Partial<C<'pilihan-ganda'>['questions'][number]>) => set({ ...c, questions: c.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  return (
    <div className="flex flex-col gap-4">
      {c.questions.map((q, i) => (
        <fieldset key={q.id} className="flex flex-col gap-3 rounded-2xl border-2 border-line bg-bg p-4">
          <legend className="px-1 font-semibold">Soal {i + 1}</legend>
          <div className="grid gap-3 sm:grid-cols-[1fr_140px]"><Field id={`${q.id}-p`} label="Pertanyaan" value={q.prompt} onChange={(v) => upd(i, { prompt: v })} /><Field id={`${q.id}-s`} label="Gambar/emoji (opsional)" value={q.symbol ?? ''} onChange={(v) => upd(i, { symbol: v })} placeholder="🍎" /></div>
          <div className="flex flex-col gap-2" role="group" aria-label={`Pilihan jawaban soal ${i + 1}`}>
            <p className={labelCls}>Pilihan (tandai yang benar)</p>
            {q.options.map((o, k) => (
              <div key={o.id} className="flex items-center gap-2">
                <input type="radio" name={`${q.id}-c`} checked={q.correctId === o.id} onChange={() => upd(i, { correctId: o.id })} className="h-5 w-5 accent-[var(--primary)]" aria-label={`Pilihan ${k + 1} benar`} />
                <label htmlFor={`${q.id}-o${o.id}`} className="sr-only">Pilihan {k + 1}</label>
                <input id={`${q.id}-o${o.id}`} value={o.text} onChange={(e) => upd(i, { options: q.options.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)) })} className={inputCls} placeholder={`Pilihan ${k + 1}`} />
                {q.options.length > 2 && <Del label={`Hapus pilihan ${k + 1}`} onClick={() => upd(i, { options: q.options.filter((x) => x.id !== o.id), correctId: q.correctId === o.id ? q.options[0].id : q.correctId })} />}
              </div>
            ))}
            {q.options.length < 5 && <Button variant="ghost" className="self-start" onClick={() => upd(i, { options: [...q.options, { id: uid('o'), text: '' }] })}><Plus className="h-4 w-4" aria-hidden="true" /> Tambah pilihan</Button>}
          </div>
          <Field id={`${q.id}-f`} label="Penjelasan / feedback" value={q.feedback} onChange={(v) => upd(i, { feedback: v })} hint="Ditampilkan sebagai penjelasan setelah siswa mengumpulkan." />
          {c.questions.length > 1 && <Button variant="soft" className="self-start" onClick={() => set({ ...c, questions: c.questions.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus soal {i + 1}</Button>}
        </fieldset>
      ))}
      <Button variant="soft" className="self-start" onClick={() => set({ ...c, questions: [...c.questions, { id: uid('q'), prompt: '', options: [{ id: 'a', text: '' }, { id: 'b', text: '' }], correctId: 'a', feedback: '' }] })}><Plus className="h-4 w-4" aria-hidden="true" /> Tambah soal</Button>
    </div>
  );
}

export function ShortEditor({ c, set }: EP<'jawaban-singkat'>) {
  const upd = (i: number, patch: Partial<C<'jawaban-singkat'>['questions'][number]>) => set({ ...c, questions: c.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  return (
    <div className="flex flex-col gap-4">
      {c.questions.map((q, i) => (
        <fieldset key={q.id} className="grid gap-3 rounded-2xl border-2 border-line bg-bg p-4 sm:grid-cols-2">
          <legend className="px-1 font-semibold">Pertanyaan {i + 1}</legend>
          <div className="sm:col-span-2"><Field id={`${q.id}-p`} label="Pertanyaan" value={q.prompt} onChange={(v) => upd(i, { prompt: v })} /></div>
          <Field id={`${q.id}-e`} label="Contoh jawaban" value={q.example} onChange={(v) => upd(i, { example: v })} area />
          <Field id={`${q.id}-r`} label="Rubrik penilaian" value={q.rubric} onChange={(v) => upd(i, { rubric: v })} area hint="Hanya terlihat oleh guru." />
          {c.questions.length > 1 && <Button variant="soft" className="self-start" onClick={() => set({ ...c, questions: c.questions.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus</Button>}
        </fieldset>
      ))}
      <Button variant="soft" className="self-start" onClick={() => set({ ...c, questions: [...c.questions, { id: uid('q'), prompt: '', example: '', rubric: '' }] })}><Plus className="h-4 w-4" aria-hidden="true" /> Tambah pertanyaan</Button>
    </div>
  );
}

export function MatchEditor({ c, set }: EP<'mencocokkan'>) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">Kiri: gambar/emoji atau kata. Kanan: pasangannya. Jumlah pasangan: {c.pairs.length} (disarankan 2–6).</p>
      {c.pairs.map((p, i) => (
        <div key={p.id} className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <Field id={`${p.id}-l`} label={`Pasangan ${i + 1}: kiri`} value={p.left} onChange={(v) => set({ ...c, pairs: c.pairs.map((x) => (x.id === p.id ? { ...x, left: v } : x)) })} placeholder="🐱" />
          <Field id={`${p.id}-r`} label={`Pasangan ${i + 1}: kanan`} value={p.right} onChange={(v) => set({ ...c, pairs: c.pairs.map((x) => (x.id === p.id ? { ...x, right: v } : x)) })} placeholder="Kucing" />
          {c.pairs.length > 2 && <Del label={`Hapus pasangan ${i + 1}`} onClick={() => set({ ...c, pairs: c.pairs.filter((x) => x.id !== p.id) })} />}
        </div>
      ))}
      {c.pairs.length < 8 && <Button variant="soft" className="self-start" onClick={() => set({ ...c, pairs: [...c.pairs, { id: uid('p'), left: '', right: '' }] })}><Plus className="h-4 w-4" aria-hidden="true" /> Tambah pasangan</Button>}
    </div>
  );
}

export function MathEditor({ c, set, level }: EP<'kalibataku'> & { level: Difficulty }) {
  const ops: Op[] = ['tambah', 'kurang', 'kali', 'bagi'];
  const generate = () => {
    const problems = Array.from({ length: c.count }, (_, i) => {
      const op = c.op === 'campuran' ? ops[i % 4] : c.op;
      const p = makeProblem(op, level);
      return { id: uid('p'), a: p.a, b: p.b, op };
    });
    set({ ...c, problems });
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1"><label htmlFor="kb-op" className={labelCls}>Operasi</label>
          <select id="kb-op" value={c.op} onChange={(e) => set({ ...c, op: e.target.value as Op | 'campuran' })} className={inputCls}>{ops.map((o) => <option key={o} value={o}>{OP_INFO[o].name} ({OP_INFO[o].symbol})</option>)}<option value="campuran">Campuran</option></select></div>
        <fieldset className="flex flex-col gap-1"><legend className={labelCls}>Cara membuat soal</legend>
          <div className="flex gap-2">{(['otomatis', 'manual'] as const).map((m) => (
            <label key={m} className={`flex-1 cursor-pointer rounded-xl border-2 px-3 py-2 text-center font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${c.mode === m ? 'border-primary bg-primary text-on-primary' : 'border-line'}`}><input type="radio" name="kb-mode" className="sr-only" checked={c.mode === m} onChange={() => set({ ...c, mode: m })} />{m === 'otomatis' ? 'Otomatis' : 'Manual'}</label>
          ))}</div></fieldset>
        {c.mode === 'otomatis' && <div className="flex flex-col gap-1"><label htmlFor="kb-n" className={labelCls}>Jumlah soal</label><input id="kb-n" type="number" min={1} max={20} value={c.count} onChange={(e) => set({ ...c, count: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })} className={inputCls} /></div>}
      </div>
      {c.mode === 'otomatis' ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">Soal dibuat sesuai tingkat kesulitan tugas ({DIFFICULTIES.find((d) => d.id === level)?.label}). Pembagian selalu habis dibagi, pengurangan tidak negatif.</p>
          <Button variant="soft" className="self-start" onClick={generate}><Shuffle className="h-4 w-4" aria-hidden="true" /> {c.problems.length ? 'Buat ulang soal' : 'Buat soal otomatis'}</Button>
        </div>
      ) : null}
      <ol className="flex flex-col gap-2">
        {c.problems.map((p, i) => {
          const r = compute(p.a, p.op, p.b);
          return (
            <li key={p.id} className="flex flex-wrap items-end gap-2 rounded-xl bg-bg p-3">
              <span className="w-8 font-semibold">{i + 1}.</span>
              {c.mode === 'manual' ? (
                <>
                  <div className="flex w-24 flex-col gap-1"><label htmlFor={`${p.id}-a`} className="text-xs font-semibold">Angka 1</label><input id={`${p.id}-a`} type="number" step="any" value={p.a} onChange={(e) => set({ ...c, problems: c.problems.map((x) => (x.id === p.id ? { ...x, a: Number(e.target.value) } : x)) })} className={inputCls} /></div>
                  <div className="flex flex-col gap-1"><label htmlFor={`${p.id}-o`} className="text-xs font-semibold">Operasi</label><select id={`${p.id}-o`} value={p.op} onChange={(e) => set({ ...c, problems: c.problems.map((x) => (x.id === p.id ? { ...x, op: e.target.value as Op } : x)) })} className={inputCls}>{ops.map((o) => <option key={o} value={o}>{OP_INFO[o].symbol}</option>)}</select></div>
                  <div className="flex w-24 flex-col gap-1"><label htmlFor={`${p.id}-b`} className="text-xs font-semibold">Angka 2</label><input id={`${p.id}-b`} type="number" step="any" value={p.b} onChange={(e) => set({ ...c, problems: c.problems.map((x) => (x.id === p.id ? { ...x, b: Number(e.target.value) } : x)) })} className={inputCls} /></div>
                </>
              ) : <span className="font-display text-xl font-semibold">{f(p.a)} {OP_INFO[p.op].symbol} {f(p.b)}</span>}
              <span className={`pb-2 text-sm ${r.ok ? 'text-muted' : 'font-semibold text-hint'}`}>= {r.ok ? f(r.value) : 'tidak bisa (bagi nol)'}{r.ok && r.rounded ? ' (desimal panjang)' : ''}</span>
              <span className="sr-only">{explain(p.a, p.op, p.b).quick}</span>
              <span className="ml-auto"><Del label={`Hapus soal ${i + 1}`} onClick={() => set({ ...c, problems: c.problems.filter((x) => x.id !== p.id) })} /></span>
            </li>
          );
        })}
      </ol>
      {c.mode === 'manual' && <Button variant="soft" className="self-start" onClick={() => set({ ...c, problems: [...c.problems, { id: uid('p'), a: 2, b: 3, op: c.op === 'campuran' ? 'tambah' : c.op }] })}><Plus className="h-4 w-4" aria-hidden="true" /> Tambah soal</Button>}
    </div>
  );
}

export function PictureEditor({ c, set }: EP<'gambar'>) {
  const upd = (i: number, patch: Partial<C<'gambar'>['items'][number]>) => set({ ...c, items: c.items.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  return (
    <div className="flex flex-col gap-4">
      {c.items.map((q, i) => (
        <fieldset key={q.id} className="flex flex-col gap-3 rounded-2xl border-2 border-line bg-bg p-4">
          <legend className="px-1 font-semibold">Soal {i + 1}</legend>
          <Field id={`${q.id}-p`} label="Petunjuk" value={q.prompt} onChange={(v) => upd(i, { prompt: v })} placeholder="Mana kendaraan yang terbang?" />
          {q.options.map((o, k) => (
            <div key={o.id} className="grid items-end gap-2 sm:grid-cols-[auto_120px_1fr_auto]">
              <label className="flex items-center gap-2 pb-2 text-sm font-semibold"><input type="radio" name={`${q.id}-c`} checked={q.correctId === o.id} onChange={() => upd(i, { correctId: o.id })} className="h-5 w-5 accent-[var(--primary)]" />Benar</label>
              <Field id={`${q.id}-${o.id}-s`} label={`Gambar ${k + 1} (emoji)`} value={o.symbol} onChange={(v) => upd(i, { options: q.options.map((x) => (x.id === o.id ? { ...x, symbol: v } : x)) })} placeholder="✈️" />
              <Field id={`${q.id}-${o.id}-l`} label={`Nama gambar ${k + 1}`} value={o.label} onChange={(v) => upd(i, { options: q.options.map((x) => (x.id === o.id ? { ...x, label: v } : x)) })} placeholder="Pesawat" />
              {q.options.length > 2 && <Del label={`Hapus gambar ${k + 1}`} onClick={() => upd(i, { options: q.options.filter((x) => x.id !== o.id), correctId: q.correctId === o.id ? q.options[0].id : q.correctId })} />}
            </div>
          ))}
          {q.options.length < 4 && <Button variant="ghost" className="self-start" onClick={() => upd(i, { options: [...q.options, { id: uid('o'), symbol: '', label: '' }] })}><Plus className="h-4 w-4" aria-hidden="true" /> Tambah gambar</Button>}
          {c.items.length > 1 && <Button variant="soft" className="self-start" onClick={() => set({ ...c, items: c.items.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus soal {i + 1}</Button>}
        </fieldset>
      ))}
      <Button variant="soft" className="self-start" onClick={() => set({ ...c, items: [...c.items, { id: uid('i'), prompt: '', options: [{ id: 'a', symbol: '', label: '' }, { id: 'b', symbol: '', label: '' }], correctId: 'a' }] })}><Plus className="h-4 w-4" aria-hidden="true" /> Tambah soal</Button>
    </div>
  );
}

export function UploadEditor({ c, set }: EP<'upload'>) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <fieldset className="flex flex-col gap-1"><legend className={labelCls}>Jenis file yang diperbolehkan</legend>
        {(Object.keys(UPLOAD_KINDS) as UploadKind[]).map((k) => (
          <label key={k} className="flex min-h-[40px] items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={c.allowed.includes(k)} onChange={(e) => set({ ...c, allowed: e.target.checked ? [...c.allowed, k] : c.allowed.filter((x) => x !== k) })} />{UPLOAD_KINDS[k].label}</label>
        ))}</fieldset>
      <div className="flex flex-col gap-1"><label htmlFor="up-max" className={labelCls}>Batas ukuran file</label>
        <select id="up-max" value={c.maxMb} onChange={(e) => set({ ...c, maxMb: Number(e.target.value) })} className={inputCls}><option value={0.5}>0,5 MB</option><option value={1}>1 MB</option></select>
        <p className="text-xs text-muted">Prototipe membatasi 1 MB karena file disimpan di peramban. Versi dengan server bisa menaikkan batas (mis. 10 MB) dengan pemindaian keamanan.</p></div>
      <div className="sm:col-span-2"><Field id="up-g" label="Instruksi unggah" value={c.guidance} onChange={(v) => set({ ...c, guidance: v })} area placeholder="Foto hasil karyamu. Jangan tampilkan wajah atau nama lengkap." /></div>
    </div>
  );
}

const ACTIVITY_OPTIONS = [
  ...GAMES.map((g) => ({ route: g.route, label: `Ruang Bermain: ${g.title}` })),
  ...ICE_GAMES.map((g) => ({ route: g.route, label: `Ice Breaking: ${g.title}` })),
  ...(['tambah', 'kurang', 'kali', 'bagi'] as Op[]).map((o) => ({ route: `kalibataku-${o}`, label: `Kalibataku: ${OP_INFO[o].name}` })),
  ...BASE_MATERIALS.map((m) => ({ route: `materi-${m.id}`, label: `Ruang Materi: ${m.title}` })),
  { route: 'komunikasi', label: 'Ruang Komunikasi' },
];

export function InteractiveEditor({ c, set }: EP<'interaktif'>) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1"><label htmlFor="ia-r" className={labelCls}>Aktivitas</label>
        <select id="ia-r" value={c.activityRoute} onChange={(e) => set({ ...c, activityRoute: e.target.value, activityLabel: ACTIVITY_OPTIONS.find((o) => o.route === e.target.value)?.label.split(': ').pop() ?? '' })} className={inputCls}>
          {ACTIVITY_OPTIONS.map((o) => <option key={o.route} value={o.route}>{o.label}</option>)}
        </select></div>
      <Field id="ia-q" label="Pertanyaan refleksi (dijawab dengan pilihan perasaan)" value={c.reflection} onChange={(v) => set({ ...c, reflection: v })} />
    </div>
  );
}

export function CardsEditor({ c, set }: EP<'kartu-komunikasi'>) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><Field id="kk-p" label="Pertanyaan untuk siswa" value={c.prompt} onChange={(v) => set({ ...c, prompt: v })} placeholder="Bagaimana perasaanmu hari ini?" /></div>
      <fieldset className="flex flex-col gap-1"><legend className={labelCls}>Kelompok kartu yang tampil</legend>
        {(['kebutuhan', 'perasaan', 'aktivitas'] as const).map((g) => (
          <label key={g} className="flex min-h-[40px] items-center gap-2 capitalize"><input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={c.groups.includes(g)} onChange={(e) => set({ ...c, groups: e.target.checked ? [...c.groups, g] : c.groups.filter((x) => x !== g) })} />{g}</label>
        ))}</fieldset>
      <div className="flex flex-col gap-1"><label htmlFor="kk-min" className={labelCls}>Minimal kartu dipilih</label><select id="kk-min" value={c.minCards} onChange={(e) => set({ ...c, minCards: Number(e.target.value) })} className={inputCls}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
    </div>
  );
}
