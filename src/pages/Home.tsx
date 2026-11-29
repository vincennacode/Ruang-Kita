import { ArrowRight, Ear, Eye, Hand, HeartHandshake, MousePointerClick, Repeat, Settings2, Sparkles, Volume2 } from 'lucide-react';
import { HeroIllustration } from '../components/HeroIllustration';
import { Eyebrow, LinkButton, Symbol, tintBg } from '../components/ui';
import { CATEGORIES } from '../data/categories';
import { href } from '../router';
import { useSettings } from '../context/SettingsContext';
import anakMembaca from '../assets/anak-membaca.webp';
import anakCeria from '../assets/anak-ceria.webp';

const FEATURES = [
  { icon: Settings2, title: 'Tampilan bisa diatur', text: 'Ukuran teks, kontras tinggi, huruf mudah dibaca, dan mode sederhana.', tint: 'sky' as const },
  { icon: Volume2, title: 'Dibacakan dengan suara', text: 'Setiap kata dan kalimat bisa didengar, kapan saja anak siap.', tint: 'sun' as const },
  { icon: Hand, title: 'Tombol besar, tanpa seret', text: 'Cukup sentuh atau tekan Enter. Ramah untuk keterbatasan gerak.', tint: 'mint' as const },
  { icon: HeartHandshake, title: 'Tanpa batas waktu', text: 'Tidak ada hitungan mundur, tidak ada hukuman saat keliru.', tint: 'lilac' as const },
];

const STEPS = [
  { icon: Settings2, title: 'Atur kenyamanan', text: 'Buka tombol Aksesibilitas dan pilih tampilan serta suara yang paling nyaman.' },
  { icon: MousePointerClick, title: 'Pilih ruang', text: 'Belajar, bermain, atau menyampaikan perasaan lewat kartu gambar.' },
  { icon: Repeat, title: 'Ulangi sesukanya', text: 'Setiap materi bisa diulang. Tingkat kesulitan bisa dinaikkan pelan-pelan.' },
];

const SPACES = [
  { to: 'belajar', title: 'Ruang Belajar', text: 'Dashboard anak: pintu ke semua ruang dan belajar cepat.', symbol: '📚', tint: 'sky' as const },
  { to: 'materi', title: 'Ruang Materi', text: 'Pusat materi: literasi, numerasi, lingkungan, komunikasi, keterampilan hidup.', symbol: '🗂️', tint: 'mint' as const },
  { to: 'kalibataku', title: 'Kalibataku', text: 'Kali, bagi, tambah, kurang dengan gambar dan langkah demi langkah.', symbol: '🧮', tint: 'sun' as const },
  { to: 'ice-breaking', title: 'Ruang Ice Breaking', text: 'Enam permainan ringan untuk pemanasan sebelum belajar.', symbol: '🎈', tint: 'lilac' as const },
  { to: 'bermain', title: 'Ruang Bermain', text: 'Lima permainan tenang tanpa skor dan tanpa waktu.', symbol: '🧩', tint: 'peach' as const },
  { to: 'komunikasi', title: 'Ruang Komunikasi', text: 'Kartu gambar untuk menyampaikan kebutuhan dan perasaan.', symbol: '💬', tint: 'sky' as const },
];

const NEEDS = [
  { icon: Eye, label: 'Tunanetra & low vision', text: 'Teks besar, kontras tinggi, pembaca layar, suara.' },
  { icon: Ear, label: 'Tuli & hard of hearing', text: 'Semua suara punya teks. Tidak ada info yang hanya lewat bunyi.' },
  { icon: Hand, label: 'Keterbatasan fisik', text: 'Target sentuh besar, navigasi keyboard penuh, tanpa seret.' },
  { icon: Sparkles, label: 'Autistik & disabilitas intelektual', text: 'Tampilan tenang, langkah pendek, bisa diulang, bisa diprediksi.' },
];

export default function Home() {
  const { settings } = useSettings();

  const scrollToSpaces = () => {
    const el = document.getElementById('pilihan-ruang');
    el?.scrollIntoView({ behavior: settings.reduceMotion ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  };

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden rk-gutter" aria-labelledby="page-title">
        <div className="rk-decor pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sun opacity-70" aria-hidden="true" />
        <div className="rk-decor pointer-events-none absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-mint opacity-60" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 py-12 md:grid-cols-[1.05fr_1fr] md:py-16">
          <div className="flex flex-col gap-6">
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold text-primary shadow-soft">
              <span className="h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-primary" aria-hidden="true" />
              Ruang belajar digital inklusif untuk para siswa/i
            </p>
            <h1 id="page-title" tabIndex={-1} className="text-4xl font-bold leading-[1.1] outline-none sm:text-5xl lg:text-6xl">
              Belajar dengan <span className="relative whitespace-nowrap text-primary">Cara Kita<span className="rk-decor absolute -bottom-1 left-0 -z-10 h-4 w-full rounded-full bg-accent" aria-hidden="true" /></span>, Bertumbuh Bersama.
            </h1>
            <p className="max-w-xl text-lg text-muted sm:text-xl">
              Ruang Kita adalah ruang belajar digital yang bisa diatur sesuai kebutuhan setiap anak: dilihat, didengar,
              disentuh, dan diulang dengan cara yang paling nyaman.
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton to="belajar" className="px-7 text-lg">
                Mulai Belajar <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </LinkButton>
              <button
                type="button"
                onClick={scrollToSpaces}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-7 py-3 text-lg font-semibold text-on-accent shadow-soft hover:brightness-95"
              >
                Jelajahi Ruang Kita
              </button>
            </div>
            <ul className="flex flex-wrap gap-2" aria-label="Konsep Ruang Kita">
              {['Belajar', 'Bermain', 'Berkomunikasi', 'Bertumbuh Bersama'].map((w) => (
                <li key={w} className="rounded-full border-2 border-primary px-3 py-1 text-sm font-semibold text-primary">{w}</li>
              ))}
            </ul>
            <p className="text-base font-semibold text-ink">
              Setiap Anak, Setiap Cara, Setiap Kesempatan untuk Belajar.
            </p>
          </div>
          <div className="relative min-w-0">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="rk-gutter" aria-labelledby="fitur-title">
        <div className="mx-auto max-w-6xl py-12">
          <Eyebrow>Fitur utama</Eyebrow>
          <h2 id="fitur-title" className="mt-2 max-w-2xl text-3xl font-bold sm:text-4xl">Dirancang supaya setiap anak bisa masuk</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <li key={f.title} className="rk-card flex flex-col gap-3 rounded-3xl bg-surface p-6 shadow-soft">
                <span className={`${tintBg[f.tint]} flex h-14 w-14 items-center justify-center rounded-2xl text-primary`}>
                  <f.icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-semibold">{f.title}</h3>
                <p className="text-muted">{f.text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid gap-4 rounded-3xl bg-sky p-6 sm:grid-cols-2 lg:grid-cols-4">
            <p className="font-display text-lg font-semibold sm:col-span-2 lg:col-span-4">
              Tidak semua anak dalam satu kategori punya kebutuhan yang sama, jadi semua pengaturan bisa dipadukan bebas.
            </p>
            {NEEDS.map((n) => (
              <div key={n.label} className="flex gap-3">
                <n.icon className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{n.label}</p>
                  <p className="text-sm text-muted">{n.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW TO */}
      <section className="rk-gutter" aria-labelledby="cara-title">
        <div className="mx-auto grid max-w-6xl items-center gap-10 py-12 md:grid-cols-[1fr_1.2fr]">
          <div className="rk-decor relative mx-auto w-full max-w-sm">
            <div className="absolute inset-4 -rotate-3 rounded-blob bg-accent" aria-hidden="true" />
            <img
              src={anakCeria}
              alt="Anak berkacamata tersenyum dengan buku terbuka di atas kepala."
              className="relative aspect-square w-full rounded-blob object-cover shadow-lift"
              loading="lazy"
            />
          </div>
          <div>
            <Eyebrow>Cara belajar di Ruang Kita</Eyebrow>
            <h2 id="cara-title" className="mt-2 text-3xl font-bold sm:text-4xl">Tiga langkah, tanpa tergesa</h2>
            <ol className="mt-8 flex flex-col gap-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rk-card flex gap-4 rounded-3xl bg-surface p-5 shadow-soft">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary font-display text-xl font-bold text-on-primary" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-semibold"><span className="sr-only">Langkah {i + 1}: </span>{s.title}</h3>
                    <p className="text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* SPACES */}
      <section className="rk-gutter" aria-labelledby="ruang-title">
        <div id="pilihan-ruang" tabIndex={-1} className="mx-auto max-w-6xl scroll-mt-24 py-12 outline-none">
          <Eyebrow>Pilihan ruang</Eyebrow>
          <h2 id="ruang-title" className="mt-2 text-3xl font-bold sm:text-4xl">Mau ke ruang mana hari ini?</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SPACES.map((s) => (
              <li key={s.to}>
                <a
                  href={href(s.to)}
                  className={`rk-tile group flex h-full items-center gap-5 rounded-blob ${tintBg[s.tint]} p-6 no-underline transition-transform hover:-translate-y-1`}
                >
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-surface shadow-soft">
                    <Symbol symbol={s.symbol} className="text-4xl" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="font-display text-xl font-semibold text-ink">{s.title}</span>
                    <span className="text-muted">{s.text}</span>
                  </span>
                  <ArrowRight className="ml-auto h-6 w-6 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-muted">
            Belajar cepat: {CATEGORIES.map((c) => c.title).join(', ')}.
          </p>
        </div>
      </section>

      {/* PARENTS & TEACHERS */}
      <section className="rk-gutter" aria-labelledby="pendamping-title">
        <div className="mx-auto grid max-w-6xl items-center gap-8 overflow-hidden rounded-blob bg-primary p-8 text-on-primary sm:p-12 md:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-4">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] opacity-90">Untuk orang tua dan guru</p>
            <h2 id="pendamping-title" className="text-3xl font-bold sm:text-4xl">Pendamping tetap yang utama</h2>
            <p className="text-lg opacity-95">
              Ruang Kita bukan pengganti guru, terapis, atau orang tua. Gunakan bersama anak, amati apa yang membuatnya
              nyaman, lalu sesuaikan materi dan tingkat kesulitan di Ruang Pendamping.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {['Duduk di samping anak', 'Ikuti tempo anak', 'Rayakan usaha, bukan hasil', 'Hargai cara komunikasi anak'].map((t) => (
                <li key={t} className="flex items-center gap-2 font-semibold">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-sm text-on-accent" aria-hidden="true">✓</span> {t}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap">
              <a href={href('pendamping')} className="mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-on-accent no-underline">
                Buka Ruang Pendamping <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
              <a href={href('masuk')} className="mt-2 ml-2 inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-on-primary px-6 py-3 font-semibold text-on-primary no-underline">
                Masuk ke Ruang Guru atau Tugas Saya <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="rk-decor mx-auto w-full max-w-xs">
            <img
              src={anakMembaca}
              alt="Anak perempuan duduk di atas tumpukan buku sambil membaca buku hijau."
              className="w-full rounded-blob bg-white object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </>
  );
}
