import { useState, type FormEvent } from 'react';
import { Copy, Eye, EyeOff, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { Button } from '../components/ui';
import { MATERI_CATEGORIES } from '../data/materi/categories';
import { materialRoute } from '../data/materi';
import type { Material, MateriCategoryId, Pic, PracticeQuestion } from '../data/materi/types';
import { DIFFICULTIES, type Difficulty } from '../data/types';
import { useMaterials } from '../context/MaterialsContext';
import { shuffle } from '../lib/random';
import { href } from '../router';

const field = 'w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-ink';
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

/** "🍎 | Apel | Buah berwarna merah" → Pic */
function parseItems(s: string): { items: Pic[]; bad: number[] } {
  const items: Pic[] = [], bad: number[] = [];
  lines(s).forEach((l, i) => {
    const [symbol, label, caption] = l.split('|').map((x) => x.trim());
    if (symbol && label) items.push({ symbol, label, caption: caption || undefined });
    else bad.push(i + 1);
  });
  return { items, bad };
}

/** Builds practice automatically so every new material has exercises. */
function autoPractice(format: 'cards' | 'sequence', items: Pic[]): PracticeQuestion[] {
  if (format === 'sequence') {
    return items.slice(0, -1).map((it, i) => ({
      prompt: `Setelah "${it.label}", langkah berikutnya adalah …`,
      options: shuffle([items[i + 1].label, ...shuffle(items.filter((_, j) => j !== i + 1 && j !== i)).slice(0, 2).map((x) => x.label)]),
      answer: items[i + 1].label,
    })).slice(0, 3);
  }
  return shuffle(items).slice(0, 3).map((it) => ({
    prompt: 'Gambar ini adalah …', symbol: it.symbol,
    options: shuffle([it.label, ...shuffle(items.filter((x) => x.label !== it.label)).slice(0, 2).map((x) => x.label)]),
    answer: it.label,
  }));
}

function AddForm({ onDone }: { onDone: (msg: string) => void }) {
  const { add, all } = useMaterials();
  const [f, setF] = useState({ category: 'literasi' as MateriCategoryId, title: '', description: '', level: 'mudah' as Difficulty, objectives: '', explanation: '', format: 'cards' as 'cards' | 'sequence', items: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f, v: string) => { setF((s) => ({ ...s, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const { items, bad } = parseItems(f.items);
    const errs: Record<string, string> = {};
    if (!f.title.trim()) errs.title = 'Isi judul materi.';
    if (!f.description.trim()) errs.description = 'Isi deskripsi singkat.';
    if (!lines(f.objectives).length) errs.objectives = 'Tulis minimal satu tujuan belajar.';
    if (!lines(f.explanation).length) errs.explanation = 'Tulis minimal satu kalimat penjelasan.';
    if (bad.length) errs.items = `Baris ${bad.join(', ')} belum sesuai. Gunakan format: simbol | nama | keterangan.`;
    else if (items.length < 3) errs.items = 'Tulis minimal 3 kartu atau langkah supaya latihan bisa dibuat.';
    setErrors(errs);
    if (Object.keys(errs).length) { document.getElementById(`mm-${Object.keys(errs)[0]}`)?.focus(); return; }
    const id = `custom-${Date.now().toString(36)}`;
    const order = 100 + all.filter((m) => m.category === f.category).length;
    const m: Material = {
      id, category: f.category, order, custom: true, level: f.level,
      title: f.title.trim(), description: f.description.trim(),
      objectives: lines(f.objectives), explanation: lines(f.explanation),
      methods: f.format === 'cards' ? ['visual', 'pengulangan', 'multimodal'] : ['bertahap', 'praktik', 'visual'],
      illustration: { symbol: items[0].symbol, alt: items[0].label },
      activity: f.format === 'cards' ? { type: 'cards', items } : { type: 'sequence', title: f.title.trim(), steps: items },
      practice: autoPractice(f.format, items),
    };
    add(m);
    onDone(`Materi "${m.title}" ditambahkan ke ${MATERI_CATEGORIES.find((c) => c.id === f.category)!.title}.`);
  };

  const err = (k: string) => errors[k] ? <p id={`mm-${k}-err`} className="text-sm font-semibold text-hint">⚠ {errors[k]}</p> : null;
  const desc = (k: string) => (errors[k] ? `mm-${k}-err` : undefined);

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-3xl bg-bg p-5 sm:grid-cols-2">
      <div className="flex flex-col gap-1"><label htmlFor="mm-category" className="font-semibold">Kategori</label>
        <select id="mm-category" value={f.category} onChange={(e) => set('category', e.target.value)} className={field}>
          {MATERI_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select></div>
      <div className="flex flex-col gap-1"><label htmlFor="mm-level" className="font-semibold">Tingkat kesulitan</label>
        <select id="mm-level" value={f.level} onChange={(e) => set('level', e.target.value)} className={field}>
          {DIFFICULTIES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
        </select></div>
      <div className="flex flex-col gap-1 sm:col-span-2"><label htmlFor="mm-title" className="font-semibold">Judul</label>
        <input id="mm-title" value={f.title} onChange={(e) => set('title', e.target.value)} aria-invalid={!!errors.title} aria-describedby={desc('title')} className={field} placeholder="Contoh: Mengenal Buah" />{err('title')}</div>
      <div className="flex flex-col gap-1 sm:col-span-2"><label htmlFor="mm-description" className="font-semibold">Deskripsi singkat</label>
        <input id="mm-description" value={f.description} onChange={(e) => set('description', e.target.value)} aria-invalid={!!errors.description} aria-describedby={desc('description')} className={field} />{err('description')}</div>
      <div className="flex flex-col gap-1"><label htmlFor="mm-objectives" className="font-semibold">Tujuan belajar <span className="font-normal text-muted">(satu per baris)</span></label>
        <textarea id="mm-objectives" rows={3} value={f.objectives} onChange={(e) => set('objectives', e.target.value)} aria-invalid={!!errors.objectives} aria-describedby={desc('objectives')} className={field} />{err('objectives')}</div>
      <div className="flex flex-col gap-1"><label htmlFor="mm-explanation" className="font-semibold">Penjelasan sederhana <span className="font-normal text-muted">(satu kalimat per baris)</span></label>
        <textarea id="mm-explanation" rows={3} value={f.explanation} onChange={(e) => set('explanation', e.target.value)} aria-invalid={!!errors.explanation} aria-describedby={desc('explanation')} className={field} />{err('explanation')}</div>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 font-semibold">Format aktivitas</legend>
        <div className="flex flex-wrap gap-2">
          {([['cards', 'Kartu bergambar'], ['sequence', 'Menyusun urutan langkah']] as const).map(([id, label]) => (
            <label key={id} className={`cursor-pointer rounded-full border-2 px-4 py-2 font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${f.format === id ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface'}`}>
              <input type="radio" name="mm-format" className="sr-only" checked={f.format === id} onChange={() => set('format', id)} />{label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1 sm:col-span-2">
        <label htmlFor="mm-items" className="font-semibold">{f.format === 'cards' ? 'Kartu' : 'Langkah (urut dari pertama)'} <span className="font-normal text-muted">(satu per baris: simbol | nama | keterangan)</span></label>
        <textarea id="mm-items" rows={5} value={f.items} onChange={(e) => set('items', e.target.value)} aria-invalid={!!errors.items} aria-describedby={desc('items') ?? 'mm-items-hint'} className={`${field} font-mono`} placeholder={'🍎 | Apel | Buah berwarna merah\n🍌 | Pisang | Buah berwarna kuning\n🍇 | Anggur | Buah kecil-kecil'} />
        <p id="mm-items-hint" className="text-sm text-muted">Simbol bisa berupa emoji. Latihan dibuat otomatis dari kartu atau langkah ini.</p>
        {err('items')}
      </div>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit"><Save className="h-5 w-5" aria-hidden="true" /> Simpan materi</Button>
        <Button variant="soft" onClick={() => onDone('')}><X className="h-5 w-5" aria-hidden="true" /> Batal</Button>
      </div>
    </form>
  );
}

function EditRow({ m, onClose }: { m: Material & { hidden: boolean }; onClose: (msg: string) => void }) {
  const { edit } = useMaterials();
  const [title, setTitle] = useState(m.title);
  const [description, setDescription] = useState(m.description);
  const [level, setLevel] = useState<Difficulty>(m.level);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; edit(m.id, { title: title.trim(), description: description.trim(), level }); onClose(`Materi "${title.trim()}" diperbarui.`); }}
      className="mt-3 grid gap-3 rounded-2xl bg-bg p-4 sm:grid-cols-[2fr_3fr_1fr_auto] sm:items-end">
      <div className="flex flex-col gap-1"><label htmlFor={`e-t-${m.id}`} className="text-sm font-semibold">Judul</label><input id={`e-t-${m.id}`} required value={title} onChange={(e) => setTitle(e.target.value)} className={field} /></div>
      <div className="flex flex-col gap-1"><label htmlFor={`e-d-${m.id}`} className="text-sm font-semibold">Deskripsi</label><input id={`e-d-${m.id}`} value={description} onChange={(e) => setDescription(e.target.value)} className={field} /></div>
      <div className="flex flex-col gap-1"><label htmlFor={`e-l-${m.id}`} className="text-sm font-semibold">Tingkat</label>
        <select id={`e-l-${m.id}`} value={level} onChange={(e) => setLevel(e.target.value as Difficulty)} className={field}>{DIFFICULTIES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select></div>
      <div className="flex gap-2"><Button type="submit">Simpan</Button><Button variant="soft" onClick={() => onClose('')}>Batal</Button></div>
    </form>
  );
}

/** Teacher tools to add, edit, hide and export materials. */
export function MaterialManager() {
  const { all, edit, remove, resetAll } = useMaterials();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [status, setStatus] = useState('');
  const [cat, setCat] = useState<MateriCategoryId>('literasi');
  const json = JSON.stringify(all.filter((m) => m.custom), null, 2);
  const list = all.filter((m) => m.category === cat);

  const copy = async () => {
    try { await navigator.clipboard.writeText(json); setStatus('Data JSON disalin.'); }
    catch { const t = document.getElementById('mm-json') as HTMLTextAreaElement | null; t?.select(); setStatus('Teks sudah dipilih. Tekan Ctrl+C untuk menyalin.'); }
  };

  return (
    <section aria-labelledby="kelola" className="rk-card flex flex-col gap-5 rounded-blob bg-surface p-6 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="kelola" className="text-2xl font-bold">Kelola materi</h2>
          <p className="text-muted">Tambah materi baru, ubah judul dan tingkat, atau sembunyikan materi dari anak. Perubahan tersimpan di perangkat ini.</p>
        </div>
        {!adding && <Button onClick={() => setAdding(true)}><Plus className="h-5 w-5" aria-hidden="true" /> Tambah materi</Button>}
      </div>
      <p role="status" className={status ? 'rounded-2xl bg-good-bg p-3 font-semibold text-good' : 'sr-only'}>{status}</p>
      {adding && <AddForm onDone={(msg) => { setAdding(false); if (msg) setStatus(msg); }} />}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih kategori">
        {MATERI_CATEGORIES.map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}
            className={`rk-outline rounded-full border-2 px-4 py-2 font-semibold ${cat === c.id ? 'border-primary bg-primary text-on-primary' : 'border-line bg-bg'}`}>
            {c.title} ({all.filter((m) => m.category === c.id).length})
          </button>
        ))}
      </div>

      <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line">
        {list.map((m) => (
          <li key={m.id} className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl" aria-hidden="true">{m.illustration.symbol}</span>
              <div className="min-w-0 flex-1">
                <a href={href(materialRoute(m))} className="font-semibold hover:text-primary hover:underline">{m.title}</a>
                <p className="text-sm text-muted">
                  {DIFFICULTIES.find((d) => d.id === m.level)!.label} · {m.custom ? 'Buatan pendamping' : 'Bawaan'}{m.hidden ? ' · Disembunyikan' : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="soft" className="!min-h-[44px] !px-4" onClick={() => setEditing(editing === m.id ? null : m.id)} aria-expanded={editing === m.id}><Pencil className="h-4 w-4" aria-hidden="true" /> Edit<span className="sr-only"> {m.title}</span></Button>
                <Button variant="soft" className="!min-h-[44px] !px-4" onClick={() => { edit(m.id, { hidden: !m.hidden }); setStatus(`${m.title} ${m.hidden ? 'ditampilkan' : 'disembunyikan'}.`); }}>
                  {m.hidden ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />} {m.hidden ? 'Tampilkan' : 'Sembunyikan'}<span className="sr-only"> {m.title}</span>
                </Button>
                {m.custom && (confirmDel === m.id ? (
                  <span className="flex items-center gap-2 rounded-full bg-hint-bg px-3 py-1 text-sm font-semibold text-hint">Hapus?
                    <Button className="!min-h-[40px] !px-3" onClick={() => { remove(m.id); setConfirmDel(null); setStatus(`${m.title} dihapus.`); }}>Ya</Button>
                    <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setConfirmDel(null)}>Batal</Button>
                  </span>
                ) : (
                  <Button variant="soft" className="!min-h-[44px] !px-4" onClick={() => setConfirmDel(m.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus<span className="sr-only"> {m.title}</span></Button>
                ))}
              </div>
            </div>
            {editing === m.id && <EditRow m={m} onClose={(msg) => { setEditing(null); if (msg) setStatus(msg); }} />}
          </li>
        ))}
      </ul>

      <details className="rounded-2xl bg-bg p-4">
        <summary className="cursor-pointer font-semibold">Data materi buatan pendamping (JSON, untuk dipindahkan ke server atau CMS)</summary>
        <label htmlFor="mm-json" className="mt-3 block text-sm text-muted">Struktur sama dengan materi bawaan: judul, tujuan, penjelasan, media (gambar, audio, video dengan subtitle), aktivitas, dan latihan.</label>
        <textarea id="mm-json" readOnly rows={8} value={json} className={`${field} mt-2 font-mono text-sm`} />
        <Button variant="soft" className="mt-2" onClick={copy}><Copy className="h-5 w-5" aria-hidden="true" /> Salin JSON</Button>
      </details>

      {!confirmReset ? (
        <Button variant="ghost" className="self-start" onClick={() => setConfirmReset(true)}>Kembalikan semua materi ke bawaan</Button>
      ) : (
        <div role="alertdialog" aria-labelledby="mm-reset" className="flex flex-wrap items-center gap-3 rounded-2xl bg-hint-bg p-4">
          <p id="mm-reset" className="flex-1 font-semibold text-hint">Hapus semua materi buatan dan semua perubahan?</p>
          <Button onClick={() => { resetAll(); setConfirmReset(false); setStatus('Materi kembali ke bawaan.'); }}>Ya, kembalikan</Button>
          <Button variant="soft" onClick={() => setConfirmReset(false)}>Batal</Button>
        </div>
      )}
    </section>
  );
}
