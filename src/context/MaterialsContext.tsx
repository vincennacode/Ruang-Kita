import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BASE_MATERIALS } from '../data/materi';
import { MATERI_CATEGORIES } from '../data/materi/categories';
import type { Material } from '../data/materi/types';
import type { Difficulty } from '../data/types';
import { load, save } from '../lib/storage';

/**
 * Material repository. Built-in content comes from data files; teachers can add materials and edit
 * title, description, level and visibility. Edits live in localStorage for the prototype; swap
 * load/save for API calls to connect a CMS.
 */
export interface MaterialEdit { title?: string; description?: string; level?: Difficulty; hidden?: boolean }

interface State { custom: Material[]; edits: Record<string, MaterialEdit> }
const KEY = 'ruangkita.materials.v1';
const EMPTY: State = { custom: [], edits: {} };

interface Ctx {
  /** Visible materials, edits applied, sorted. */
  materials: Material[];
  /** Everything, including hidden, for the manager. */
  all: (Material & { hidden: boolean })[];
  get: (id: string) => Material | undefined;
  add: (m: Material) => void;
  edit: (id: string, e: MaterialEdit) => void;
  remove: (id: string) => void;
  resetAll: () => void;
}

const catIndex = (id: string) => MATERI_CATEGORIES.findIndex((c) => c.id === id);

const C = createContext<Ctx | null>(null);

export function MaterialsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => load(KEY, EMPTY));
  useEffect(() => save(KEY, state), [state]);

  const value = useMemo<Ctx>(() => {
    const all = [...BASE_MATERIALS, ...state.custom]
      .map((m) => {
        const e = state.edits[m.id] ?? {};
        return { ...m, title: e.title || m.title, description: e.description || m.description, level: e.level ?? m.level, hidden: !!e.hidden };
      })
      .sort((a, b) => catIndex(a.category) - catIndex(b.category) || a.order - b.order);
    const materials = all.filter((m) => !m.hidden);
    return {
      all,
      materials,
      get: (id) => all.find((m) => m.id === id),
      add: (m) => setState((s) => ({ ...s, custom: [...s.custom, m] })),
      edit: (id, e) => setState((s) => ({ ...s, edits: { ...s.edits, [id]: { ...s.edits[id], ...e } } })),
      remove: (id) => setState((s) => ({ custom: s.custom.filter((m) => m.id !== id), edits: Object.fromEntries(Object.entries(s.edits).filter(([k]) => k !== id)) })),
      resetAll: () => setState(EMPTY),
    };
  }, [state]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useMaterials() {
  const c = useContext(C);
  if (!c) throw new Error('useMaterials must be used inside MaterialsProvider');
  return c;
}
