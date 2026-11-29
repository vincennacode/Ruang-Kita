import type { PuzzleSceneId } from '../data/games';

/** Puzzle pictures, drawn on a 300x300 canvas so they can be cut into equal tiles. */
export function SceneArt({ id }: { id: PuzzleSceneId }) {
  const ink = '#1c2a55';
  if (id === 'laut') {
    return (
      <g>
        <rect width="300" height="300" fill="#CFE6FF" />
        <circle cx="240" cy="60" r="34" fill="#F4E11B" stroke={ink} strokeWidth="4" />
        <path d="M30 70q15-14 30 0M70 50q12-10 24 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M150 60v120" stroke={ink} strokeWidth="6" />
        <path d="M156 66l70 104h-70z" fill="#ffffff" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M144 80l-60 90h60z" fill="#F28C28" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M70 180h160l-24 36H94z" fill="#D7263D" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <rect y="200" width="300" height="100" fill="#1F5BD8" />
        <path d="M0 210q25-16 50 0t50 0 50 0 50 0 50 0 50 0" fill="none" stroke="#ffffff" strokeWidth="6" />
        <path d="M60 262q14-12 28 0M190 250q14-12 28 0" fill="none" stroke="#9fd0ff" strokeWidth="5" strokeLinecap="round" />
        <path d="M120 270q20-14 40 0q-20 14-40 0zM160 270l12-10v20z" fill="#F4E11B" stroke={ink} strokeWidth="3" />
      </g>
    );
  }
  return (
    <g>
      <rect width="300" height="300" fill="#DDEBFF" />
      <circle cx="245" cy="55" r="32" fill="#F4E11B" stroke={ink} strokeWidth="4" />
      <path d="M40 60q14-14 28 0q14-14 28 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <rect y="220" width="300" height="80" fill="#7FCB8F" />
      <path d="M60 140 130 80l70 60" fill="#D7263D" stroke={ink} strokeWidth="5" strokeLinejoin="round" />
      <rect x="72" y="138" width="116" height="90" fill="#FFF3BF" stroke={ink} strokeWidth="5" />
      <rect x="114" y="170" width="32" height="58" rx="4" fill="#0035AD" stroke={ink} strokeWidth="4" />
      <rect x="84" y="152" width="24" height="24" rx="3" fill="#9fd0ff" stroke={ink} strokeWidth="3" />
      <rect x="154" y="152" width="24" height="24" rx="3" fill="#9fd0ff" stroke={ink} strokeWidth="3" />
      <rect x="232" y="150" width="14" height="76" fill="#8D5A3B" stroke={ink} strokeWidth="4" />
      <circle cx="239" cy="132" r="36" fill="#2E9E5B" stroke={ink} strokeWidth="4" />
      <circle cx="30" cy="250" r="9" fill="#F28C28" stroke={ink} strokeWidth="3" />
      <circle cx="270" cy="262" r="9" fill="#7B4FC9" stroke={ink} strokeWidth="3" />
      <path d="M30 259v20M270 271v16" stroke={ink} strokeWidth="3" />
    </g>
  );
}

/** Renders one tile (row, col) of a scene by cropping the SVG viewBox. */
export function SceneTile({ id, piece, grid }: { id: PuzzleSceneId; piece: number; grid: number }) {
  const size = 300 / grid;
  const r = Math.floor(piece / grid);
  const c = piece % grid;
  return (
    <svg viewBox={`${c * size} ${r * size} ${size} ${size}`} className="h-full w-full" aria-hidden="true" preserveAspectRatio="none">
      <SceneArt id={id} />
    </svg>
  );
}
