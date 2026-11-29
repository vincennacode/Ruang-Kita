import { useEffect, useState, type ReactNode } from 'react';
import { Hourglass, Play, RotateCcw, SkipForward, Square } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Symbol } from '../../components/ui';
import { ICE_GAMES, type IceGameId } from '../../data/icebreaking';
import { useIceSettings } from '../../context/IceSettingsContext';
import { navigate, href } from '../../router';

/** Soft session clock: only informs, never stops a game. */
function SessionClock() {
  const { minutes, startedAt } = useIceSettings();
  const [now, setNow] = useState(Date.now());
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(t); }, []);
  if (!minutes || !startedAt) return null;
  const left = Math.max(0, Math.ceil((startedAt + minutes * 60000 - now) / 60000));
  if (left > 0) {
    return <p className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold"><Hourglass className="h-4 w-4 text-primary" aria-hidden="true" /> Sekitar {left} menit lagi untuk ice breaking (tidak wajib selesai)</p>;
  }
  if (dismissed) return null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface p-4 shadow-soft">
      <p className="flex-1 font-semibold">Waktu ice breaking sudah habis. Kamu boleh lanjut bermain atau mulai belajar.</p>
      <Button variant="soft" onClick={() => setDismissed(true)}>Lanjut bermain</Button>
      <a href={href('belajar')} className="inline-flex min-h-[48px] items-center rounded-full bg-primary px-5 font-semibold text-on-primary no-underline">Mulai belajar</a>
    </div>
  );
}

export function IceShell({ id, instruction, onSkip, onRestart, skipLabel = 'Lewati', children }: {
  id: IceGameId; instruction: string; onSkip?: () => void; onRestart: () => void; skipLabel?: string; children: ReactNode;
}) {
  const game = ICE_GAMES.find((g) => g.id === id)!;
  const { startSession } = useIceSettings();
  useEffect(() => startSession(), [startSession]);
  return (
    <>
      <PageHeader title={game.title} intro={instruction} tint={game.tint} back={{ to: 'ice-breaking', label: 'Kembali ke Ice Breaking' }} symbol={<Symbol symbol={game.symbol} className="text-4xl" />}>
        <SessionClock />
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 py-8">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Kontrol permainan">
            {onSkip && <Button variant="soft" onClick={onSkip}><SkipForward className="h-5 w-5" aria-hidden="true" /> {skipLabel}</Button>}
            <Button variant="soft" onClick={onRestart}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Main lagi</Button>
            <Button variant="soft" onClick={() => navigate('ice-breaking')}><Square className="h-5 w-5" aria-hidden="true" /> Berhenti</Button>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

/** Gentle end screen for ice-breaking games. */
export function IceDone({ title, message, onAgain }: { title: string; message: string; onAgain: () => void }) {
  return (
    <div role="status" className="rk-pop flex flex-col items-center gap-4 rounded-blob bg-good-bg p-8 text-center">
      <span className="text-6xl" aria-hidden="true">🌟</span>
      <h2 className="text-3xl font-bold text-good">{title}</h2>
      <p className="max-w-md text-lg">{message}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="soft" onClick={onAgain}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Main lagi</Button>
        <Button onClick={() => navigate('ice-breaking')}><Play className="h-5 w-5" aria-hidden="true" /> Pilih permainan lain</Button>
      </div>
    </div>
  );
}
