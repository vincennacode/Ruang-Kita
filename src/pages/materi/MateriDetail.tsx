import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Puzzle, RotateCcw, Target, PencilLine } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { DifficultyPicker } from '../../components/DifficultyPicker';
import { SpeakButton, Symbol, Button } from '../../components/ui';
import { MATERI_CATEGORIES } from '../../data/materi/categories';
import { categoryRoute, materialRoute } from '../../data/materi';
import { ACTIVITY_LABEL, METHOD_LABEL, type Material } from '../../data/materi/types';
import type { Difficulty } from '../../data/types';
import { useMaterials } from '../../context/MaterialsContext';
import { useProgress } from '../../context/ProgressContext';
import { href } from '../../router';
import { ActivityRenderer } from './activities/ActivityRenderer';
import { PracticeQuiz } from './PracticeQuiz';
import { LEVEL_LABEL } from './MateriHub';

function Section({ icon: Icon, title, id, children }: { icon: typeof Target; title: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rk-card rounded-blob bg-surface p-5 shadow-soft sm:p-8">
      <h2 id={id} className="mb-4 flex items-center gap-2 text-2xl font-bold"><Icon className="h-6 w-6 text-primary" aria-hidden="true" />{title}</h2>
      {children}
    </section>
  );
}

export default function MateriDetail({ material: m }: { material: Material }) {
  const { materials } = useMaterials();
  const { complete } = useProgress();
  const cat = MATERI_CATEGORIES.find((c) => c.id === m.category)!;
  const [run, setRun] = useState(0);
  const [level, setLevel] = useState<Difficulty>(m.level);
  const counted = useRef(false);
  // Materials are sorted by category then order, so the next item continues into the next category.
  const next = materials[materials.findIndex((x) => x.id === m.id) + 1];

  // Count a material as done at most once per visit.
  const done = useCallback(() => { if (!counted.current) { counted.current = true; complete(`materi:${m.id}`); } }, [complete, m.id]);
  const restart = () => { counted.current = false; setRun((r) => r + 1); document.getElementById('page-title')?.focus(); window.scrollTo({ top: 0 }); };
  const narration = m.media?.narration ?? [m.title, ...m.explanation].join('. ');

  return (
    <>
      <PageHeader title={m.title} intro={m.description} tint={cat.tint} back={{ to: categoryRoute(cat.id), label: `Kembali ke ${cat.title}` }} symbol={<Symbol symbol={m.illustration.symbol} className="text-4xl" />}>
        <ul className="flex flex-wrap gap-2 text-sm" aria-label="Info materi">
          <li className="rounded-full bg-surface px-3 py-1 font-semibold">Tingkat: {LEVEL_LABEL[m.level]}</li>
          <li className="rounded-full bg-surface px-3 py-1">Format: {ACTIVITY_LABEL[m.activity.type]}</li>
          {m.methods.map((x) => <li key={x} className="rounded-full bg-surface px-3 py-1">{METHOD_LABEL[x]}</li>)}
        </ul>
      </PageHeader>
      <div className="rk-gutter" key={run}>
        <div className="mx-auto flex max-w-5xl flex-col gap-6 py-8">
          <div className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
            <Section icon={Target} title="Tujuan belajar" id="tujuan">
              <ul className="flex flex-col gap-2">
                {m.objectives.map((o) => (
                  <li key={o} className="flex gap-2"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-accent" aria-hidden="true">✓</span>{o}</li>
                ))}
              </ul>
            </Section>
            <Section icon={BookOpen} title="Penjelasan" id="penjelasan">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {m.media?.image ? (
                  <img src={m.media.image.src} alt={m.media.image.alt} className="w-40 rounded-3xl" />
                ) : (
                  <figure className="flex h-32 w-32 shrink-0 items-center justify-center rounded-3xl bg-bg" role="img" aria-label={m.illustration.alt}>
                    <Symbol symbol={m.illustration.symbol} className="text-7xl" />
                  </figure>
                )}
                <div className="flex flex-col gap-3">
                  <ol className="flex flex-col gap-2 text-lg">
                    {m.explanation.map((e, i) => <li key={i} className="flex gap-2"><span className="font-display font-bold text-primary" aria-hidden="true">{i + 1}.</span>{e}</li>)}
                  </ol>
                  <SpeakButton text={narration} label="Bacakan penjelasan" />
                </div>
              </div>
              {m.media?.audio && (
                <figure className="mt-4">
                  <audio controls preload="none" src={m.media.audio.src} className="w-full" />
                  <figcaption className="mt-2 text-sm text-muted">Transkrip: {m.media.audio.transcript}</figcaption>
                </figure>
              )}
              {m.media?.video && (
                <figure className="mt-4">
                  <video controls preload="none" poster={m.media.video.poster} className="w-full rounded-2xl" aria-label={m.media.video.title}>
                    <source src={m.media.video.src} />
                    <track kind="captions" src={m.media.video.captions} srcLang="id" label="Bahasa Indonesia" default />
                  </video>
                  <figcaption className="mt-2 text-sm text-muted">{m.media.video.title} (dengan teks/subtitle)</figcaption>
                </figure>
              )}
            </Section>
          </div>

          <Section icon={Puzzle} title="Aktivitas" id="aktivitas">
            {m.activity.type === 'module' && <div className="mb-5"><DifficultyPicker value={level} onChange={setLevel} name={`lvl-${m.id}`} /></div>}
            <ActivityRenderer activity={m.activity} level={level} onComplete={done} />
          </Section>

          {m.practice && m.practice.length > 0 && (
            <Section icon={PencilLine} title="Latihan" id="latihan">
              <PracticeQuiz questions={m.practice} onDone={done} />
            </Section>
          )}

          <nav aria-label="Navigasi materi" className="flex flex-wrap gap-3">
            <a href={href(categoryRoute(cat.id))} className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-line bg-surface px-6 font-semibold text-ink no-underline hover:border-primary">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Kembali ke kategori
            </a>
            <Button variant="soft" onClick={restart}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Ulangi materi</Button>
            {next && (
              <a href={href(materialRoute(next))} className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-6 font-semibold text-on-primary no-underline sm:ml-auto">
                Materi berikutnya: {next.title} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}
