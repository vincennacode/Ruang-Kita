import { useState, type FormEvent } from 'react';
import { GraduationCap, LogOut, ShieldCheck, Smile } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Symbol } from '../../components/ui';
import { useLms } from '../../lms/LmsContext';
import { navigate } from '../../router';

export default function Masuk() {
  const { db, session, me, signInStudent, signInWithCode, signInTeacher, signOut } = useLms();
  const [classCode, setClassCode] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const viaCode = (e: FormEvent) => {
    e.preventDefault();
    const r = signInWithCode(classCode, code);
    if (!r.ok) { setError(r.error); document.getElementById('kode-kelas')?.focus(); return; }
    navigate('siswa');
  };
  const field = 'h-14 w-full rounded-2xl border-2 border-line bg-surface px-4 font-display text-2xl font-semibold uppercase tracking-widest';

  return (
    <>
      <PageHeader title="Masuk ke Ruang Kita" intro="Pilih kamu siswa atau guru. Ini mode demo: belum ada akun sungguhan." tint="lilac" symbol={<Symbol symbol="🚪" className="text-4xl" />}>
        {session.role && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface p-3">
            <p className="font-semibold">Sekarang masuk sebagai: {session.role === 'guru' ? db.teacher.displayName + ' (guru)' : `${me?.avatar ?? ''} ${me?.pseudonym ?? ''} (siswa)`}</p>
            <Button variant="soft" onClick={signOut}><LogOut className="h-5 w-5" aria-hidden="true" /> Keluar</Button>
          </div>
        )}
      </PageHeader>
      <div className="rk-gutter">
        <div className="mx-auto grid max-w-6xl gap-6 py-10 lg:grid-cols-2">
          <section aria-labelledby="siswa-t" className="rk-card flex flex-col gap-5 rounded-blob bg-surface p-6 shadow-soft">
            <h2 id="siswa-t" className="flex items-center gap-2 text-2xl font-bold"><Smile className="h-7 w-7 text-primary" aria-hidden="true" /> Saya siswa</h2>
            <p className="text-muted">Sentuh gambar dirimu. Di sekolah, guru atau pendamping membantu memilih.</p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {db.students.filter((s) => s.classIds.length).map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => { signInStudent(s.id); navigate('siswa'); }}
                    className="rk-outline flex min-h-[110px] w-full flex-col items-center justify-center gap-1 rounded-3xl border-[3px] border-line bg-bg font-display text-lg font-semibold hover:border-primary">
                    <span className="text-5xl" aria-hidden="true">{s.avatar}</span>{s.pseudonym}
                  </button>
                </li>
              ))}
            </ul>
            <details className="rounded-2xl bg-bg p-4">
              <summary className="cursor-pointer font-semibold">Masuk dengan kode kelas dan kode siswa</summary>
              <form onSubmit={viaCode} className="mt-4 grid gap-3 sm:grid-cols-2" noValidate>
                <div className="flex flex-col gap-1"><label htmlFor="kode-kelas" className="font-semibold">Kode kelas</label>
                  <input id="kode-kelas" value={classCode} onChange={(e) => { setClassCode(e.target.value); setError(''); }} className={field} autoComplete="off" placeholder="PLG-3A7" aria-describedby={error ? 'kode-err' : undefined} /></div>
                <div className="flex flex-col gap-1"><label htmlFor="kode-siswa" className="font-semibold">Kode siswa</label>
                  <input id="kode-siswa" value={code} onChange={(e) => { setCode(e.target.value); setError(''); }} className={field} autoComplete="off" placeholder="BTG24K" /></div>
                {error && <p id="kode-err" role="alert" className="font-semibold text-hint sm:col-span-2">⚠ {error}</p>}
                <Button type="submit" className="sm:col-span-2">Masuk</Button>
                <p className="text-sm text-muted sm:col-span-2">Contoh demo: kode kelas PLG-3A7, kode siswa BTG24K.</p>
              </form>
            </details>
          </section>

          <section aria-labelledby="guru-t" className="rk-card flex flex-col gap-5 rounded-blob bg-surface p-6 shadow-soft">
            <h2 id="guru-t" className="flex items-center gap-2 text-2xl font-bold"><GraduationCap className="h-7 w-7 text-primary" aria-hidden="true" /> Saya guru</h2>
            <p className="text-muted">Buka Ruang Guru untuk mengelola kelas, materi, tugas, koreksi, dan progres siswa.</p>
            <Button className="self-start text-lg" onClick={() => { signInTeacher(); navigate('guru'); }}>Masuk sebagai {db.teacher.displayName}</Button>
            <div className="rounded-2xl bg-sky p-4 text-sm">
              <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" /> Tentang mode demo</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
                <li>Tidak ada kata sandi dan tidak ada server. Semua data tersimpan di peramban perangkat ini saja.</li>
                <li>Siswa memakai nama samaran dan simbol, bukan nama asli atau foto.</li>
                <li>Guru dan siswa yang memakai perangkat berbeda belum bisa saling melihat data. Itu memerlukan server (tahap berikutnya).</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
