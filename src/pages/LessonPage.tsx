import { useState } from 'react';
import { Info } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { Symbol } from '../components/ui';
import type { Category, Difficulty } from '../data/types';
import { useProgress } from '../context/ProgressContext';
import LettersModule from './modules/LettersModule';
import NumbersModule from './modules/NumbersModule';
import CardsModule from './modules/CardsModule';

export default function LessonPage({ category }: { category: Category }) {
  const { defaultDifficulty } = useProgress();
  const [level, setLevel] = useState<Difficulty>(defaultDifficulty);
  const isWord = /^[A-Za-z0-9]+$/.test(category.symbol);

  return (
    <>
      <PageHeader
        title={category.title}
        intro={category.description}
        tint={category.tint}
        back={{ to: 'belajar', label: 'Kembali ke Ruang Belajar' }}
        symbol={isWord ? <span className="font-display text-3xl font-bold text-primary" aria-hidden="true">{category.symbol}</span> : <Symbol symbol={category.symbol} className="text-4xl" />}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <DifficultyPicker value={level} onChange={setLevel} name={`level-${category.id}`} />
          <p className="flex max-w-md items-start gap-2 rounded-2xl bg-surface p-3 text-sm">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <span><span className="font-semibold">Cara belajar: </span>{category.howTo}</span>
          </p>
        </div>
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto max-w-4xl py-10">
          {category.kind === 'letters' && <LettersModule key={level} level={level} />}
          {category.kind === 'numbers' && <NumbersModule key={level} level={level} />}
          {category.kind === 'cards' && <CardsModule key={level} level={level} categoryId={category.id} />}
        </div>
      </div>
    </>
  );
}
