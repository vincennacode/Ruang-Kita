import { useMemo, useState } from 'react';
import { BookCopy, Copy, Eye, ListPlus, Pencil, Search } from 'lucide-react';
import { Button } from '../../components/ui';
import { BASE_MATERIALS } from '../../data/materi';
import { useLms } from '../../lms/LmsContext';
import { PubPill } from '../../lms/components/StatusPill';
import { LMS_CATEGORIES, type Block, type LmsCategory, type LmsMaterial } from '../../lms/types';
import { nowIso, uid } from '../../lms/util';
import { navigate } from '../../router';
import { inputCls, labelCls, TeacherPage } from './TeacherLayout';

interface Entry { key: string; title: string; description: string; category: LmsCategory; tags: string[]; source: 'saya' | 'bawaan'; status?: 'draft' | 'terbit'; ref: string }

const RM_CAT: Record<string, LmsCategory> = { literasi: 'literasi', numerasi: 'numerasi', lingkungan: 'lingkungan', komunikasi: 'komunikasi', keterampilan: 'keterampilan' };

export default function Bank() {
  const { db, saveMaterial, duplicateMaterial, setTaskPrefill } = useLms();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<'semua' | LmsCategory>('semua');
  const [src, setSrc] = useState<'semua' | 'saya' | 'draft' | 'bawaan'>('semua');
  const [tag, setTag] = useState('');
  const [msg, setMsg] = useState('');

  const entries = useMemo<Entry[]>(() => [
    ...db.materials.map((m) => ({ key: m.id, title: m.title, description: m.description, category: m.category, tags: m.tags, source: 'saya' as const, status: m.status, ref: m.id })),
    ...BASE_MATERIALS.map((m) => ({ key: `rm:${m.id}`, title: m.title, description: m.description, category: m.id === 'kalibataku' ? 'kalibataku' : RM_CAT[m.category], tags: [m.activity.type], source: 'bawaan' as const, ref: m.id })),
  ], [db.materials]);
  const allTags = [...new Set(db.materials.flatMap((m) => m.tags))].sort();
  const list = entries.filter((e) =>
    (cat === 'semua' || e.category === cat) && (src === 'semua' || (src === 'draft' ? e.status === 'draft' : e.source === src)) &&
    (!tag || e.tags.includes(tag)) && (!q || `${e.title} ${e.description} ${e.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())));

  /** Copies a built-in Ruang Materi item into an editable draft. */
  const importBuiltIn = (id: string) => {
    const b = BASE_MATERIALS.find((x) => x.id === id)!;
    const blocks: Block[] = [
      { id: uid('b'), kind: 'heading', text: b.title },
      ...b.explanation.map((t) => ({ id: uid('b'), kind: 'paragraph' as const, text: t })),
      { id: uid('b'), kind: 'visual', symbols: b.illustration.symbol, caption: b.illustration.alt },
      ...(b.practice ?? []).slice(0, 2).map((p) => ({ id: uid('b'), kind: 'question' as const, prompt: p.prompt, options: p.options, answer: p.options.indexOf(p.answer), feedback: p.answer })),
    ];
    const m: LmsMaterial = { id: uid('m'), title: b.title, description: b.description, category: b.id === 'kalibataku' ? 'kalibataku' : RM_CAT[b.category], classIds: [], level: b.level, objectives: b.objectives, blocks, tags: ['dari Ruang Materi'], status: 'draft', authorId: db.teacher.id, createdAt: nowIso(), updatedAt: nowIso(), sourceId: `rm:${b.id}` };
    saveMaterial(m);
    navigate(`guru-materi-edit-${m.id}`);
  };

  const groups = LMS_CATEGORIES.map((c) => ({ c, items: list.filter((e) => e.category === c.id) })).filter((g) => g.items.length);

  return (
    <TeacherPage title="Bank Materi" description="Simpan, cari, dan gunakan ulang materi. Termasuk 26 materi bawaan Ruang Materi yang bisa disalin dan disesuaikan.">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-1 sm:col-span-2 xl:col-span-1"><label htmlFor="bk-q" className={labelCls}>Cari</label>
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-muted" aria-hidden="true" /><input id="bk-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} className={`${inputCls} pl-10`} placeholder="judul, label…" /></div></div>
        <div className="flex flex-col gap-1"><label htmlFor="bk-c" className={labelCls}>Kategori</label><select id="bk-c" value={cat} onChange={(e) => setCat(e.target.value as LmsCategory)} className={inputCls}><option value="semua">Semua</option>{LMS_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
        <div className="flex flex-col gap-1"><label htmlFor="bk-s" className={labelCls}>Sumber</label><select id="bk-s" value={src} onChange={(e) => setSrc(e.target.value as typeof src)} className={inputCls}><option value="semua">Semua</option><option value="saya">Materi saya</option><option value="draft">Draft saya</option><option value="bawaan">Bawaan Ruang Kita</option></select></div>
        <div className="flex flex-col gap-1"><label htmlFor="bk-t" className={labelCls}>Label</label><select id="bk-t" value={tag} onChange={(e) => setTag(e.target.value)} className={inputCls}><option value="">Semua label</option>{allTags.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
      </form>
      <p className="font-semibold" aria-live="polite">{list.length} materi</p>
      <p role="status" className={msg ? 'rounded-xl bg-good-bg p-3 font-semibold text-good' : 'sr-only'}>{msg}</p>
      {groups.map(({ c, items }) => (
        <section key={c.id} aria-labelledby={`bg-${c.id}`}>
          <h2 id={`bg-${c.id}`} className="mb-3 flex items-center gap-2 text-xl font-bold"><span aria-hidden="true">{c.symbol}</span> {c.label} <span className="text-base font-normal text-muted">({items.length})</span></h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {items.map((e) => (
              <li key={e.key} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{e.title}</span>{e.status ? <PubPill status={e.status} /> : <span className="rounded-full bg-lilac px-2.5 py-0.5 text-xs font-semibold">Bawaan</span>}</div>
                <p className="text-sm text-muted">{e.description}</p>
                {e.tags.length > 0 && e.source === 'saya' && <p className="flex flex-wrap gap-1">{e.tags.map((t) => <span key={t} className="rounded-full bg-bg px-2 py-0.5 text-xs">#{t}</span>)}</p>}
                <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                  {e.source === 'saya' ? (
                    <>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => navigate(`guru-materi-edit-${e.ref}`)}><Pencil className="h-4 w-4" aria-hidden="true" /> Edit<span className="sr-only"> {e.title}</span></Button>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => { duplicateMaterial(e.ref); setMsg(`Salinan "${e.title}" dibuat sebagai draft.`); }}><Copy className="h-4 w-4" aria-hidden="true" /> Gunakan ulang<span className="sr-only"> {e.title}</span></Button>
                    </>
                  ) : (
                    <>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => navigate(`materi-${e.ref}`)}><Eye className="h-4 w-4" aria-hidden="true" /> Lihat<span className="sr-only"> {e.title}</span></Button>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => importBuiltIn(e.ref)}><BookCopy className="h-4 w-4" aria-hidden="true" /> Salin ke materi saya<span className="sr-only"> {e.title}</span></Button>
                    </>
                  )}
                  <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => { setTaskPrefill(e.key.startsWith('rm:') ? e.key : e.ref); navigate('guru-tugas-baru'); }}><ListPlus className="h-4 w-4" aria-hidden="true" /> Buat tugas<span className="sr-only"> dari {e.title}</span></Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </TeacherPage>
  );
}
