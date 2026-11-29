import { useEffect } from 'react';
import { Target } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Symbol } from '../../components/ui';
import { useLms } from '../../lms/LmsContext';
import { BlocksView } from '../../lms/components/BlocksView';
import { LMS_CATEGORIES } from '../../lms/types';

/** A teacher-made material shown to students (or previewed by the teacher). */
export default function ClassMaterialView({ id, preview = false }: { id: string; preview?: boolean }) {
  const { db, session, me, log } = useLms();
  const m = db.materials.find((x) => x.id === id);
  const allowed = !!m && (session.role === 'guru' || (m.status === 'terbit' && !!me && m.classIds.some((c) => me.classIds.includes(c))));
  useEffect(() => { if (allowed && m && session.role === 'siswa') log('materi-dibuka', m.id, m.title); }, [allowed, m?.id]);

  if (!m || !allowed) {
    return <div className="rk-gutter"><div className="mx-auto max-w-xl py-20 text-center"><h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none">Materi tidak tersedia</h1><p className="mt-2 text-muted">Materi ini belum diterbitkan untuk kelasmu, atau kamu perlu masuk terlebih dahulu.</p></div></div>;
  }
  const cat = LMS_CATEGORIES.find((c) => c.id === m.category)!;
  return (
    <>
      <PageHeader title={m.title} intro={m.description} tint="mint" back={preview ? { to: 'guru-materi', label: 'Kembali ke Materi Pembelajaran' } : { to: session.role === 'siswa' ? 'siswa' : 'beranda', label: 'Kembali ke Beranda' }} symbol={<Symbol symbol={cat.symbol} className="text-4xl" />}>
        {preview && <p className="w-fit rounded-full bg-surface px-4 py-1 text-sm font-semibold">Pratinjau guru · {m.status === 'draft' ? 'Draft (belum terlihat siswa)' : 'Terbit'}</p>}
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 py-8">
          {m.objectives.length > 0 && (
            <section aria-labelledby="tj" className="rounded-3xl bg-surface p-5 shadow-soft">
              <h2 id="tj" className="mb-2 flex items-center gap-2 text-xl font-bold"><Target className="h-5 w-5 text-primary" aria-hidden="true" /> Tujuan belajar</h2>
              <ul className="list-disc pl-6">{m.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
            </section>
          )}
          <article className="rounded-blob bg-surface p-5 shadow-soft sm:p-8"><BlocksView blocks={m.blocks} /></article>
        </div>
      </div>
    </>
  );
}
