import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IceShell, IceDone } from './IceShell';
import { Button, SpeakButton, Symbol } from '../../components/ui';
import { STORIES } from '../../data/icebreaking';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

/** Branching everyday story. Every choice is welcomed with friendly feedback. */
export default function StoryGame() {
  const [storyId, setStoryId] = useState<string | null>(null);
  const [node, setNode] = useState('');
  const [fb, setFb] = useState<{ text: string; next: string } | null>(null);
  const [path, setPath] = useState<string[]>([]);
  const { cue, say } = useSettings();
  const { complete } = useProgress();
  const story = STORIES.find((s) => s.id === storyId);

  const start = (id: string) => { const s = STORIES.find((x) => x.id === id)!; setStoryId(id); setNode(s.start); setFb(null); setPath([]); };
  const restart = () => (storyId ? start(storyId) : undefined);

  if (!story) {
    return (
      <IceShell id="cerita" instruction="Pilih cerita. Kamu yang menentukan kelanjutannya." onRestart={() => setStoryId(null)}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {STORIES.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => start(s.id)} className="rk-outline flex w-full items-center gap-4 rounded-blob border-[3px] border-line bg-surface p-6 text-left hover:border-primary">
                <Symbol symbol={s.symbol} className="text-6xl" /><span className="font-display text-2xl font-semibold">{s.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </IceShell>
    );
  }

  const n = story.nodes[node];
  const ended = n.choices.length === 0;

  return (
    <IceShell id="cerita" instruction={`Cerita: ${story.title}. Pilih apa yang terjadi selanjutnya.`} onRestart={restart}
      onSkip={ended ? undefined : () => { const c = n.choices[0]; setNode(c.next); setFb(null); }} skipLabel="Lewati bagian ini">
      {ended ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col items-center gap-3 rounded-blob bg-peach p-8 text-center">
            <span className="text-7xl" aria-hidden="true">{n.scene}</span>
            <p className="font-display text-2xl font-semibold">{n.text}</p>
            <SpeakButton text={n.text} />
          </div>
          {path.length > 0 && <p className="text-muted">Pilihanmu: {path.join(' → ')}</p>}
          <IceDone title="Ceritanya selesai!" message="Kamu bisa mengulang dan memilih jalan cerita yang berbeda." onAgain={restart} />
          <Button variant="soft" className="self-start" onClick={() => setStoryId(null)}>Pilih cerita lain</Button>
        </div>
      ) : (
        <section aria-labelledby="st-t" className="flex flex-col gap-5">
          <div className="flex flex-col items-center gap-3 rounded-blob bg-peach p-6 text-center sm:p-8">
            <span className="text-7xl" aria-hidden="true">{n.scene}</span>
            <h2 id="st-t" className="font-display text-2xl font-semibold" aria-live="polite">{n.text}</h2>
            <SpeakButton text={n.text} label="Bacakan cerita" />
          </div>
          {!fb ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {n.choices.map((c) => (
                <button key={c.label} type="button" onClick={() => { setFb({ text: c.feedback, next: c.next }); setPath((p) => [...p, c.label]); cue('success'); say(c.feedback); }}
                  className="rk-outline flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-3xl border-[3px] border-line bg-surface p-4 text-center font-semibold hover:border-primary">
                  <Symbol symbol={c.symbol} className="text-5xl" />{c.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p role="status" className="rounded-2xl bg-good-bg p-4 text-lg font-semibold text-good">{fb.text}</p>
              <Button onClick={() => { setNode(fb.next); setFb(null); if (story.nodes[fb.next].choices.length === 0) complete('ice:cerita'); }}>Lanjutkan cerita <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
            </div>
          )}
        </section>
      )}
    </IceShell>
  );
}
