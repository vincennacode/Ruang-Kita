import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Eraser, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui';

const COLORS = [
  { name: 'Biru', hex: '#0035AD' }, { name: 'Merah', hex: '#D7263D' }, { name: 'Kuning', hex: '#F4C20D' },
  { name: 'Hijau', hex: '#2E9E5B' }, { name: 'Ungu', hex: '#7B4FC9' }, { name: 'Hitam', hex: '#1c2a55' },
];
const STAMPS = ['⭐', '🌸', '🐱', '☀️', '🌈', '❤️'];

/**
 * Free drawing with finger, pen or mouse, plus a click-only stamp mode for children who
 * cannot draw freehand. The canvas is decorative output; controls carry the meaning.
 */
export function DrawingPad() {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(8);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const c = ref.current!;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.clientWidth * ratio; c.height = c.clientHeight * ratio;
    const ctx = c.getContext('2d')!; ctx.scale(ratio, ratio);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
  }, []);

  const pos = (e: PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e: PointerEvent) => { drawing.current = true; ref.current!.setPointerCapture(e.pointerId); const ctx = ref.current!.getContext('2d')!; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const move = (e: PointerEvent) => {
    if (!drawing.current) return;
    const ctx = ref.current!.getContext('2d')!; const p = pos(e);
    ctx.strokeStyle = color.hex; ctx.lineWidth = size; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineTo(p.x, p.y); ctx.stroke();
  };
  const stamp = (s: string) => {
    const c = ref.current!; const ctx = c.getContext('2d')!;
    const w = c.clientWidth, h = c.clientHeight;
    ctx.font = '48px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(s, 40 + Math.random() * (w - 80), 40 + Math.random() * (h - 80));
    setMsg(`Stiker ${s} ditempel.`);
  };
  const clear = () => { const c = ref.current!; const ctx = c.getContext('2d')!; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); setMsg('Kertas sudah bersih.'); };

  return (
    <div className="flex flex-col gap-4">
      <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drawing.current = false)} onPointerLeave={() => (drawing.current = false)}
        className="h-[320px] w-full touch-none rounded-3xl border-[3px] border-line bg-white sm:h-[420px]" role="img" aria-label="Kertas gambar. Gambar dengan jari atau mouse, atau pakai tombol stiker." />
      <fieldset>
        <legend className="mb-2 font-semibold">Warna</legend>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button key={c.name} type="button" onClick={() => setColor(c)} aria-pressed={color.name === c.name}
              className={`rk-outline flex items-center gap-2 rounded-full border-2 px-3 py-2 font-semibold ${color.name === c.name ? 'border-primary bg-sky' : 'border-line bg-surface'}`}>
              <span className="h-6 w-6 rounded-full border-2 border-ink" style={{ background: c.hex }} aria-hidden="true" />{c.name}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="brush" className="font-semibold">Ukuran kuas</label>
        <input id="brush" type="range" min={3} max={30} value={size} onChange={(e) => setSize(Number(e.target.value))} className="accent-[var(--primary)]" />
      </div>
      <fieldset>
        <legend className="mb-2 flex items-center gap-2 font-semibold"><Sparkles className="h-5 w-5 text-primary" aria-hidden="true" /> Tempel stiker (cukup sentuh)</legend>
        <div className="flex flex-wrap gap-2">
          {STAMPS.map((s) => <button key={s} type="button" onClick={() => stamp(s)} className="rk-outline h-14 w-14 rounded-2xl border-2 border-line bg-surface text-3xl" aria-label={`Tempel stiker ${s}`}>{s}</button>)}
        </div>
      </fieldset>
      <Button variant="soft" className="self-start" onClick={clear}><Eraser className="h-5 w-5" aria-hidden="true" /> Bersihkan kertas</Button>
      <p className="sr-only" aria-live="polite">{msg}</p>
    </div>
  );
}
