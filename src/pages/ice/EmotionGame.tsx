import { useMemo, useState } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { IceShell, IceDone } from './IceShell';
import { Button, SpeakButton, Symbol } from '../../components/ui';
import { EMOTION_SCENES, FEELINGS, type FeelingId } from '../../data/icebreaking';
import { pick } from '../../lib/random';
import { useIceSettings } from '../../context/IceSettingsContext';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

/**
 * No right or wrong answers. The child names their own feeling; the reply validates it and,
 * where useful, mentions that other children may feel something else.
 */
export default function EmotionGame() {
  const { level } = useIceSettings();
  const { settings, cue, say } = useSettings();
  const { complete } = useProgress();
  const [seed, setSeed] = useState(0);
  const count = level === 'mudah' ? 3 : level === 'sedang' ? 4 : 5;
  // `seed` changes on "Main lagi" to pick new situations
  const scenes = useMemo(() => pick(EMOTION_SCENES, count), [count, seed]);
  const [checkin, setCheckin] = useState<FeelingId | null>(null);
  const [i, setI] = useState(-1); // -1 = "how do you feel today?" check-in
  const [picked, setPicked] = useState<FeelingId | null>(null);
  const feelings = settings.simpleMode ? FEELINGS.slice(0, 4) : FEELINGS;
  const done = i >= scenes.length;

  const restart = () => { setSeed((s) => s + 1); setI(-1); setPicked(null); setCheckin(null); };
  const reply = (f: FeelingId): string => {
    const label = FEELINGS.find((x) => x.id === f)!.label.toLowerCase();
    if (i < 0) return `Terima kasih sudah bercerita. Kamu merasa ${label} hari ini. Semua perasaan boleh.`;
    const s = scenes[i];
    if (s.common.includes(f)) return `Kamu merasa ${label}. Banyak anak juga merasa begitu saat ${s.text.toLowerCase().replace(/\.$/, '')}.`;
    return `Kamu merasa ${label}. Perasaan setiap orang bisa berbeda, dan itu tidak apa-apa.`;
  };
  const choose = (f: FeelingId) => { setPicked(f); if (i < 0) setCheckin(f); cue('success'); say(reply(f)); };
  const next = () => { const n = i + 1; setI(n); setPicked(null); if (n >= scenes.length) complete('ice:emosi'); };

  const scene = i >= 0 && !done ? scenes[i] : null;
  const question = i < 0 ? 'Bagaimana perasaanmu hari ini?' : 'Kalau kamu di situasi ini, kamu merasa apa?';

  return (
    <IceShell id="emosi" instruction="Tidak ada jawaban yang salah. Pilih perasaan yang paling cocok untukmu." onRestart={restart} onSkip={done ? undefined : next} skipLabel="Lewati">
      {done ? (
        <IceDone title="Terima kasih sudah berbagi perasaan" message={checkin ? `Tadi kamu bilang merasa ${FEELINGS.find((x) => x.id === checkin)!.label.toLowerCase()}. Kamu boleh menceritakan perasaanmu kapan saja kepada guru atau orang tua.` : 'Kamu boleh menceritakan perasaanmu kapan saja.'} onAgain={restart} />
      ) : (
        <section aria-labelledby="emo-q" className="flex flex-col gap-5">
          {i >= 0 && <p className="font-semibold text-muted">Situasi {i + 1} dari {scenes.length}</p>}
          <div className="flex items-center gap-4 rounded-blob bg-sun p-6">
            {scene ? <Symbol symbol={scene.scene} className="text-7xl" /> : <Heart className="h-16 w-16 text-primary" aria-hidden="true" />}
            <div className="min-w-0">
              {scene && <p className="font-display text-2xl font-semibold">{scene.text}</p>}
              <h2 id="emo-q" className={scene ? 'text-lg text-muted' : 'text-2xl font-bold'}>{question}</h2>
            </div>
            <SpeakButton text={`${scene?.text ?? ''} ${question}`} className="ml-auto" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {feelings.map((f) => (
              <button key={f.id} type="button" onClick={() => choose(f.id)} aria-pressed={picked === f.id}
                className={`rk-outline flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-3xl border-[3px] p-3 font-display text-xl font-semibold ${picked === f.id ? 'border-primary bg-sky' : 'border-line bg-surface hover:border-primary'}`}>
                <span className="text-5xl" aria-hidden="true">{f.symbol}</span>{f.label}
              </button>
            ))}
          </div>
          {picked && (
            <div className="flex flex-col items-start gap-3">
              <p role="status" className="rounded-2xl bg-good-bg p-4 text-lg font-semibold text-good">{reply(picked)}</p>
              <Button onClick={next}>{i + 1 >= scenes.length ? 'Selesai' : 'Lanjut'} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
            </div>
          )}
        </section>
      )}
    </IceShell>
  );
}
