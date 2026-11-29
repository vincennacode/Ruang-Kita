import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GameShell, RoundCounter } from './GameShell';
import { ChoiceButton, gridCols } from './ChoiceButton';
import { useGameRound } from './useGameRound';
import { optionCount, roundCount, GENTLE } from './gameRules';
import { Celebration, Feedback } from '../../components/Feedback';
import { Button } from '../../components/ui';
import { COLOR_ITEMS, GAMES } from '../../data/games';
import type { Difficulty } from '../../data/types';
import { pick, shuffle } from '../../lib/random';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

const game = GAMES.find((g) => g.id === 'warna')!;

const THING_NAMES: Record<string, string> = {
  '🍎': 'apel', '🍓': 'stroberi', '🌹': 'mawar', '🍌': 'pisang', '🌻': 'bunga matahari', '🐥': 'anak ayam',
  '🫐': 'buah beri', '🐳': 'paus', '💙': 'hati biru', '🥦': 'brokoli', '🐸': 'katak', '🍀': 'daun semanggi',
  '🍊': 'jeruk', '🥕': 'wortel', '🎃': 'labu', '🍇': 'anggur', '🍆': 'terong', '💜': 'hati ungu',
};

export default function ColorGame() {
  const { defaultDifficulty } = useProgress();
  const [level, setLevel] = useState<Difficulty>(defaultDifficulty);
  const [seed, setSeed] = useState(0);
  const [showNames, setShowNames] = useState(false);
  return (
    <GameShell game={game} level={level} onLevel={(l) => { setLevel(l); setSeed((s) => s + 1); }} instruction="Dengarkan atau baca warnanya. Pilih benda dengan warna itu.">
      <label className="flex w-fit cursor-pointer items-center gap-3 rounded-full bg-surface px-4 py-2 font-semibold shadow-soft">
        <input type="checkbox" checked={showNames} onChange={(e) => setShowNames(e.target.checked)} className="h-5 w-5 accent-[var(--primary)]" />
        Tampilkan nama warna di setiap benda (membantu jika sulit membedakan warna)
      </label>
      <Board key={`${level}-${seed}`} level={level} showNames={showNames} onRestart={() => setSeed((s) => s + 1)} />
    </GameShell>
  );
}

function Board({ level, onRestart, showNames }: { level: Difficulty; onRestart: () => void; showNames: boolean }) {
  const { settings } = useSettings();
  const total = roundCount(level);
  const n = optionCount(level, settings.simpleMode);
  const palette = level === 'mudah' ? COLOR_ITEMS.slice(0, 4) : COLOR_ITEMS;
  const rounds = useMemo(
    () =>
      pick(palette, total).map((color) => {
        const others = pick(palette.filter((c) => c.id !== color.id), n - 1);
        return {
          color,
          options: shuffle([color, ...others].map((c) => ({ colorId: c.id, colorName: c.name, thing: pick(c.things, 1)[0] }))),
        };
      }),
    [total, n, level],
  );
  const g = useGameRound('warna', total);

  if (g.finished) return <Celebration title="Kamu kenal banyak warna!" message="Semua warna sudah kamu temukan." onAgain={onRestart} />;
  const r = rounds[g.round];

  return (
    <section aria-labelledby="q" className="flex flex-col gap-6">
      <RoundCounter round={g.round} total={total} />
      <div className="rk-card flex items-center justify-center gap-4 rounded-blob bg-peach p-6">
        <span className="h-16 w-16 shrink-0 rounded-full border-4 border-ink" style={{ background: r.color.hex }} aria-hidden="true" />
        <h2 id="q" className="text-2xl font-semibold sm:text-3xl">Cari yang berwarna <span className="underline decoration-4 underline-offset-4">{r.color.name.toLowerCase()}</span></h2>
      </div>
      <div className={`grid gap-4 ${gridCols(r.options.length)}`}>
        {r.options.map((o) => (
          <ChoiceButton
            key={o.colorId}
            label={showNames ? `${THING_NAMES[o.thing]}, ${o.colorName}` : THING_NAMES[o.thing] ?? 'benda'}
            state={g.solved ? (o.colorId === r.color.id ? 'correct' : 'locked') : g.tried.includes(o.colorId) ? 'tried' : 'idle'}
            onClick={() => g.answer(o.colorId, r.color.id, `${THING_NAMES[o.thing]} berwarna ${r.color.name.toLowerCase()}.`)}
          >
            <span className="text-6xl" aria-hidden="true">{o.thing}</span>
            <span className="text-base font-body font-medium text-muted">{THING_NAMES[o.thing]}</span>
            {showNames && <span className="rounded-full bg-bg px-3 py-0.5 text-sm font-body">{o.colorName}</span>}
          </ChoiceButton>
        ))}
      </div>
      {g.tried.length > 0 && !g.solved && <Feedback kind="hint" title="Tidak apa-apa" message={GENTLE} />}
      {g.solved && (
        <div className="flex flex-col gap-4">
          <Feedback kind="good" title={g.praise} message={`Itu berwarna ${r.color.name.toLowerCase()}.`} />
          <Button onClick={g.next} className="self-center text-lg">
            {g.round + 1 >= total ? 'Selesai' : 'Lanjut'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
}
