import { LogoMark } from './Logo';
import { href } from '../router';
import { NAV } from './Header';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface rk-gutter">
      <div className="mx-auto grid max-w-6xl gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <LogoMark className="h-9 w-9" />
            <span className="font-display text-xl font-bold">Ruang Kita</span>
          </div>
          <p className="max-w-sm text-muted">Setiap Anak, Setiap Cara, Setiap Kesempatan untuk Belajar.</p>
          <p className="max-w-sm text-sm text-muted">
            Ruang Kita mendukung, bukan menggantikan, peran guru, orang tua, dan sekolah.
          </p>
        </div>
        <nav aria-label="Tautan footer">
          <h2 className="mb-3 font-display text-lg font-semibold">Jelajahi</h2>
          <ul className="flex flex-col gap-2">
            {[...NAV, { to: 'tugas-saya', label: 'Tugas Saya (siswa)' }, { to: 'guru', label: 'Ruang Guru' }, { to: 'masuk', label: 'Masuk' }].map((n) => (
              <li key={n.to}><a className="text-ink hover:text-primary hover:underline" href={href(n.to)}>{n.label}</a></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold">Privasi</h2>
          <p className="text-sm text-muted">
            Prototipe ini tidak meminta nama atau data pribadi anak. Pengaturan dan progres demo hanya tersimpan di
            peramban perangkat ini dan bisa dihapus kapan saja dari Ruang Pendamping.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-6xl border-t border-line py-5 text-sm text-muted">
        © 2026 Ruang Kita · Belajar, Bermain, Berkomunikasi, dan Bertumbuh Bersama
      </div>
    </footer>
  );
}
