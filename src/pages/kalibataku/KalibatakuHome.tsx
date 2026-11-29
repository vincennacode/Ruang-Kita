import { ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { tintBg } from '../../components/ui';
import { OP_INFO, type Op } from '../../lib/math';
import { href } from '../../router';
import { CalculatorMode } from './modes';

export const OP_ORDER: Op[] = ['kali', 'bagi', 'tambah', 'kurang'];
export const OP_HINT: Record<Op, string> = {
  kali: 'Menjumlahkan angka yang sama berulang kali.',
  bagi: 'Membagi benda sama rata ke beberapa kelompok.',
  tambah: 'Menggabungkan dua jumlah menjadi satu.',
  kurang: 'Mengambil sebagian sehingga jumlahnya berkurang.',
};

export function OpBadge({ op, size = 'md' }: { op: Op; size?: 'md' | 'lg' }) {
  return (
    <span className={`flex ${size === 'lg' ? 'h-20 w-20 text-5xl' : 'h-14 w-14 text-3xl'} shrink-0 items-center justify-center rounded-3xl bg-surface font-display font-bold text-primary shadow-soft`} aria-hidden="true">
      {OP_INFO[op].symbol}
    </span>
  );
}

export default function KalibatakuHome() {
  return (
    <>
      <PageHeader
        title="Kalibataku"
        intro="Kali, Bagi, Tambah, Kurang. Belajar berhitung dengan gambar, langkah demi langkah, tanpa terburu-buru."
        tint="sun"
        symbol={<span className="font-display text-3xl font-bold text-primary" aria-hidden="true">×÷</span>}
      />
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 py-10">
          <section aria-labelledby="pilih-op">
            <h2 id="pilih-op" className="mb-4 text-2xl font-bold">Pilih operasi</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {OP_ORDER.map((op) => (
                <li key={op}>
                  <a href={href(`kalibataku-${op}`)} className={`rk-tile group flex h-full flex-col gap-3 rounded-blob ${tintBg[OP_INFO[op].tint]} p-6 no-underline transition-transform hover:-translate-y-1`}>
                    <OpBadge op={op} size="lg" />
                    <span className="font-display text-3xl font-bold uppercase tracking-wide text-ink">{OP_INFO[op].name}</span>
                    <span className="text-muted">{OP_HINT[op]}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-2 font-semibold text-primary">
                      Belajar, latihan, kalkulator <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="kalk-bebas" className="rk-card rounded-blob bg-surface p-5 shadow-soft sm:p-8">
            <h2 id="kalk-bebas" className="text-2xl font-bold">Kalkulator bebas</h2>
            <p className="mb-6 text-muted">Masukkan angka apa saja. Kalibataku menghitung dan memberi penjelasan singkat.</p>
            <CalculatorMode initialOp="kali" />
          </section>
        </div>
      </div>
    </>
  );
}
