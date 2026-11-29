import { useCallback, useState } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';
import { GENTLE, PRAISE } from './gameRules';

/**
 * Shared state for choice-based games: tracks the round, wrong picks (shown as gentle hints,
 * never penalised), the solved state, and completion.
 */
export function useGameRound(gameId: string, total: number) {
  const [round, setRound] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [finished, setFinished] = useState(false);
  const { cue, say } = useSettings();
  const { complete } = useProgress();

  const answer = useCallback(
    (choice: string, correct: string, successText?: string) => {
      if (solved) return;
      if (choice === correct) {
        setSolved(true);
        cue('success');
        say(`${PRAISE[round % PRAISE.length]} ${successText ?? ''}`);
      } else {
        setTried((t) => (t.includes(choice) ? t : [...t, choice]));
        cue('retry');
        say(GENTLE);
      }
    },
    [solved, cue, say, round],
  );

  const next = useCallback(() => {
    if (round + 1 >= total) {
      setFinished(true);
      complete(`bermain:${gameId}`);
      cue('success');
    } else {
      setRound((r) => r + 1);
    }
    setTried([]);
    setSolved(false);
  }, [round, total, complete, gameId, cue]);

  const restart = useCallback(() => {
    setRound(0); setTried([]); setSolved(false); setFinished(false);
  }, []);

  return { round, tried, solved, finished, answer, next, restart, praise: PRAISE[round % PRAISE.length] };
}
