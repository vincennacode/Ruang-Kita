import { PageHeader } from '../../components/PageHeader';
import { Symbol } from '../../components/ui';
import type { MateriCategory as Cat } from '../../data/materi/types';
import { useMaterials } from '../../context/MaterialsContext';
import { MaterialCard } from './MateriHub';

export default function MateriCategory({ category }: { category: Cat }) {
  const { materials } = useMaterials();
  const list = materials.filter((m) => m.category === category.id);
  return (
    <>
      <PageHeader title={category.title} intro={category.description} tint={category.tint} back={{ to: 'materi', label: 'Kembali ke Ruang Materi' }} symbol={<Symbol symbol={category.symbol} className="text-4xl" />} />
      <div className="rk-gutter">
        <div className="mx-auto max-w-6xl py-10">
          <h2 className="mb-4 text-2xl font-bold">{list.length} materi</h2>
          {list.length ? (
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((m) => <li key={m.id}><MaterialCard m={m} /></li>)}
            </ol>
          ) : <p className="rounded-2xl bg-hint-bg p-4 text-hint">Semua materi di kategori ini sedang disembunyikan oleh pendamping.</p>}
        </div>
      </div>
    </>
  );
}
