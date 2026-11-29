import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { load, save } from '../lib/storage';
import type { Difficulty } from '../data/types';
import { ICE_GAMES, type IceGameId } from '../data/icebreaking';

/** Ice Breaking settings. Audio, motion and simple mode reuse the global accessibility settings. */
export interface IceSettings { level: Difficulty; minutes: number; enabled: IceGameId[] }
const DEFAULTS: IceSettings = { level: 'mudah', minutes: 0, enabled: ICE_GAMES.map((g) => g.id) };
const KEY = 'ruangkita.ice.v1';

interface Ctx extends IceSettings {
  set: <K extends keyof IceSettings>(k: K, v: IceSettings[K]) => void;
  /** Session start, set when a game is opened with a duration chosen. */
  startedAt: number | null;
  startSession: () => void;
  endSession: () => void;
}
const C = createContext<Ctx | null>(null);

export function IceSettingsProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<IceSettings>(() => load(KEY, DEFAULTS));
  const [startedAt, setStartedAt] = useState<number | null>(null);
  useEffect(() => save(KEY, s), [s]);
  const value = useMemo<Ctx>(() => ({
    ...s,
    set: (k, v) => setS((p) => ({ ...p, [k]: v })),
    startedAt,
    startSession: () => setStartedAt((t) => t ?? Date.now()),
    endSession: () => setStartedAt(null),
  }), [s, startedAt]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useIceSettings() {
  const c = useContext(C);
  if (!c) throw new Error('useIceSettings must be used inside IceSettingsProvider');
  return c;
}
