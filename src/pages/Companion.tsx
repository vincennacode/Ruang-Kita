import { useState } from 'react';
import { BookOpen, ClipboardList, Gamepad2, HeartHandshake, Lightbulb, MessageCircleHeart, RotateCcw, Settings2, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { Button, Symbol } from '../components/ui';
import { CATEGORIES } from '../data/categories';
import { GAMES } from '../data/games';
import { AAC_GROUPS } from '../data/aacCards';
import { CARD_LESSONS, LETTERS } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { href } from '../router';
import { ICE_GAMES } from '../data/icebreaking';
import { OP_INFO, type Op } from '../lib/math';
import { useMaterials } from '../context/MaterialsContext';
import { MaterialManager } from './MaterialManager';

const ACTIVITIES = [
  ...CATEGORIES.map((c) => ({ id: `belajar:${c.id}`, title: c.title, area: 'Belajar', route: c.route, symbol: c.symbol })),
  ...GAMES.map((g) => ({ id: `bermain:${g.id}`, title: g.title, area: 'Bermain', route: g.route, symbol: g.symbol })),
  { id: 'komunikasi:pesan', title: 'Menyampaikan pesan', area: 'Komunikasi', route: 'komunikasi', symbol: '💬' },
  ...ICE_GAMES.map((g) => ({ id: `ice:${g.id}`, title: g.title, area: 'Ice Breaking', route: g.route, symbol: g.symbol })),
  ...(['kali', 'bagi', 'tambah', 'kurang'] as Op[]).map((op) => ({ id: `kalibataku:${op}:latihan`, title: `Latihan ${OP_INFO[op].name}`, area: 'Kalibataku', route: `kalibataku-${op}`, symbol: OP_INFO[op].symbol })),
];

const TIPS = [
  { title: 'Mulai dari yang anak sukai', text: 'Pilih materi yang dekat dengan minat anak. Lima menit yang menyenangkan lebih baik dari tiga puluh menit yang melelahkan.' },
  { title: 'Atur lingkungan dulu', text: 'Kurangi suara dan gangguan visual. Buka panel Aksesibilitas bersama anak dan pilih yang paling nyaman.' },
  { title: 'Beri waktu menjawab', text: 'Tunggu 5 sampai 10 detik sebelum membantu. Tidak ada batas waktu di Ruang Kita.' },
  { title: 'Puji usahanya', text: 'Katakan "Kamu sudah mencoba dengan sabar" daripada hanya "Benar". Salah adalah bagian dari belajar.' },
  { title: 'Hubungkan ke dunia nyata', text: 'Setelah belajar warna di layar, cari benda berwarna sama di rumah atau kelas.' },
  { title: 'Hormati cara komunikasi anak', text: 'Isyarat, gestur, menunjuk, dan kartu gambar sama berharganya dengan bicara.' },
];

const NEED_TIPS = [
  { who: 'Anak low vision', text: 'Aktifkan teks besar dan kontras tinggi. Dekatkan layar dan gunakan suara.' },
  { who: 'Anak Tuli / HoH', text: 'Semua suara di Ruang Kita juga tertulis. Dampingi dengan bahasa isyarat yang anak pakai.' },
  { who: 'Anak dengan hambatan gerak', text: 'Gunakan keyboard, switch, atau sentuhan. Tidak ada gerakan seret yang diperlukan.' },
  { who: 'Anak autistik', text: 'Aktifkan Kurangi animasi dan Mode sederhana. Jelaskan dulu apa yang akan dilakukan.' },
  { who: 'Anak dengan disabilitas intelektual', text: 'Mulai di tingkat Mudah, ulangi materi yang sama beberapa kali sebelum naik tingkat.' },
];

const DEMO_SAMPLE: [string, number][] = [
  ['belajar:huruf', 4], ['belajar:angka', 3], ['belajar:warna', 2], ['bermain:cocok', 5], ['bermain:urutan', 2], ['komunikasi:pesan', 6],
  ['ice:emosi', 3], ['ice:memori', 2], ['kalibataku:tambah:latihan', 4], ['kalibataku:kali:latihan', 1], ['materi:suku-kata', 2], ['materi:kebersihan', 1],
];

export default function Companion() {
  const { activities, hiddenCategories, setCategoryHidden, defaultDifficulty, setDefaultDifficulty, resetProgress, complete } = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);
  const [status, setStatus] = useState('');
  const total = Object.values(activities).reduce((s, a) => s + a.done, 0);
  const tried = ACTIVITIES.filter((a) => activities[a.id]?.done).length;
  const maxDone = Math.max(1, ...ACTIVITIES.map((a) => activities[a.id]?.done ?? 0));
  const { materials } = useMaterials();
  const materiDone = materials.filter((m) => activities[`materi:${m.id}`]?.done).length;

  const loadSample = () => {
    DEMO_SAMPLE.forEach(([id, n]) => { for (let i = 0; i < n; i++) complete(id); });
    setStatus('Contoh progres dimuat.');
  };

  const summary = [
    { icon: BookOpen, label: 'Kategori belajar', value: CATEGORIES.length },
    { icon: Gamepad2, label: 'Permainan', value: GAMES.length },
    { icon: MessageCircleHeart, label: 'Kartu komunikasi', value: AAC_GROUPS.reduce((s, g) => s + g.cards.length, 0) },
    { icon: ClipboardList, label: 'Kartu belajar cepat', value: LETTERS.length + Object.values(CARD_LESSONS).reduce((s, l) => s + l.length, 0) },
    { icon: BookOpen, label: 'Materi di Ruang Materi', value: materials.length },
    { icon: Gamepad2, label: 'Permainan ice breaking', value: ICE_GAMES.length },
  ];

  return (
    <>
      <PageHeader
        title="Ruang Pendamping"
        intro="Untuk guru dan orang tua: ringkasan materi, progres demo, pengaturan, dan panduan mendampingi."
        tint="lilac"
        symbol={<Symbol symbol="🤝" className="text-4xl" />}
      />
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 py-10">
          {/* Summary */}
          <section aria-labelledby="ringkasan">
            <h2 id="ringkasan" className="mb-4 text-2xl font-bold">Ringkasan materi</h2>
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {summary.map((s) => (
                <li key={s.label} className="rk-card flex items-center gap-4 rounded-3xl bg-surface p-5 shadow-soft">
                  <s.icon className="h-8 w-8 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="font-display text-3xl font-bold tabular-nums">{s.value}</p>
                    <p className="text-sm text-muted">{s.label}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Progress */}
          <section aria-labelledby="progres" className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <div className="rk-card rounded-blob bg-surface p-6 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 id="progres" className="text-2xl font-bold">Progres pembelajaran (demo)</h2>
                  <p className="text-sm text-muted">Dihitung dari aktivitas yang diselesaikan di perangkat ini. Tanpa nama, tanpa data pribadi.</p>
                </div>
                <span className="rounded-full bg-sun px-3 py-1 text-sm font-semibold">Data demo</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-sky p-4"><p className="font-display text-3xl font-bold tabular-nums">{total}</p><p className="text-sm text-muted">kali aktivitas selesai</p></div>
                <div className="rounded-2xl bg-mint p-4"><p className="font-display text-3xl font-bold tabular-nums">{tried}/{ACTIVITIES.length}</p><p className="text-sm text-muted">aktivitas sudah dicoba</p></div>
                <div className="col-span-2 rounded-2xl bg-lilac p-4"><p className="font-display text-3xl font-bold tabular-nums">{materiDone}/{materials.length}</p><p className="text-sm text-muted">materi di Ruang Materi sudah diselesaikan</p></div>
              </div>
              {total === 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-hint-bg p-4">
                  <p className="flex-1 text-hint">Belum ada aktivitas yang selesai. Coba satu materi bersama anak, atau muat contoh untuk melihat tampilannya.</p>
                  <Button variant="soft" onClick={loadSample}>Muat contoh progres</Button>
                </div>
              )}
              <table className="mt-5 w-full text-left">
                <caption className="sr-only">Jumlah penyelesaian per aktivitas</caption>
                <thead>
                  <tr className="text-sm text-muted">
                    <th scope="col" className="pb-2 font-semibold">Aktivitas</th>
                    <th scope="col" className="pb-2 font-semibold">Ruang</th>
                    <th scope="col" className="w-2/5 pb-2 font-semibold">Selesai</th>
                  </tr>
                </thead>
                <tbody>
                  {ACTIVITIES.map((a) => {
                    const done = activities[a.id]?.done ?? 0;
                    return (
                      <tr key={a.id} className="border-t border-line">
                        <th scope="row" className="py-2.5 pr-2 font-semibold">
                          <a href={href(a.route)} className="hover:text-primary hover:underline">{a.title}</a>
                        </th>
                        <td className="py-2.5 pr-2 text-sm text-muted">{a.area}</td>
                        <td className="py-2.5">
                          <div className="flex items-center gap-2">
                            <div className="h-3 flex-1 overflow-hidden rounded-full bg-bg" aria-hidden="true">
                              <div className="h-full rounded-full bg-primary" style={{ width: `${(done / maxDone) * 100}%` }} />
                            </div>
                            <span className="w-10 text-right text-sm font-semibold tabular-nums">{done}×</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="sr-only" aria-live="polite">{status}</p>
            </div>

            {/* Settings */}
            <div className="rk-card flex flex-col gap-5 rounded-blob bg-surface p-6 shadow-soft">
              <h2 className="flex items-center gap-2 text-2xl font-bold"><Settings2 className="h-6 w-6 text-primary" aria-hidden="true" /> Pengaturan materi</h2>
              <DifficultyPicker value={defaultDifficulty} onChange={setDefaultDifficulty} name="default-level" />
              <p className="-mt-2 text-sm text-muted">Tingkat awal saat anak membuka materi atau permainan.</p>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-muted">Materi yang tampil di Ruang Belajar</legend>
                <ul className="flex flex-col gap-2">
                  {CATEGORIES.map((c) => {
                    const shown = !hiddenCategories.includes(c.id);
                    return (
                      <li key={c.id}>
                        <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl bg-bg px-4">
                          <input type="checkbox" checked={shown} onChange={(e) => setCategoryHidden(c.id, !e.target.checked)} className="h-5 w-5 accent-[var(--primary)]" />
                          <span className="font-semibold">{c.title}</span>
                          <span className="ml-auto text-sm text-muted">{shown ? 'Tampil' : 'Disembunyikan'}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
              {!confirmReset ? (
                <Button variant="soft" onClick={() => setConfirmReset(true)}>
                  <RotateCcw className="h-5 w-5" aria-hidden="true" /> Hapus progres demo
                </Button>
              ) : (
                <div role="alertdialog" aria-labelledby="confirm-txt" className="flex flex-col gap-3 rounded-2xl bg-hint-bg p-4">
                  <p id="confirm-txt" className="font-semibold text-hint">Hapus semua progres di perangkat ini? Pengaturan materi tetap tersimpan.</p>
                  <div className="flex gap-2">
                    <Button onClick={() => { resetProgress(); setConfirmReset(false); setStatus('Progres sudah dihapus.'); }}>Ya, hapus</Button>
                    <Button variant="soft" onClick={() => setConfirmReset(false)}>Batal</Button>
                  </div>
                </div>
              )}
            </div>
          </section>

          <MaterialManager />

          {/* Activities list */}
          <section aria-labelledby="aktivitas">
            <h2 id="aktivitas" className="mb-4 text-2xl font-bold">Daftar aktivitas belajar</h2>
            <div className="overflow-x-auto rounded-3xl border border-line">
              <table className="w-full min-w-[560px] text-left">
                <thead className="bg-sky text-sm">
                  <tr><th scope="col" className="p-3">Aktivitas</th><th scope="col" className="p-3">Ruang</th><th scope="col" className="p-3">Fokus keterampilan</th></tr>
                </thead>
                <tbody>
                  {CATEGORIES.map((c) => (
                    <tr key={c.id} className="border-t border-line bg-surface"><th scope="row" className="p-3 font-semibold">{c.title}</th><td className="p-3">Belajar</td><td className="p-3 text-muted">{c.short}</td></tr>
                  ))}
                  {GAMES.map((g) => (
                    <tr key={g.id} className="border-t border-line bg-surface"><th scope="row" className="p-3 font-semibold">{g.title}</th><td className="p-3">Bermain</td><td className="p-3 text-muted">{g.skill}</td></tr>
                  ))}
                  {ICE_GAMES.map((g) => (
                    <tr key={g.id} className="border-t border-line bg-surface"><th scope="row" className="p-3 font-semibold">{g.title}</th><td className="p-3">Ice Breaking</td><td className="p-3 text-muted">{g.goal}</td></tr>
                  ))}
                  <tr className="border-t border-line bg-surface"><th scope="row" className="p-3 font-semibold">Kalibataku</th><td className="p-3">Numerasi</td><td className="p-3 text-muted">Kali, bagi, tambah, kurang: belajar, latihan, kalkulator</td></tr>
                  <tr className="border-t border-line bg-surface"><th scope="row" className="p-3 font-semibold">Kartu komunikasi</th><td className="p-3">Komunikasi</td><td className="p-3 text-muted">Menyampaikan kebutuhan, perasaan, aktivitas</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Tips */}
          <section aria-labelledby="tips">
            <h2 id="tips" className="mb-4 flex items-center gap-2 text-2xl font-bold"><HeartHandshake className="h-7 w-7 text-primary" aria-hidden="true" /> Rekomendasi cara mendampingi</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TIPS.map((t) => (
                <li key={t.title} className="rk-card rounded-3xl bg-surface p-5 shadow-soft">
                  <h3 className="flex items-center gap-2 text-lg font-semibold"><Lightbulb className="h-5 w-5 text-primary" aria-hidden="true" />{t.title}</h3>
                  <p className="mt-1 text-muted">{t.text}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-blob bg-sky p-6">
              <h3 className="text-xl font-semibold">Sesuaikan dengan anak, bukan dengan label</h3>
              <p className="mt-1 text-muted">Saran di bawah adalah titik awal. Setiap anak berbeda, termasuk anak dengan diagnosis yang sama.</p>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {NEED_TIPS.map((n) => (
                  <div key={n.who}><dt className="font-semibold">{n.who}</dt><dd className="text-muted">{n.text}</dd></div>
                ))}
              </dl>
            </div>
          </section>

          {/* Guide */}
          <section aria-labelledby="panduan">
            <h2 id="panduan" className="mb-4 text-2xl font-bold">Panduan penggunaan</h2>
            <div className="flex flex-col gap-3">
              {[
                ['Bagaimana membuka pengaturan aksesibilitas?', 'Tekan tombol biru "Aksesibilitas" di kanan atas. Tombol ini ada di setiap halaman. Semua perubahan langsung berlaku dan tersimpan di perangkat ini.'],
                ['Bagaimana memakai keyboard atau switch?', 'Tekan Tab untuk berpindah, Enter atau Spasi untuk memilih. Tautan "Lompat ke konten utama" muncul di Tab pertama. Semua permainan bisa dimainkan tanpa menyeret.'],
                ['Bagaimana menambah materi sendiri?', 'Buka bagian Kelola materi di halaman ini, tekan Tambah materi, isi judul, tujuan, penjelasan, dan kartu atau langkahnya. Latihan dibuat otomatis. Materi langsung muncul di Ruang Materi.'],
                ['Apakah ice breaking punya batas waktu?', 'Tidak wajib. Pendamping bisa memilih durasi 3, 5, atau 10 menit sebagai pengingat lembut. Permainan tidak pernah dihentikan, dan anak selalu bisa memilih Lewati, Berhenti, atau Main lagi.'],
                ['Apakah suara diputar otomatis?', 'Tidak. Suara hanya keluar saat tombol speaker ditekan atau saat anak memilih jawaban. Suara bisa dimatikan di panel Aksesibilitas, dan setiap suara selalu punya teks.'],
                ['Bagaimana mengubah tingkat kesulitan?', 'Di setiap materi dan permainan ada pilihan Mudah, Sedang, dan Menantang. Atur tingkat awal di bagian Pengaturan materi di atas.'],
                ['Data apa yang disimpan?', 'Hanya pengaturan tampilan dan jumlah aktivitas yang selesai, di peramban perangkat ini. Tidak ada nama, foto, atau data pribadi anak yang dikumpulkan atau dikirim.'],
              ].map(([q, a]) => (
                <details key={q} className="rk-card group rounded-3xl bg-surface p-5 shadow-soft">
                  <summary className="cursor-pointer list-none font-display text-lg font-semibold">
                    <span className="mr-2 inline-block text-primary transition-transform group-open:rotate-90" aria-hidden="true">▸</span>{q}
                  </summary>
                  <p className="mt-2 text-muted">{a}</p>
                </details>
              ))}
            </div>
            <p className="mt-6 flex items-start gap-2 text-sm text-muted">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              Ruang Kita adalah media pendukung. Keputusan pembelajaran tetap mengikuti program pendidikan individual (PPI) dan penilaian guru serta tenaga profesional.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
