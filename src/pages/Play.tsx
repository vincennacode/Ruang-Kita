import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Symbol, tintBg } from '../components/ui';
import { GAMES } from '../data/games';
import { useProgress } from '../context/ProgressContext';
import { href } from '../router';

export default function Play() {
  const { timesDone } = useProgress();
  return (
    <>
      <PageHeader
        title="Ruang Bermain"
        intro="Permainan tenang tanpa skor dan tanpa waktu. Salah itu tidak apa-apa, coba lagi kapan saja."
        tint="sun"
        symbol={<Symbol symbol="🧩" className="text-4xl" />}
      />
      <div className="rk-gutter">
        <div className="mx-auto max-w-6xl py-10">
          <h2 className="sr-only">Pilihan permainan</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {GAMES.map((g) => {
              const done = timesDone(`bermain:${g.id}`);
              return (
                <li key={g.id}>
                  <a href={href(g.route)} className={`rk-tile group flex h-full flex-col gap-4 rounded-blob ${tintBg[g.tint]} p-6 no-underline transition-transform hover:-translate-y-1`}>
                    <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-surface shadow-soft">
                      <Symbol symbol={g.symbol} className="text-5xl" />
                    </span>
                    <span className="font-display text-2xl font-semibold text-ink">{g.title}</span>
                    <span className="text-muted">{g.description}</span>
                    <span className="mt-auto flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-ink">{g.skill}</span>
                      {done > 0 && (
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-good">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Dimainkan {done}×
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 font-semibold text-primary">
                        Main <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
            <li className="flex flex-col gap-3 rounded-blob border-2 border-dashed border-line p-6">
              <ShieldCheck className="h-8 w-8 text-primary" aria-hidden="true" />
              <p className="font-display text-xl font-semibold">Aturan main di Ruang Kita</p>
              <ul className="list-disc pl-5 text-muted">
                <li>Tidak ada batas waktu</li>
                <li>Tidak ada skor atau peringkat</li>
                <li>Jawaban keliru hanya diberi petunjuk</li>
                <li>Semua bisa dimainkan dengan sentuh atau keyboard</li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
