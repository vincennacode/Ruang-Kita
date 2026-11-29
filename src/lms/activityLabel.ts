import { BASE_MATERIALS } from '../data/materi';
import { GAMES } from '../data/games';
import { ICE_GAMES } from '../data/icebreaking';
import { CATEGORIES } from '../data/categories';
import { OP_INFO, type Op } from '../lib/math';

/** Human-readable label for a progress id such as "materi:suku-kata" or "ice:emosi". */
export function activityLabel(id: string): string {
  const [area, key, mode] = id.split(':');
  if (area === 'materi') return BASE_MATERIALS.find((m) => m.id === key)?.title ?? 'Materi';
  if (area === 'bermain') return GAMES.find((g) => g.id === key)?.title ?? 'Permainan';
  if (area === 'ice') return ICE_GAMES.find((g) => g.id === key)?.title ?? 'Ice breaking';
  if (area === 'belajar') return CATEGORIES.find((c) => c.id === key)?.title ?? 'Belajar';
  if (area === 'kalibataku') return `Kalibataku ${OP_INFO[key as Op]?.name ?? ''} (${mode ?? ''})`.trim();
  if (area === 'komunikasi') return 'Menyusun pesan di Ruang Komunikasi';
  return id;
}
