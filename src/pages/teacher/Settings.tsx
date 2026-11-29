import { useState } from 'react';
import { LogOut, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui';
import { useLms } from '../../lms/LmsContext';
import type { AssignmentSettings } from '../../lms/types';
import { navigate } from '../../router';
import { inputCls, labelCls, Panel, TeacherPage } from './TeacherLayout';

const DEF: { key: keyof AssignmentSettings; label: string }[] = [
  { key: 'allowResume', label: 'Boleh disimpan dan dilanjutkan' }, { key: 'allowRetry', label: 'Boleh mengulang' },
  { key: 'showResult', label: 'Tampilkan hasil otomatis' }, { key: 'readAloud', label: 'Tombol suara' },
];

export default function Settings() {
  const { db, updateTeacherSettings, resetDemo, signOut } = useLms();
  const ts = db.teacherSettings;
  const [name, setName] = useState(ts.displayName);
  const [tpl, setTpl] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState('');
  return (
    <TeacherPage title="Pengaturan" description="Preferensi Ruang Guru, templat catatan, dan privasi.">
      <p role="status" className={msg ? 'rounded-xl bg-good-bg p-3 font-semibold text-good' : 'sr-only'}>{msg}</p>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Profil">
          <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) { updateTeacherSettings({ displayName: name.trim() }); setMsg('Nama tampilan disimpan.'); } }} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1"><label htmlFor="ts-n" className={labelCls}>Nama yang dilihat siswa</label><input id="ts-n" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></div>
            <Button type="submit" className="self-start">Simpan</Button>
          </form>
        </Panel>
        <Panel title="Penilaian">
          <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl bg-bg p-3">
            <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--primary)]" checked={ts.showGrades} onChange={(e) => { updateTeacherSettings({ showGrades: e.target.checked }); setMsg('Pengaturan nilai disimpan.'); }} />
            <span><span className="font-semibold">Tampilkan nilai angka kepada siswa</span><span className="block text-sm text-muted">Bawaan: tidak. Siswa selalu melihat catatan guru; nilai bukan satu-satunya ukuran perkembangan.</span></span>
          </label>
          <fieldset className="mt-4"><legend className={labelCls}>Pengaturan bawaan untuk tugas baru</legend>
            {DEF.map((d) => (
              <label key={d.key} className="flex min-h-[40px] items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={ts.defaultSettings[d.key]} onChange={(e) => updateTeacherSettings({ defaultSettings: { ...ts.defaultSettings, [d.key]: e.target.checked } })} />{d.label}</label>
            ))}</fieldset>
        </Panel>
      </div>
      <Panel title="Templat catatan">
        <ul className="flex flex-col gap-2">
          {ts.feedbackTemplates.map((t, i) => (
            <li key={i} className="flex items-center gap-2 rounded-xl bg-bg p-2 pl-3"><span className="flex-1">{t}</span><Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => updateTeacherSettings({ feedbackTemplates: ts.feedbackTemplates.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Hapus templat {i + 1}</span></Button></li>
          ))}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); if (tpl.trim()) { updateTeacherSettings({ feedbackTemplates: [...ts.feedbackTemplates, tpl.trim()] }); setTpl(''); } }} className="mt-3 flex flex-wrap items-end gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1"><label htmlFor="ts-t" className={labelCls}>Templat baru</label><input id="ts-t" value={tpl} onChange={(e) => setTpl(e.target.value)} className={inputCls} placeholder="Kamu sudah mencoba dengan berani…" /></div>
          <Button type="submit"><Plus className="h-4 w-4" aria-hidden="true" /> Tambah</Button>
        </form>
      </Panel>
      <Panel title="Privasi dan keamanan">
        <div className="flex flex-col gap-3 text-sm">
          <p className="flex gap-2"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><span><span className="font-semibold">Prototipe ini:</span> tidak ada server, akun, atau kata sandi. Data tersimpan di peramban perangkat ini. Siswa memakai nama samaran dan simbol. Jangan memasukkan nama lengkap, foto wajah, diagnosis, atau alamat.</span></p>
          <div>
            <p className="font-semibold">Rancangan untuk versi nyata</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
              <li>Autentikasi dan otorisasi berbasis peran di server: guru hanya mengakses kelasnya, siswa hanya tugas dan jawabannya sendiri.</li>
              <li>Akun anak dibuat dengan persetujuan orang tua/wali, mengikuti UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi dan kebijakan sekolah.</li>
              <li>Minimalisasi data: simpan hanya yang perlu untuk belajar; data kesehatan/disabilitas tidak disimpan di platform.</li>
              <li>Unggahan disimpan privat, dipindai, dan dihapus sesuai masa simpan yang disepakati.</li>
              <li>Log akses guru, enkripsi saat dikirim dan disimpan, serta hak orang tua untuk melihat dan menghapus data anak.</li>
            </ul>
          </div>
        </div>
      </Panel>
      <Panel title="Data demo">
        {!confirm ? <Button variant="soft" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" aria-hidden="true" /> Kembalikan data demo awal</Button> : (
          <div role="alertdialog" aria-labelledby="rs-t" className="flex flex-wrap items-center gap-3 rounded-xl bg-hint-bg p-3">
            <p id="rs-t" className="flex-1 font-semibold text-hint">Semua kelas, materi, tugas, dan jawaban buatan Anda di perangkat ini akan dihapus.</p>
            <Button onClick={() => { resetDemo(); setConfirm(false); setMsg('Data demo dikembalikan.'); }}>Ya, kembalikan</Button>
            <Button variant="soft" onClick={() => setConfirm(false)}>Batal</Button>
          </div>
        )}
        <Button variant="ghost" className="mt-3" onClick={() => { signOut(); navigate('masuk'); }}><LogOut className="h-4 w-4" aria-hidden="true" /> Keluar dari Ruang Guru</Button>
      </Panel>
    </TeacherPage>
  );
}
