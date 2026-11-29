import { ArrowRight, LayoutDashboard } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { DifficultyPicker } from '../../components/DifficultyPicker';
import { Toggle } from '../../components/AccessibilityPanel';
import { LinkButton, Symbol, tintBg } from '../../components/ui';
import { ICE_GAMES } from '../../data/icebreaking';
import { useIceSettings } from '../../context/IceSettingsContext';
import { useProgress } from '../../context/ProgressContext';
import { href } from '../../router';

const DURATIONS = [0, 3, 5, 10];

export default function IceHub() {
  const ice = useIceSettings();
  const { timesDone } = useProgress();
  const games = ICE_GAMES.filter((g) => ice.enabled.includes(g.id));
  return (
    <>
      <PageHeader title="Ruang Ice Breaking" intro="Permainan ringan sebelum belajar. Tidak ada pemenang, tidak ada yang wajib diselesaikan." tint="sun" symbol={<Symbol symbol="🎈" className="text-4xl" />}>
        <div><LinkButton to="belajar" variant="soft"><LayoutDashboard className="h-5 w-5" aria-hidden="true" /> Kembali ke dashboard</LinkButton></div>
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto grid max-w-6xl gap-8 py-10 lg:grid-cols-[1.6fr_1fr]">
          <section aria-labelledby="ice-games">
            <h2 id="ice-games" className="mb-4 text-2xl font-bold">Pilih permainan</h2>
            {games.length === 0 ? (
              <p className="rounded-2xl bg-hint-bg p-4 text-hint">Semua permainan sedang dimatikan. Nyalakan di Pengaturan Ice Breaking.</p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2">
                {games.map((g) => (
                  <li key={g.id}>
                    <a href={href(g.route)} className={`rk-tile group flex h-full flex-col gap-3 rounded-blob ${tintBg[g.tint]} p-5 no-underline transition-transform hover:-translate-y-1`}>
                      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface shadow-soft"><Symbol symbol={g.symbol} className="text-4xl" /></span>
                      <span className="font-display text-2xl font-semibold text-ink">{g.title}</span>
                      <span className="text-muted">{g.description}</span>
                      <span className="mt-auto flex items-center justify-between gap-2 pt-1">
                        <span className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-ink">{g.goal}</span>
                        {timesDone(`ice:${g.id}`) > 0 && <span className="text-sm font-semibold text-good">Dimainkan {timesDone(`ice:${g.id}`)}×</span>}
                        <ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="ice-set" className="rk-card flex flex-col gap-5 self-start rounded-blob bg-surface p-6 shadow-soft">
            <h2 id="ice-set" className="text-2xl font-bold">Pengaturan Ice Breaking</h2>
            <DifficultyPicker value={ice.level} onChange={(d) => ice.set('level', d)} name="ice-level" />
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-muted">Durasi (opsional)</legend>
              <div className="grid grid-cols-4 gap-2">
                {DURATIONS.map((m) => (
                  <label key={m} className={`cursor-pointer rounded-2xl border-2 px-2 py-2 text-center font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${ice.minutes === m ? 'border-primary bg-primary text-on-primary' : 'border-line bg-bg'}`}>
                    <input type="radio" name="ice-min" className="sr-only" checked={ice.minutes === m} onChange={() => { ice.set('minutes', m); ice.endSession(); }} />
                    {m === 0 ? 'Bebas' : `${m} mnt`}
                  </label>
                ))}
              </div>
              <p className="mt-2 text-sm text-muted">Durasi hanya pengingat lembut. Permainan tidak akan dihentikan.</p>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-muted">Permainan yang ditampilkan</legend>
              <ul className="flex flex-col gap-2">
                {ICE_GAMES.map((g) => (
                  <li key={g.id}>
                    <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl bg-bg px-4">
                      <input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={ice.enabled.includes(g.id)}
                        onChange={(e) => ice.set('enabled', e.target.checked ? [...ice.enabled, g.id] : ice.enabled.filter((x) => x !== g.id))} />
                      <span aria-hidden="true">{g.symbol}</span><span className="font-semibold">{g.title}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-muted">Suara, animasi, dan tampilan (berlaku di seluruh Ruang Kita)</p>
              <Toggle id="ice-voice" k="voice" title="Bacakan teks" desc="Tombol suara untuk instruksi." />
              <Toggle id="ice-sfx" k="soundEffects" title="Efek suara" desc="Bunyi lembut saat memilih." />
              <Toggle id="ice-motion" k="reduceMotion" title="Kurangi animasi" desc="Hentikan gerakan dan transisi." />
              <Toggle id="ice-simple" k="simpleMode" title="Mode sederhana" desc="Lebih sedikit pilihan dan hiasan." />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
