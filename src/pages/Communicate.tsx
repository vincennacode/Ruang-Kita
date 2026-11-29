import { useEffect, useRef, useState } from 'react';
import { Delete, Info, Maximize2, Trash2, Volume2, X } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Button, Symbol, tintBg } from '../components/ui';
import { AAC_GROUPS, buildMessage, type AacCard } from '../data/aacCards';
import { useSettings } from '../context/SettingsContext';
import { useProgress } from '../context/ProgressContext';

const MAX_CARDS = 4;
type Mode = 'susun' | 'langsung';

export default function Communicate() {
  const { say, cue } = useSettings();
  const { complete } = useProgress();
  const [mode, setMode] = useState<Mode>('susun');
  const [selected, setSelected] = useState<AacCard[]>([]);
  const [showBig, setShowBig] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const message = buildMessage(selected);

  const onCard = (card: AacCard) => {
    cue('tap');
    if (mode === 'langsung') {
      say(card.speech);
      setSelected([card]);
      return;
    }
    if (selected.some((c) => c.id === card.id)) {
      setSelected((s) => s.filter((c) => c.id !== card.id));
      setNotice(`${card.label} dihapus dari pesan.`);
      return;
    }
    if (selected.length >= MAX_CARDS) {
      setNotice(`Pesan sudah berisi ${MAX_CARDS} kartu. Hapus satu kartu dulu untuk menambah.`);
      return;
    }
    say(card.speech);
    setSelected((s) => [...s, card]);
    setNotice(`${card.label} ditambahkan ke pesan.`);
  };

  const speakMessage = () => {
    if (!message) return;
    say(message);
    complete('komunikasi:pesan');
  };

  return (
    <>
      <PageHeader
        title="Ruang Komunikasi"
        intro="Pilih kartu untuk menyampaikan kebutuhan, perasaan, atau keinginan."
        tint="mint"
        symbol={<Symbol symbol="💬" className="text-4xl" />}
      >
        <p className="flex max-w-3xl items-start gap-2 rounded-2xl bg-surface p-3 text-sm">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Kartu ini adalah alat bantu. Kartu tidak menggantikan cara anak berkomunikasi, baik bicara, bahasa isyarat
            (BISINDO/SIBI), gestur, maupun alat AAC lain. Hargai setiap cara anak menyampaikan pesan.
          </span>
        </p>
      </PageHeader>

      <div className="rk-gutter">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 py-8">
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mb-2 w-full text-sm font-semibold text-muted">Cara memakai kartu</legend>
            {([
              ['susun', 'Susun pesan', 'Pilih beberapa kartu menjadi satu kalimat'],
              ['langsung', 'Satu kartu langsung', 'Kartu langsung dibacakan saat disentuh'],
            ] as const).map(([id, label, hint]) => (
              <label key={id} className={`cursor-pointer rounded-full border-2 px-5 py-2.5 font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${mode === id ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface'}`} title={hint}>
                <input type="radio" name="aac-mode" className="sr-only" checked={mode === id} onChange={() => { setMode(id); setSelected([]); }} />
                {mode === id && <span aria-hidden="true">✓ </span>}{label}
              </label>
            ))}
          </fieldset>

          {/* Message strip */}
          <section aria-labelledby="pesan-title" className="z-30 rounded-blob lg:sticky lg:top-[calc(env(safe-area-inset-top,0px)+80px)] border-2 border-primary bg-surface p-4 shadow-lift sm:p-5">
            <h2 id="pesan-title" className="sr-only">Pesan saya</h2>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="flex min-h-[88px] min-w-0 flex-1 flex-wrap items-center gap-2">
                {selected.length === 0 ? (
                  <p className="text-lg text-muted">Pesan masih kosong. Sentuh kartu di bawah.</p>
                ) : (
                  <>
                    <ul className="flex flex-wrap gap-2" aria-label="Kartu yang dipilih">
                      {selected.map((c) => (
                        <li key={c.id} className="flex items-center gap-2 rounded-2xl bg-sky px-3 py-2">
                          <Symbol symbol={c.symbol} className="text-3xl" />
                          <span className="font-semibold">{c.label}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="w-full font-display text-2xl font-semibold" aria-live="polite">{message}</p>
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={speakMessage} disabled={!message} className="text-lg">
                  <Volume2 className="h-5 w-5" aria-hidden="true" /> Bacakan
                </Button>
                <Button variant="accent" onClick={() => setShowBig(message)} disabled={!message}>
                  <Maximize2 className="h-5 w-5" aria-hidden="true" /> Tampilkan besar
                </Button>
                {mode === 'susun' && (
                  <Button variant="soft" onClick={() => setSelected((s) => s.slice(0, -1))} disabled={!selected.length}>
                    <Delete className="h-5 w-5" aria-hidden="true" /> Hapus terakhir
                  </Button>
                )}
                <Button variant="soft" onClick={() => setSelected([])} disabled={!selected.length}>
                  <Trash2 className="h-5 w-5" aria-hidden="true" /> Hapus semua
                </Button>
              </div>
            </div>
            <p className="sr-only" aria-live="polite">{notice}</p>
          </section>

          {AAC_GROUPS.map((group) => (
            <section key={group.id} aria-labelledby={`g-${group.id}`}>
              <h2 id={`g-${group.id}`} className="mb-4 text-2xl font-bold">{group.title}</h2>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {group.cards.map((card) => {
                  const isOn = selected.some((c) => c.id === card.id);
                  return (
                    <li key={card.id}>
                      <button
                        type="button"
                        onClick={() => onCard(card)}
                        aria-pressed={mode === 'susun' ? isOn : undefined}
                        className={`rk-tile relative flex h-full min-h-[160px] w-full flex-col items-center justify-center gap-3 rounded-3xl border-[3px] p-4 text-center transition-transform hover:-translate-y-0.5 ${
                          isOn ? 'border-primary bg-surface ring-4 ring-[var(--accent)]' : `border-transparent ${tintBg[group.tint]}`
                        }`}
                      >
                        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-surface">
                          <Symbol symbol={card.symbol} className="text-5xl" />
                        </span>
                        <span className="text-lg font-semibold leading-snug text-ink">{card.label}</span>
                        {isOn && (
                          <span className="absolute right-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-on-primary">
                            Dipilih
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {showBig && <BigMessage text={showBig} onClose={() => setShowBig(null)} />}
    </>
  );
}

/** Full-screen message to show a teacher or parent. Stays until closed. */
function BigMessage({ text, onClose }: { text: string; onClose: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); if (e.key === 'Escape') onClose(); } };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus(); };
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label="Pesan saya" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-accent p-8 text-center text-on-accent">
      <p className="font-display text-4xl font-bold leading-tight sm:text-6xl">{text}</p>
      <button ref={ref} type="button" onClick={onClose} className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[#0f1b3d] px-8 text-lg font-semibold text-white">
        <X className="h-6 w-6" aria-hidden="true" /> Tutup
      </button>
    </div>
  );
}
