import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GameShell, RoundCounter } from './GameShell';
import { ChoiceButton, gridCols } from './ChoiceButton';
import { useGameRound } from './useGameRound';
import { optionCount, roundCount, GENTLE } from './gameRules';
import { Celebration, Feedback } from '../../components/Feedback';
import { Button, SpeakButton, Symbol } from '../../components/ui';
import { GAMES, MATCH_ITEMS } from '../../data/games';
import type { Difficulty } from '../../data/types';
import { pick, shuffle } from '../../lib/random';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

const game = GAMES.find((g) => g.id === 'cocok')!;

export default function MatchGame() {
  const { defaultDifficulty } = useProgress();
  const [level, setLevel] = useState<Difficulty>(defaultDifficulty);
  const [seed, setSeed] = useState(0);
  return (
    <GameShell game={game} level={level} onLevel={(l) => { setLevel(l); setSeed((s) => s + 1); }} instruction="Lihat gambarnya. Pilih kata yang cocok.">
      <Board key={`${level}-${seed}`} level={level} onRestart={() => setSeed((s) => s + 1)} />
    </GameShell>
  );
}

function Board({ level, onRestart }: { level: Difficulty; onRestart: () => void }) {
  const { settings } = useSettings();
  const total = roundCount(level);
  const n = optionCount(level, settings.simpleMode);
  const rounds = useMemo(() => {
    const targets = pick(MATCH_ITEMS, total);
    return targets.map((t) => ({
      target: t,
      options: shuffle([t, ...pick(MATCH_ITEMS.filter((m) => m.word !== t.word), n - 1)]),
    }));
  }, [total, n]);
  const g = useGameRound('cocok', total);

  if (g.finished) {
    return <Celebration title="Semua gambar cocok!" message="Kamu sudah mencocokkan semua gambar dengan katanya." onAgain={onRestart} />;
  }
  const { target, options } = rounds[g.round];

  return (
    <section aria-labelledby="q" className="flex flex-col gap-6">
      <RoundCounter round={g.round} total={total} />
      <div className="rk-card flex flex-col items-center gap-3 rounded-blob bg-sky p-8">
        <Symbol symbol={target.symbol} className="text-[7rem]" />
        <h2 id="q" className="text-2xl font-semibold">Gambar apa ini?</h2>
      </div>
      <div className={`grid gap-4 ${gridCols(options.length)}`}>
        {options.map((o) => (
          <div key={o.word} className="relative">
            <ChoiceButton
              label={o.word}
              state={g.solved ? (o.word === target.word ? 'correct' : 'locked') : g.tried.includes(o.word) ? 'tried' : 'idle'}
              onClick={() => g.answer(o.word, target.word, `Ini ${target.word}.`)}
            >
              {o.word}
            </ChoiceButton>
            <SpeakButton text={o.word} className="absolute bottom-2 left-2 !h-10 !w-10" />
          </div>
        ))}
      </div>
      {g.tried.length > 0 && !g.solved && <Feedback kind="hint" title="Tidak apa-apa" message={GENTLE} />}
      {g.solved && (
        <div className="flex flex-col gap-4">
          <Feedback kind="good" title={g.praise} message={`Ini ${target.word}.`} />
          <Button onClick={g.next} className="self-center text-lg">
            {g.round + 1 >= total ? 'Selesai' : 'Lanjut'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
}
