import { BASE_MATERIALS } from '../data/materi';
import type { LmsDb } from './types';

/** Resolves an assignment's supporting material to a route and title. "rm:<id>" = built-in Ruang Materi. */
export function materialLink(db: LmsDb, materialId?: string): { route: string; title: string } | null {
  if (!materialId) return null;
  if (materialId.startsWith('rm:')) {
    const m = BASE_MATERIALS.find((x) => x.id === materialId.slice(3));
    return m ? { route: `materi-${m.id}`, title: m.title } : null;
  }
  const m = db.materials.find((x) => x.id === materialId);
  return m ? { route: `materi-kelas-${m.id}`, title: m.title } : null;
}
