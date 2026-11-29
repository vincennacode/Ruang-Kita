import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Symbol, tintBg } from '../components/ui';
import { CATEGORIES } from '../data/categories';
import { useProgress } from '../context/ProgressContext';
import { href } from '../router';
import { useSettings } from '../context/SettingsContext';
import type { Tint } from '../data/types';

/** The child's dashboard: big doors into each space. Simple mode shows only the four main ones. */
const SPACES: { to: string; title: string; text: string; symbol: string; tint: Tint; main: boolean }[] = [
  { to: 'materi', title: 'Ruang Materi', text: 'Semua materi belajar', symbol: '🗂️', tint: 'sky', main: true },
  { to: 'bermain', title: 'Ruang Bermain', text: 'Permainan tenang', symbol: '🧩', tint: 'sun', main: true },
  { to: 'komunikasi', title: 'Ruang Komunikasi', text: 'Kartu untuk bercerita', symbol: '💬', tint: 'mint', main: true },
  { to: 'kalibataku', title: 'Kalibataku', text: 'Kali, bagi, tambah, kurang', symbol: '🧮', tint: 'peach', main: true },
  { to: 'ice-breaking', title: 'Ice Breaking', text: 'Pemanasan sebelum belajar', symbol: '🎈', tint: 'lilac', main: false },
];

export default function Learn() {
  const { hiddenCategories, timesDone } = useProgress();
  const visible = CATEGORIES.filter((c) => !hiddenCategories.includes(c.id));
  const { settings } = useSettings();
  const spaces = settings.simpleMode ? SPACES.filter((s) => s.main) : SPACES;

  return (
    <>
      <PageHeader
        title="Ruang Belajar"
        intro="Mau apa hari ini? Pilih satu pintu. Kamu boleh berhenti dan mengulang kapan saja."
        tint="sky"
        symbol={<Symbol symbol="📚" className="text-4xl" />}
      />
      <div className="rk-gutter">
        <div className="mx-auto max-w-6xl py-10">
          <h2 className="mb-4 text-2xl font-bold">Pilih ruang</h2>
          <ul className={`mb-12 grid grid-cols-2 gap-3 sm:gap-4 ${spaces.length > 4 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
            {spaces.map((s) => (
              <li key={s.to}>
                <a href={href(s.to)} className={`rk-tile flex h-full flex-col items-center gap-2 rounded-blob ${tintBg[s.tint]} p-4 text-center no-underline sm:p-6 transition-transform hover:-translate-y-1`}>
                  <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-surface shadow-soft sm:h-20 sm:w-20"><Symbol symbol={s.symbol} className="text-4xl sm:text-5xl" /></span>
                  <span className="font-display text-xl font-semibold text-ink">{s.title}</span>
                  <span className="text-sm text-muted">{s.text}</span>
                </a>
              </li>
            ))}
          </ul>
          <h2 className="mb-4 text-2xl font-bold">Belajar cepat</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((c) => {
              const done = timesDone(`belajar:${c.id}`);
              return (
                <li key={c.id}>
                  <a
                    href={href(c.route)}
                    className="rk-tile group flex h-full flex-col overflow-hidden rounded-blob bg-surface no-underline shadow-soft transition-transform hover:-translate-y-1"
                  >
                    <span className={`${tintBg[c.tint]} flex h-36 items-center justify-center`}>
                      <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-surface font-display text-4xl font-bold text-primary shadow-soft">
                        {/^[A-Za-z0-9]+$/.test(c.symbol) ? <span aria-hidden="true">{c.symbol}</span> : <Symbol symbol={c.symbol} className="text-5xl" />}
                      </span>
                    </span>
                    <span className="flex flex-1 flex-col gap-2 p-6">
                      <span className="font-display text-2xl font-semibold text-ink">{c.title}</span>
                      <span className="text-muted">{c.description}</span>
                      <span className="mt-auto flex items-center justify-between pt-3">
                        {done > 0 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-good-bg px-3 py-1 text-sm font-semibold text-good">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Selesai {done}×
                          </span>
                        ) : (
                          <span className="text-sm font-semibold text-muted">{c.short}</span>
                        )}
                        <span className="inline-flex items-center gap-1 font-semibold text-primary">
                          Buka <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          {visible.length < CATEGORIES.length && (
            <p className="mt-6 text-muted">Beberapa materi disembunyikan oleh pendamping. Atur di Ruang Pendamping.</p>
          )}
        </div>
      </div>
    </>
  );
}
