import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GameShell, RoundCounter } from './GameShell';
import { ChoiceButton, gridCols } from './ChoiceButton';
import { useGameRound } from './useGameRound';
import { optionCount, roundCount, GENTLE } from './gameRules';
import { Celebration, Feedback } from '../../components/Feedback';
import { Button } from '../../components/ui';
import { GAMES } from '../../data/games';
import { COUNT_OBJECTS, NUMBER_RANGE, NUMBER_WORDS } from '../../data/lessons';
import type { Difficulty } from '../../data/types';
import { pick, shuffle } from '../../lib/random';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

const game = GAMES.find((g) => g.id === 'angka')!;

export default function CountGame() {
  const { defaultDifficulty } = useProgress();
  const [level, setLevel] = useState<Difficulty>(defaultDifficulty);
  const [seed, setSeed] = useState(0);
  return (
    <GameShell game={game} level={level} onLevel={(l) => { setLevel(l); setSeed((s) => s + 1); }} instruction="Hitung bendanya. Lalu pilih angka yang benar.">
      <Board key={`${level}-${seed}`} level={level} onRestart={() => setSeed((s) => s + 1)} />
    </GameShell>
  );
}

function Board({ level, onRestart }: { level: Difficulty; onRestart: () => void }) {
  const { settings } = useSettings();
  const total = roundCount(level);
  const n = optionCount(level, settings.simpleMode);
  const max = Math.min(NUMBER_RANGE[level], 15);
  const rounds = useMemo(() => {
    const all = Array.from({ length: max }, (_, i) => i + 1);
    return pick(all, total).map((answer) => ({
      answer,
      symbol: COUNT_OBJECTS[Math.floor(Math.random() * COUNT_OBJECTS.length)],
      options: shuffle([answer, ...pick(all.filter((x) => x !== answer), n - 1)]),
    }));
  }, [max, total, n]);
  const g = useGameRound('angka', total);

  if (g.finished) return <Celebration title="Hitunganmu hebat!" message="Kamu sudah menghitung semua benda." onAgain={onRestart} />;
  const r = rounds[g.round];

  return (
    <section aria-labelledby="q" className="flex flex-col gap-6">
      <RoundCounter round={g.round} total={total} />
      <div className="rk-card flex flex-col items-center gap-4 rounded-blob bg-sun p-6 sm:p-8">
        <h2 id="q" className="text-2xl font-semibold">Ada berapa?</h2>
        <ul className="flex max-w-xl flex-wrap justify-center gap-2" aria-label={`Sekelompok benda. Hitung jumlahnya.`}>
          {Array.from({ length: r.answer }).map((_, i) => (
            <li key={i} className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-4xl" aria-hidden="true">
              {r.symbol}
            </li>
          ))}
        </ul>
        <p className="sr-only">Pembaca layar: ada {r.answer} benda.</p>
      </div>
      <div className={`grid gap-4 ${gridCols(r.options.length)}`}>
        {r.options.map((o) => (
          <ChoiceButton
            key={o}
            label={`Angka ${o}`}
            state={g.solved ? (o === r.answer ? 'correct' : 'locked') : g.tried.includes(String(o)) ? 'tried' : 'idle'}
            onClick={() => g.answer(String(o), String(r.answer), `Ada ${NUMBER_WORDS[r.answer]}.`)}
          >
            <span className="text-5xl">{o}</span>
          </ChoiceButton>
        ))}
      </div>
      {g.tried.length > 0 && !g.solved && <Feedback kind="hint" title="Tidak apa-apa" message={`${GENTLE} Sentuh layar dan hitung satu per satu.`} />}
      {g.solved && (
        <div className="flex flex-col gap-4">
          <Feedback kind="good" title={g.praise} message={`Ada ${r.answer} (${NUMBER_WORDS[r.answer]}).`} />
          <Button onClick={g.next} className="self-center text-lg">
            {g.round + 1 >= total ? 'Selesai' : 'Lanjut'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
}
