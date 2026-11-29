import { useState, type FormEvent } from 'react';
import { Copy, KeyRound, Pencil, RefreshCw, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { Button, LinkButton } from '../../components/ui';
import { useLms } from '../../lms/LmsContext';
import { assignmentPairs, studentSummary } from '../../lms/stats';
import { PubPill, StatusPill } from '../../lms/components/StatusPill';
import { TYPE_INFO } from '../../lms/types';
import { fmtDateTime } from '../../lms/util';
import { href } from '../../router';
import { inputCls, labelCls, Panel, TeacherPage } from './TeacherLayout';

const AVATARS = ['🌟', '☁️', '💧', '🌈', '🌻', '🐢', '🦋', '🍀', '🌙', '⛵', '🎈', '🐳'];
const TABS = ['Siswa', 'Materi', 'Tugas', 'Progres'] as const;

export default function ClassDetail({ id }: { id: string }) {
  const { db, updateClass, regenerateJoinCode, addStudent, removeStudent, saveMaterial } = useLms();
  const c = db.classes.find((x) => x.id === id);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Siswa');
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(c?.name ?? '');
  const [desc, setDesc] = useState(c?.description ?? '');
  const [pseudo, setPseudo] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[4]);
  const [err, setErr] = useState('');
  const [created, setCreated] = useState<{ name: string; code: string } | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  if (!c) return <TeacherPage title="Kelas tidak ditemukan"><a href={href('guru-kelas')} className="font-semibold text-primary underline">Kembali ke Kelas Saya</a></TeacherPage>;

  const students = db.students.filter((s) => c.studentIds.includes(s.id));
  const add = (e: FormEvent) => {
    e.preventDefault();
    const p = pseudo.trim();
    if (!p) { setErr('Isi nama samaran.'); return; }
    if (p.split(/\s+/).length > 2 || p.length > 20) { setErr('Gunakan nama samaran pendek (1–2 kata), bukan nama lengkap.'); return; }
    const s = addStudent(c.id, p, avatar);
    setCreated({ name: s.pseudonym, code: s.accessCode }); setPseudo(''); setErr('');
  };
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); setStatus('Disalin.'); } catch { setStatus(`Salin manual: ${t}`); } };

  return (
    <TeacherPage title={c.name} description={c.description} actions={<><Button variant="soft" onClick={() => setEditing(!editing)} aria-expanded={editing}><Pencil className="h-5 w-5" aria-hidden="true" /> Ubah kelas</Button><LinkButton to="guru-kelas" variant="ghost">Semua kelas</LinkButton></>}>
      {editing && (
        <Panel title="Ubah nama dan deskripsi">
          <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; updateClass(c.id, { name: name.trim(), description: desc.trim() }); setEditing(false); setStatus('Kelas diperbarui.'); }} className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1"><label htmlFor="ce-n" className={labelCls}>Nama kelas</label><input id="ce-n" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></div>
            <div className="flex flex-col gap-1"><label htmlFor="ce-d" className={labelCls}>Deskripsi</label><input id="ce-d" value={desc} onChange={(e) => setDesc(e.target.value)} className={inputCls} /></div>
            <div className="flex gap-2"><Button type="submit">Simpan</Button><Button variant="soft" onClick={() => setEditing(false)}>Batal</Button></div>
          </form>
        </Panel>
      )}
      <p className="sr-only" aria-live="polite">{status}</p>

      <div role="tablist" aria-label="Bagian kelas" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`rk-outline rounded-full border-2 px-5 py-2 font-semibold ${tab === t ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface'}`}>{t}</button>
        ))}
      </div>

      {tab === 'Siswa' && (
        <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
          <Panel title={`Daftar siswa (${students.length})`}>
            <ul className="divide-y divide-line">
              {students.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="text-3xl" aria-hidden="true">{s.avatar}</span>
                  <div className="min-w-0 flex-1"><p className="font-semibold">{s.pseudonym}</p><p className="text-sm text-muted">Kode siswa: <span className="font-mono">{s.accessCode}</span></p></div>
                  <a href={href(`guru-progres-${s.id}`)} className="text-sm font-semibold text-primary underline">Progres</a>
                  {confirmRemove === s.id ? (
                    <span className="flex items-center gap-2 text-sm font-semibold text-hint">Keluarkan dari kelas?
                      <Button className="!min-h-[40px] !px-3" onClick={() => { removeStudent(c.id, s.id); setConfirmRemove(null); setStatus(`${s.pseudonym} dikeluarkan dari kelas.`); }}>Ya</Button>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setConfirmRemove(null)}>Batal</Button></span>
                  ) : <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setConfirmRemove(s.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Keluarkan {s.pseudonym}</span></Button>}
                </li>
              ))}
            </ul>
          </Panel>
          <div className="flex flex-col gap-6">
            <Panel title="Tambah siswa">
              <form onSubmit={add} noValidate className="flex flex-col gap-3">
                <div className="flex flex-col gap-1"><label htmlFor="st-p" className={labelCls}>Nama samaran</label>
                  <input id="st-p" value={pseudo} onChange={(e) => { setPseudo(e.target.value); setErr(''); }} className={inputCls} placeholder="mis. Pelangi" aria-describedby="st-p-h" aria-invalid={!!err} />
                  <p id="st-p-h" className="text-xs text-muted">Jangan gunakan nama lengkap, tanggal lahir, atau diagnosis.</p>
                  {err && <p role="alert" className="text-sm font-semibold text-hint">⚠ {err}</p>}</div>
                <fieldset><legend className={labelCls}>Simbol</legend>
                  <div className="mt-1 flex flex-wrap gap-1.5">{AVATARS.map((a) => (
                    <label key={a} className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border-2 text-2xl has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${avatar === a ? 'border-primary bg-sky' : 'border-line'}`}>
                      <input type="radio" name="avatar" className="sr-only" checked={avatar === a} onChange={() => setAvatar(a)} /><span aria-hidden="true">{a}</span><span className="sr-only">Simbol {a}</span></label>
                  ))}</div></fieldset>
                <Button type="submit" className="self-start"><UserPlus className="h-5 w-5" aria-hidden="true" /> Tambah siswa</Button>
              </form>
              {created && <p role="status" className="mt-3 rounded-xl bg-good-bg p-3 text-good"><span className="font-semibold">{created.name}</span> ditambahkan. Kode siswa: <span className="font-mono font-bold">{created.code}</span>. Berikan kode ini kepada orang tua/wali secara pribadi.</p>}
            </Panel>
            <Panel title="Kode kelas">
              <p className="flex items-center gap-2 font-mono text-2xl font-bold"><KeyRound className="h-6 w-6 text-primary" aria-hidden="true" />{c.joinCode}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="soft" onClick={() => copy(c.joinCode)}><Copy className="h-4 w-4" aria-hidden="true" /> Salin</Button>
                <Button variant="soft" onClick={() => { regenerateJoinCode(c.id); setStatus('Kode kelas baru dibuat.'); }}><RefreshCw className="h-4 w-4" aria-hidden="true" /> Buat kode baru</Button>
              </div>
              <p className="mt-3 flex gap-2 text-sm text-muted"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /> Siswa masuk dengan kode kelas + kode siswa. Buat kode baru jika kode tersebar. Pada versi nyata, akun anak dibuat setelah ada persetujuan orang tua/wali.</p>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'Materi' && (
        <Panel title="Materi kelas" action={<LinkButton to="guru-materi-baru" variant="soft">Buat materi</LinkButton>}>
          <ul className="divide-y divide-line">
            {db.materials.map((m) => {
              const on = m.classIds.includes(c.id);
              return (
                <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
                  <label className="flex min-h-[44px] flex-1 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={on}
                      onChange={() => { saveMaterial({ ...m, classIds: on ? m.classIds.filter((x) => x !== c.id) : [...m.classIds, c.id] }); setStatus(`${m.title} ${on ? 'dilepas dari' : 'ditambahkan ke'} kelas.`); }} />
                    <span className="font-semibold">{m.title}</span>
                  </label>
                  <PubPill status={m.status} />
                  <a href={href(`guru-materi-edit-${m.id}`)} className="text-sm font-semibold text-primary underline">Edit</a>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-sm text-muted">Centang untuk membagikan materi ke kelas ini. Hanya materi berstatus Terbit yang terlihat siswa.</p>
        </Panel>
      )}

      {tab === 'Tugas' && (
        <Panel title="Tugas kelas" action={<LinkButton to="guru-tugas-baru" variant="soft">Buat tugas</LinkButton>}>
          <ul className="divide-y divide-line">
            {db.assignments.filter((a) => a.classIds.includes(c.id)).map((a) => {
              const ps = assignmentPairs(db, { classId: c.id, includeInactive: true }).filter((p) => p.a.id === a.id);
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span aria-hidden="true" className="text-2xl">{TYPE_INFO[a.content.type].symbol}</span>
                  <a href={href(`guru-tugas-edit-${a.id}`)} className="min-w-0 flex-1 font-semibold hover:text-primary hover:underline">{a.title}</a>
                  <PubPill status={a.status} />
                  <span className="text-sm text-muted">{ps.filter((p) => p.status === 'dikumpulkan' || p.status === 'dinilai').length}/{ps.length} terkumpul</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      {tab === 'Progres' && (
        <Panel title="Progres kelas">
          <p className="mb-4 text-sm text-muted">Diurutkan menurut nama, bukan peringkat. Setiap siswa dilihat dari perkembangannya sendiri.</p>
          <ul className="grid gap-3 md:grid-cols-2">
            {[...students].sort((x, y) => x.pseudonym.localeCompare(y.pseudonym)).map((s) => {
              const sum = studentSummary(db, s.id);
              const statuses = sum.pairs.filter((p) => p.a.classIds.includes(c.id));
              return (
                <li key={s.id} className="rounded-2xl border border-line p-4">
                  <div className="flex items-center gap-2"><span className="text-2xl" aria-hidden="true">{s.avatar}</span><a href={href(`guru-progres-${s.id}`)} className="font-semibold hover:underline">{s.pseudonym}</a><span className="ml-auto text-xs text-muted">{sum.lastActive ? `aktif ${fmtDateTime(sum.lastActive)}` : 'belum ada aktivitas'}</span></div>
                  <ul className="mt-2 flex flex-col gap-1.5">{statuses.map((p) => <li key={p.a.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{p.a.title}</span><StatusPill status={p.status} /></li>)}</ul>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </TeacherPage>
  );
}
