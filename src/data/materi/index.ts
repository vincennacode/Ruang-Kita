import { KETERAMPILAN } from './keterampilan';
import { KOMUNIKASI } from './komunikasi';
import { LINGKUNGAN } from './lingkungan';
import { LITERASI } from './literasi';
import { NUMERASI } from './numerasi';
import type { Material } from './types';

/** Built-in materials. Custom materials from Ruang Pendamping are merged in MaterialsContext. */
export const BASE_MATERIALS: Material[] = [...LITERASI, ...NUMERASI, ...LINGKUNGAN, ...KOMUNIKASI, ...KETERAMPILAN];

export const materialRoute = (m: Pick<Material, 'id'>) => `materi-${m.id}`;
export const categoryRoute = (id: string) => `materi-kategori-${id}`;
