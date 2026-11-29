import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { load, save } from '../lib/storage';
import type { Difficulty } from '../data/types';
import { activityLabel } from '../lms/activityLabel';

/**
 * Demo progress, kept only in this browser. No names, no personal data.
 * Shape is ready to be sent to a backend in Phase 3.
 */
export interface ActivityRecord {
  done: number; // times completed
  lastAt: number; // timestamp
}

interface ProgressState {
  activities: Record<string, ActivityRecord>;
  hiddenCategories: string[];
  defaultDifficulty: Difficulty;
}

const DEFAULT: ProgressState = { activities: {}, hiddenCategories: [], defaultDifficulty: 'mudah' };
const KEY = 'ruangkita.progress.v1';

interface Ctx extends ProgressState {
  complete: (activityId: string) => void;
  timesDone: (activityId: string) => number;
  setCategoryHidden: (id: string, hidden: boolean) => void;
  setDefaultDifficulty: (d: Difficulty) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => load(KEY, DEFAULT));
  useEffect(() => save(KEY, state), [state]);

  const complete = useCallback((id: string) => {
    // Lets the LMS log the activity for the signed-in student (see LmsContext).
    window.dispatchEvent(new CustomEvent('rk:activity', { detail: { id, label: activityLabel(id) } }));
    setState((s) => ({
      ...s,
      activities: { ...s.activities, [id]: { done: (s.activities[id]?.done ?? 0) + 1, lastAt: Date.now() } },
    }));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      complete,
      timesDone: (id) => state.activities[id]?.done ?? 0,
      setCategoryHidden: (id, hidden) =>
        setState((s) => ({
          ...s,
          hiddenCategories: hidden ? [...new Set([...s.hiddenCategories, id])] : s.hiddenCategories.filter((c) => c !== id),
        })),
      setDefaultDifficulty: (d) => setState((s) => ({ ...s, defaultDifficulty: d })),
      resetProgress: () => setState((s) => ({ ...s, activities: {} })),
    }),
    [state, complete],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
