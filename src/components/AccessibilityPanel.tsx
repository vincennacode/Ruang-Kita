import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Minus, Plus, RotateCcw, Volume2, X } from 'lucide-react';
import { SPEECH_RATES, TEXT_SCALES, useSettings, type Settings } from '../context/SettingsContext';
import { indonesianVoices, onVoicesChanged, speechSupported, voiceLabel } from '../lib/speech';
import { Button } from './ui';

type BoolKey = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

export function Toggle({ id, k, title, desc }: { id: string; k: BoolKey; title: string; desc: string }) {
  const { settings, update } = useSettings();
  const on = settings[k];
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-bg p-4">
      <div className="min-w-0">
        <label htmlFor={id} className="font-semibold">{title}</label>
        <p id={`${id}-desc`} className="text-sm text-muted">{desc}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby={`${id}-desc`}
        onClick={() => update(k, !on)}
        className={`rk-outline relative inline-flex h-9 w-16 shrink-0 items-center rounded-full border-2 transition-colors ${
          on ? 'border-primary bg-primary' : 'border-line bg-surface'
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-[left] ${
            on ? 'left-[calc(100%-1.9rem)] bg-on-primary text-primary' : 'left-0.5 bg-muted text-surface'
          }`}
        >
          {on ? '✓' : ''}
        </span>
        <span className="sr-only">{on ? 'Aktif' : 'Nonaktif'}</span>
      </button>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

/** Lets the user pick which Indonesian voice reads aloud, and explains how to add one if none exist. */
function VoicePicker() {
  const { settings, update, say } = useSettings();
  const [voices, setVoices] = useState(() => indonesianVoices());
  useEffect(() => { setVoices(indonesianVoices()); return onVoicesChanged(() => setVoices(indonesianVoices())); }, []);
  if (!speechSupported()) return null;
  if (!voices.length) {
    return (
      <div className="rounded-2xl bg-hint-bg p-4 text-sm text-ink">
        <p className="font-semibold text-hint">Perangkat ini belum punya suara Bahasa Indonesia.</p>
        <p className="mt-1">Teks mungkin dibacakan dengan logat asing. Cara menambah suara Indonesia:</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li><span className="font-semibold">Microsoft Edge</span> (paling alami): suara "Gadis" dan "Ardi" sudah tersedia saat online.</li>
          <li><span className="font-semibold">Windows:</span> Pengaturan → Waktu &amp; bahasa → Ucapan → Tambahkan suara → Indonesia.</li>
          <li><span className="font-semibold">Android:</span> Setelan → Aksesibilitas → Output text-to-speech → Mesin Google → Instal data suara → Indonesia.</li>
          <li><span className="font-semibold">iPhone/iPad:</span> Pengaturan → Aksesibilitas → Konten Lisan → Suara → Indonesia.</li>
        </ul>
        <p className="mt-1">Setelah menambah suara, muat ulang halaman ini.</p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-bg p-4">
      <label htmlFor="voice-pick" className="font-semibold">Suara pembaca</label>
      <select id="voice-pick" value={settings.voiceName} onChange={(e) => update('voiceName', e.target.value)}
        className="mt-2 h-12 w-full rounded-xl border-2 border-line bg-surface px-3 font-semibold text-ink" aria-describedby="voice-pick-hint">
        <option value="">Otomatis: {voiceLabel(voices[0])}</option>
        {voices.map((v) => <option key={v.name} value={v.name}>{voiceLabel(v)}</option>)}
      </select>
      <p id="voice-pick-hint" className="mt-1 text-sm text-muted">Suara bertanda "alami" terdengar paling mirip orang berbicara.</p>
      <Button variant="soft" className="mt-2 w-full" onClick={() => say('Halo, selamat belajar di Ruang Kita.')} disabled={!settings.voice}>Dengarkan contoh</Button>
    </div>
  );
}

export function AccessibilityPanel() {
  const { settings, update, reset, panelOpen, setPanelOpen, say } = useSettings();
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!panelOpen) return;
    returnFocus.current = document.activeElement as HTMLElement;
    dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanelOpen(false);
      if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>('button, [href], input, select, [tabindex]:not([tabindex="-1"])');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      returnFocus.current?.focus();
    };
  }, [panelOpen, setPanelOpen]);

  if (!panelOpen) return null;

  const scale = settings.textScale;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={() => setPanelOpen(false)} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-title"
        className="relative flex h-full w-full max-w-md flex-col bg-surface shadow-lift"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)', paddingRight: 'env(safe-area-inset-right, 0px)' }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 id="a11y-title" className="text-2xl font-bold">Pengaturan Aksesibilitas</h2>
            <p className="text-sm text-muted">Perubahan langsung berlaku di semua halaman.</p>
          </div>
          <button
            type="button"
            data-autofocus
            onClick={() => setPanelOpen(false)}
            className="rk-outline inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-line"
          >
            <X className="h-6 w-6" aria-hidden="true" />
            <span className="sr-only">Tutup pengaturan</span>
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-7 overflow-y-auto px-5 py-6">
          <Section title="Tampilan">
            <div className="rounded-2xl bg-bg p-4">
              <p id="text-size-label" className="font-semibold">Ukuran teks</p>
              <div className="mt-3 flex items-center gap-3" role="group" aria-labelledby="text-size-label">
                <button
                  type="button"
                  onClick={() => update('textScale', Math.max(0, scale - 1))}
                  disabled={scale === 0}
                  className="rk-outline inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-line bg-surface disabled:opacity-40"
                >
                  <Minus className="h-6 w-6" aria-hidden="true" /><span className="sr-only">Perkecil teks</span>
                </button>
                <output aria-live="polite" className="flex-1 text-center font-display text-lg font-semibold">
                  {TEXT_SCALES[scale].label}
                </output>
                <button
                  type="button"
                  onClick={() => update('textScale', Math.min(TEXT_SCALES.length - 1, scale + 1))}
                  disabled={scale === TEXT_SCALES.length - 1}
                  className="rk-outline inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-line bg-surface disabled:opacity-40"
                >
                  <Plus className="h-6 w-6" aria-hidden="true" /><span className="sr-only">Perbesar teks</span>
                </button>
              </div>
            </div>
            <Toggle id="t-contrast" k="highContrast" title="Kontras tinggi" desc="Latar hitam, teks putih, tombol kuning." />
            <Toggle id="t-simple" k="simpleMode" title="Mode tampilan sederhana" desc="Sembunyikan hiasan dan kurangi pilihan di permainan." />
            <Toggle id="t-font" k="readableFont" title="Huruf mudah dibaca" desc="Huruf dengan bentuk yang jelas dan jarak lebih lega." />
            <Toggle id="t-underline" k="underlineLinks" title="Garis bawahi tautan" desc="Tautan selalu bergaris bawah." />
          </Section>

          <Section title="Gerak dan fokus">
            <Toggle id="t-motion" k="reduceMotion" title="Kurangi animasi" desc="Hentikan semua gerakan dan transisi." />
            <Toggle id="t-focus" k="strongFocus" title="Fokus keyboard tebal" desc="Bingkai fokus selalu tampil saat menekan Tab." />
            <div className="rounded-2xl bg-bg p-4 text-sm text-muted">
              <p className="font-semibold text-ink">Navigasi keyboard</p>
              <ul className="mt-1 list-disc pl-5">
                <li><kbd className="font-semibold">Tab</kbd> pindah ke tombol berikutnya</li>
                <li><kbd className="font-semibold">Enter</kbd> atau <kbd className="font-semibold">Spasi</kbd> memilih</li>
                <li><kbd className="font-semibold">Esc</kbd> menutup panel ini</li>
              </ul>
            </div>
          </Section>

          <Section title="Suara">
            <Toggle id="t-voice" k="voice" title="Bacakan teks" desc="Tampilkan tombol suara untuk membacakan kata dan kalimat." />
            <Toggle id="t-sfx" k="soundEffects" title="Efek suara" desc="Bunyi lembut saat menjawab atau menyelesaikan kegiatan." />
            {!speechSupported() && (
              <p className="rounded-2xl bg-hint-bg p-3 text-sm text-hint">Peramban ini belum mendukung pembacaan teks.</p>
            )}
            <VoicePicker />
            <fieldset className="rounded-2xl bg-bg p-4">
              <legend className="sr-only">Kecepatan suara</legend>
              <p className="font-semibold" aria-hidden="true">Kecepatan suara</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {SPEECH_RATES.map((r, i) => (
                  <label key={r.label} className={`rk-outline cursor-pointer rounded-full border-2 px-3 py-2 text-center font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${settings.speechRate === i ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface'}`}>
                    <input type="radio" name="rate" className="sr-only" checked={settings.speechRate === i} onChange={() => update('speechRate', i)} />
                    {r.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="rounded-2xl bg-bg p-4">
              <label htmlFor="volume" className="font-semibold">Volume</label>
              <input
                id="volume"
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={settings.volume}
                onChange={(e) => update('volume', Number(e.target.value))}
                aria-valuetext={`${Math.round(settings.volume * 100)} persen`}
                className="mt-3 h-3 w-full accent-[var(--primary)]"
              />
              <Button variant="soft" className="mt-3 w-full" onClick={() => say('Halo, ini suara Ruang Kita.')} disabled={!settings.voice}>
                <Volume2 className="h-5 w-5" aria-hidden="true" /> Coba suara
              </Button>
            </div>
          </Section>

          <section className="rounded-2xl bg-sky p-4 text-sm">
            <h3 className="font-semibold">Pembaca layar</h3>
            <p className="text-muted">
              Ruang Kita memakai struktur judul, label tombol, dan pengumuman status yang bisa dibaca NVDA, VoiceOver, dan TalkBack.
            </p>
          </section>
        </div>

        <div className="flex gap-3 border-t border-line px-5 py-4">
          <Button variant="soft" className="flex-1" onClick={reset}>
            <RotateCcw className="h-5 w-5" aria-hidden="true" /> Atur ulang
          </Button>
          <Button className="flex-1" onClick={() => setPanelOpen(false)}>Selesai</Button>
        </div>
      </div>
    </div>
  );
}
