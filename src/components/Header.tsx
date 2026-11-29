import { useEffect } from 'react';
import { Accessibility, BookOpen, Calculator, ClipboardCheck, ClipboardList, Gamepad2, GraduationCap, Home, Library, LogIn, Menu, MessageCircleHeart, PartyPopper, Users, X } from 'lucide-react';
import { Logo } from './Logo';
import { href } from '../router';
import { useSettings } from '../context/SettingsContext';
import { useLms } from '../lms/LmsContext';
import type { Role } from '../lms/types';

type Item = { to: string; label: string; short: string; icon: typeof Home; match: string[] };
const I = {
  beranda: { to: 'beranda', label: 'Beranda', short: 'Beranda', icon: Home, match: ['beranda'] },
  berandaSiswa: { to: 'siswa', label: 'Beranda', short: 'Beranda', icon: Home, match: ['siswa', 'beranda'] },
  belajar: { to: 'belajar', label: 'Ruang Belajar', short: 'Belajar', icon: BookOpen, match: ['belajar'] },
  materi: { to: 'materi', label: 'Ruang Materi', short: 'Materi', icon: Library, match: ['materi'] },
  tugas: { to: 'tugas-saya', label: 'Tugas Saya', short: 'Tugas Saya', icon: ClipboardList, match: ['tugas', 'hasil'] },
  bermain: { to: 'bermain', label: 'Ruang Bermain', short: 'Bermain', icon: Gamepad2, match: ['bermain'] },
  ice: { to: 'ice-breaking', label: 'Ruang Ice Breaking', short: 'Ice Breaking', icon: PartyPopper, match: ['ice'] },
  kalibataku: { to: 'kalibataku', label: 'Kalibataku', short: 'Kalibataku', icon: Calculator, match: ['kalibataku'] },
  komunikasi: { to: 'komunikasi', label: 'Ruang Komunikasi', short: 'Komunikasi', icon: MessageCircleHeart, match: ['komunikasi'] },
  pendamping: { to: 'pendamping', label: 'Ruang Pendamping', short: 'Pendamping', icon: Users, match: ['pendamping'] },
  guru: { to: 'guru', label: 'Ruang Guru', short: 'Ruang Guru', icon: GraduationCap, match: ['guru'] },
  koreksi: { to: 'guru-pengumpulan', label: 'Pengumpulan Tugas', short: 'Koreksi', icon: ClipboardCheck, match: ['guru-pengumpulan', 'guru-koreksi'] },
} satisfies Record<string, Item>;

/** Navigation depends on who is using Ruang Kita. Students get child spaces; teachers get Ruang Guru first. */
export function navFor(role: Role | null): Item[] {
  if (role === 'siswa') return [I.berandaSiswa, I.belajar, I.materi, I.tugas, I.bermain, I.ice, I.kalibataku, I.komunikasi];
  if (role === 'guru') return [I.beranda, I.guru, I.materi, I.bermain, I.ice, I.kalibataku, I.komunikasi, I.pendamping];
  return [I.beranda, I.belajar, I.materi, I.bermain, I.ice, I.kalibataku, I.komunikasi, I.pendamping];
}
/** Everything, for the full menu and footer. */
export const ALL_NAV: Item[] = [I.beranda, I.belajar, I.materi, I.bermain, I.ice, I.kalibataku, I.komunikasi, I.pendamping];
export const NAV = ALL_NAV;

export const sectionOf = (route: string, items: Item[]) =>
  items.find((n) => n.match.some((m) => route === m || route.startsWith(m + '-')))?.to ?? '';

function RoleChip() {
  const { session, me, db } = useLms();
  const label = session.role === 'guru' ? db.teacherSettings.displayName : me ? me.pseudonym : 'Masuk';
  return (
    <a href={href('masuk')} className="rk-outline inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-line bg-surface px-3 font-semibold text-ink no-underline hover:border-primary"
      aria-label={session.role ? `Masuk sebagai ${label} (${session.role}). Ganti atau keluar` : 'Masuk sebagai siswa atau guru'}>
      {me ? <span className="text-xl" aria-hidden="true">{me.avatar}</span> : session.role === 'guru' ? <GraduationCap className="h-5 w-5 text-primary" aria-hidden="true" /> : <LogIn className="h-5 w-5 text-primary" aria-hidden="true" />}
      <span className="hidden max-w-[9rem] truncate sm:inline xl:hidden 2xl:inline">{label}</span>
    </a>
  );
}

export function Header({ route, menuOpen, setMenuOpen }: { route: string; menuOpen: boolean; setMenuOpen: (o: boolean) => void }) {
  const { setPanelOpen, panelOpen } = useSettings();
  const { session } = useLms();
  const items = navFor(session.role);
  const section = sectionOf(route, items);
  const menuItems = [...items, ...ALL_NAV.filter((n) => !items.some((x) => x.to === n.to)), ...(session.role === 'siswa' ? [] : session.role === 'guru' ? [] : [I.guru])];
  useEffect(() => setMenuOpen(false), [route, setMenuOpen]);

  return (
    <header className="sticky top-[env(safe-area-inset-top,0px)] z-40 border-b border-line bg-surface/95 backdrop-blur rk-gutter">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 py-3">
        <a href={href(session.role === 'siswa' ? 'siswa' : session.role === 'guru' ? 'guru' : 'beranda')} className="shrink-0 rounded-xl no-underline" aria-label="Ruang Kita, ke beranda"><Logo /></a>

        <nav aria-label="Navigasi utama" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {items.map((n) => {
              const active = section === n.to;
              return (
                <li key={n.to}>
                  <a href={href(n.to)} aria-current={active ? 'page' : undefined}
                    className={`block whitespace-nowrap rounded-full px-2.5 py-2.5 text-[0.92rem] font-semibold no-underline ${active ? 'bg-accent text-on-accent' : 'text-ink hover:bg-sky'}`}>
                    {n.short}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <RoleChip />
          <button type="button" onClick={() => setPanelOpen(true)} aria-haspopup="dialog" aria-expanded={panelOpen} aria-label="Pengaturan aksesibilitas"
            className="rk-outline inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-3.5 font-semibold text-on-primary shadow-soft hover:bg-primary-strong">
            <Accessibility className="h-6 w-6" aria-hidden="true" />
            <span className="hidden sm:inline xl:hidden 2xl:inline" aria-hidden="true">Aksesibilitas</span>
          </button>
          <button type="button" className="rk-outline inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-line bg-surface text-ink xl:hidden"
            aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            <span className="sr-only">{menuOpen ? 'Tutup menu' : 'Buka menu'}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Semua ruang" className="mx-auto max-h-[calc(100dvh-80px)] max-w-7xl overflow-y-auto pb-4 xl:hidden">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((n) => {
              const active = sectionOf(route, [n]) === n.to;
              const Icon = n.icon;
              return (
                <li key={n.to}>
                  <a href={href(n.to)} aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[56px] items-center gap-3 rounded-2xl px-4 text-lg font-semibold no-underline ${active ? 'bg-accent text-on-accent' : 'bg-bg text-ink'}`}>
                    <Icon className="h-6 w-6" aria-hidden="true" /> {n.label}
                  </a>
                </li>
              );
            })}
            <li>
              <a href={href('masuk')} className="flex min-h-[56px] items-center gap-3 rounded-2xl bg-bg px-4 text-lg font-semibold text-ink no-underline">
                <LogIn className="h-6 w-6" aria-hidden="true" /> {session.role ? 'Ganti pengguna / Keluar' : 'Masuk (siswa atau guru)'}
              </a>
            </li>
            <li>
              <button type="button" onClick={() => { setMenuOpen(false); setPanelOpen(true); }}
                className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl bg-primary px-4 text-lg font-semibold text-on-primary">
                <Accessibility className="h-6 w-6" aria-hidden="true" /> Pengaturan Aksesibilitas
              </button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

/** Bottom bar on phones: four main spaces for the current role, plus "Lainnya". */
export function BottomNav({ route, onMenu }: { route: string; onMenu: () => void }) {
  const { session } = useLms();
  const items = session.role === 'siswa' ? [I.berandaSiswa, I.tugas, I.belajar, I.komunikasi]
    : session.role === 'guru' ? [I.guru, I.koreksi, I.materi, I.pendamping] : [I.beranda, I.belajar, I.bermain, I.komunikasi];
  const section = sectionOf(route, session.role === 'guru' ? [I.koreksi, ...items] : items);
  const inMenu = !items.some((n) => n.to === section);
  return (
    <nav aria-label="Navigasi cepat" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom,0px)] rk-gutter md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {items.map((n) => {
          const Icon = n.icon;
          const active = section === n.to;
          return (
            <li key={n.to}>
              <a href={href(n.to)} aria-current={active ? 'page' : undefined}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-xl text-center text-xs font-semibold no-underline ${active ? 'text-primary' : 'text-muted'}`}>
                <span className={`flex h-8 w-11 items-center justify-center rounded-full ${active ? 'bg-accent text-on-accent' : ''}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                {n.short}
              </a>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onMenu} className={`flex min-h-[64px] w-full flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${inMenu ? 'text-primary' : 'text-muted'}`}>
            <span className={`flex h-8 w-11 items-center justify-center rounded-full ${inMenu ? 'bg-accent text-on-accent' : ''}`}><Menu className="h-5 w-5" aria-hidden="true" /></span>
            Lainnya
          </button>
        </li>
      </ul>
    </nav>
  );
}
