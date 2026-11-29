import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Search, X } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Symbol, tintBg } from '../../components/ui';
import { MATERI_CATEGORIES } from '../../data/materi/categories';
import { categoryRoute, materialRoute } from '../../data/materi';
import { ACTIVITY_LABEL, METHOD_LABEL, type Material, type Method } from '../../data/materi/types';
import { DIFFICULTIES, type Difficulty } from '../../data/types';
import { useMaterials } from '../../context/MaterialsContext';
import { useProgress } from '../../context/ProgressContext';
import { href } from '../../router';

export const LEVEL_LABEL: Record<Difficulty, string> = { mudah: 'Mudah', sedang: 'Sedang', menantang: 'Menantang' };

export function MaterialCard({ m }: { m: Material }) {
  const { timesDone } = useProgress();
  const done = timesDone(`materi:${m.id}`);
  const cat = MATERI_CATEGORIES.find((c) => c.id === m.category)!;
  return (
    <a href={href(materialRoute(m))} className="rk-tile group flex h-full flex-col gap-3 rounded-3xl bg-surface p-5 no-underline shadow-soft transition-transform hover:-translate-y-1">
      <span className="flex items-start gap-3">
        <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${tintBg[cat.tint]}`}><Symbol symbol={m.illustration.symbol} className="text-4xl" /></span>
        <span className="flex min-w-0 flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">{cat.title}</span>
          <span className="font-display text-xl font-semibold text-ink">{m.title}</span>
        </span>
      </span>
      <span className="text-muted">{m.description}</span>
      <span className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-sm">
        <span className="rounded-full bg-bg px-3 py-1 font-semibold text-ink">{LEVEL_LABEL[m.level]}</span>
        <span className="rounded-full bg-bg px-3 py-1 text-ink">{ACTIVITY_LABEL[m.activity.type]}</span>
        {m.custom && <span className="rounded-full bg-lilac px-3 py-1 font-semibold text-ink">Buatan pendamping</span>}
        {done > 0 && <span className="inline-flex items-center gap-1 font-semibold text-good"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {done}×</span>}
        <ArrowRight className="ml-auto h-5 w-5 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </a>
  );
}

export default function MateriHub() {
  const { materials } = useMaterials();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('semua');
  const [level, setLevel] = useState<'semua' | Difficulty>('semua');
  const [method, setMethod] = useState<'semua' | Method>('semua');
  const filtering = q || cat !== 'semua' || level !== 'semua' || method !== 'semua';

  const results = useMemo(() => materials.filter((m) =>
    (cat === 'semua' || m.category === cat) && (level === 'semua' || m.level === level) &&
    (method === 'semua' || m.methods.includes(method)) &&
    (!q || (m.title + ' ' + m.description).toLowerCase().includes(q.toLowerCase())),
  ), [materials, q, cat, level, method]);

  const select = 'h-12 w-full rounded-2xl border-2 border-line bg-surface px-3 font-semibold text-ink';

  return (
    <>
      <PageHeader title="Ruang Materi" intro="Pusat semua materi belajar. Pilih kategori, atau cari materi berdasarkan tingkat dan cara belajar." tint="sky" symbol={<Symbol symbol="🗂️" className="text-4xl" />} />
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 py-10">
          <section aria-labelledby="kat">
            <h2 id="kat" className="mb-4 text-2xl font-bold">Kategori</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {MATERI_CATEGORIES.map((c) => {
                const n = materials.filter((m) => m.category === c.id).length;
                return (
                  <li key={c.id}>
                    <a href={href(categoryRoute(c.id))} className={`rk-tile flex h-full flex-col gap-2 rounded-blob ${tintBg[c.tint]} p-5 no-underline transition-transform hover:-translate-y-1`}>
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface"><Symbol symbol={c.symbol} className="text-3xl" /></span>
                      <span className="font-display text-xl font-semibold text-ink">{c.title}</span>
                      <span className="text-sm text-muted">{c.description}</span>
                      <span className="mt-auto pt-1 text-sm font-semibold text-primary">{n} materi</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="cari">
            <h2 id="cari" className="mb-4 text-2xl font-bold">Cari dan saring materi</h2>
            <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-3 rounded-3xl bg-surface p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-1">
                <label htmlFor="m-q" className="text-sm font-semibold">Kata kunci</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-muted" aria-hidden="true" />
                  <input id="m-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="misal: huruf" className={`${select} pl-10`} />
                </div>
              </div>
              <div className="flex flex-col gap-1"><label htmlFor="m-cat" className="text-sm font-semibold">Kategori</label>
                <select id="m-cat" value={cat} onChange={(e) => setCat(e.target.value)} className={select}>
                  <option value="semua">Semua kategori</option>{MATERI_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select></div>
              <div className="flex flex-col gap-1"><label htmlFor="m-lvl" className="text-sm font-semibold">Tingkat</label>
                <select id="m-lvl" value={level} onChange={(e) => setLevel(e.target.value as Difficulty)} className={select}>
                  <option value="semua">Semua tingkat</option>{DIFFICULTIES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select></div>
              <div className="flex flex-col gap-1"><label htmlFor="m-met" className="text-sm font-semibold">Metode belajar</label>
                <select id="m-met" value={method} onChange={(e) => setMethod(e.target.value as Method)} className={select}>
                  <option value="semua">Semua metode</option>{(Object.keys(METHOD_LABEL) as Method[]).map((k) => <option key={k} value={k}>{METHOD_LABEL[k]}</option>)}
                </select></div>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="font-semibold" aria-live="polite">{results.length} materi ditemukan</p>
              {filtering && <Button variant="ghost" onClick={() => { setQ(''); setCat('semua'); setLevel('semua'); setMethod('semua'); }}><X className="h-5 w-5" aria-hidden="true" /> Hapus saringan</Button>}
            </div>
            {results.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-hint-bg p-4 text-hint">Belum ada materi yang cocok. Coba hapus beberapa saringan.</p>
            ) : (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((m) => <li key={m.id}><MaterialCard m={m} /></li>)}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
