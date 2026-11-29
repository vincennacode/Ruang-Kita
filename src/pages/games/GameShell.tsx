import type { ReactNode } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { DifficultyPicker } from '../../components/DifficultyPicker';
import { SpeakButton, Symbol } from '../../components/ui';
import type { GameInfo } from '../../data/games';
import type { Difficulty } from '../../data/types';

export function GameShell({ game, level, onLevel, instruction, children }: {
  game: GameInfo; level: Difficulty; onLevel: (d: Difficulty) => void; instruction: string; children: ReactNode;
}) {
  return (
    <>
      <PageHeader
        title={game.title}
        intro={game.description}
        tint={game.tint}
        back={{ to: 'bermain', label: 'Kembali ke Ruang Bermain' }}
        symbol={<Symbol symbol={game.symbol} className="text-4xl" />}
      >
        <DifficultyPicker value={level} onChange={onLevel} name={`level-${game.id}`} />
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 py-10">
          <div className="flex items-center gap-3 rounded-3xl bg-surface p-4 shadow-soft">
            <SpeakButton text={instruction} label="Dengarkan petunjuk" />
            <p className="text-lg"><span className="font-semibold">Petunjuk: </span>{instruction}</p>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

/** "Soal 2 dari 4" with simple progress pips. */
export function RoundCounter({ round, total }: { round: number; total: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="font-semibold text-muted">Soal {round + 1} dari {total}</p>
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className={`h-3 w-8 rounded-full ${i < round ? 'bg-primary' : i === round ? 'bg-accent ring-2 ring-primary' : 'border-2 border-line'}`} />
        ))}
      </div>
    </div>
  );
}
