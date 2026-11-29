import { useMemo, useState } from 'react';
import { Stepper } from '../../components/Stepper';
import { Celebration } from '../../components/Feedback';
import { Shape } from '../../components/Shape';
import { SpeakButton, Symbol } from '../../components/ui';
import { CARD_LESSONS } from '../../data/lessons';
import { DIFFICULTIES, type Difficulty, type LessonItem } from '../../data/types';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';

const rank = (d: Difficulty) => DIFFICULTIES.findIndex((x) => x.id === d);

function Visual({ item }: { item: LessonItem }) {
  if (item.swatch) {
    return (
      <span className="flex h-40 w-40 items-center justify-center rounded-full border-4 border-ink" style={{ background: item.swatch }} aria-hidden="true" />
    );
  }
  if (item.shape) return <Shape shape={item.shape} className="h-40 w-40" />;
  return <Symbol symbol={item.symbol} className="text-[7rem]" />;
}

export default function CardsModule({ level, categoryId }: { level: Difficulty; categoryId: string }) {
  const items = useMemo(() => (CARD_LESSONS[categoryId] ?? []).filter((i) => rank(i.level) <= rank(level)), [categoryId, level]);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const { complete } = useProgress();
  const { cue } = useSettings();
  const item = items[index];
  const showDetail = level !== 'mudah' && item.detail;
  const spoken = [item.title, item.caption, showDetail ? item.detail : ''].filter(Boolean).join('. ');

  if (finished) {
    return (
      <Celebration
        title="Kerja bagus!"
        message={`Kamu sudah melihat ${items.length} kartu. Ulangi kapan saja kamu mau.`}
        onAgain={() => { setIndex(0); setFinished(false); }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <article key={item.id} className="rk-card rk-pop flex flex-col items-center gap-5 rounded-blob bg-surface p-8 text-center shadow-lift" aria-labelledby="card-heading">
        <div className="flex h-48 items-center justify-center">
          <Visual item={item} />
        </div>
        <h2 id="card-heading" className="text-4xl font-bold">{item.title}</h2>
        {item.caption && <p className="max-w-lg text-xl text-muted">{item.caption}</p>}
        {showDetail && <p className="max-w-lg rounded-2xl bg-sun px-5 py-3 text-lg">{item.detail}</p>}
        <SpeakButton text={spoken} label={`Dengarkan: ${item.title}`} size="lg" />
      </article>

      <Stepper
        index={index}
        count={items.length}
        onChange={(i) => { setIndex(i); cue('tap'); }}
        onFinish={() => { complete(`belajar:${categoryId}`); cue('success'); setFinished(true); }}
      />
    </div>
  );
}
