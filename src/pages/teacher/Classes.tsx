import { useState, type FormEvent } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { Button } from '../../components/ui';
import { useLms } from '../../lms/LmsContext';
import { assignmentPairs } from '../../lms/stats';
import { href, navigate } from '../../router';
import { inputCls, labelCls, Panel, TeacherPage } from './TeacherLayout';

export default function Classes() {
  const { db, createClass } = useLms();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [err, setErr] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setErr('Isi nama kelas.'); document.getElementById('k-name')?.focus(); return; }
    const c = createClass(name.trim(), desc.trim());
    navigate(`guru-kelas-${c.id}`);
  };
  return (
    <TeacherPage title="Kelas Saya" description="Kelola kelas, siswa, materi, dan tugas per kelas." actions={!open && <Button onClick={() => setOpen(true)}><Plus className="h-5 w-5" aria-hidden="true" /> Buat kelas</Button>}>
      {open && (
        <Panel title="Kelas baru">
          <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1"><label htmlFor="k-name" className={labelCls}>Nama kelas</label>
              <input id="k-name" value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} className={inputCls} placeholder="Kelas 4 Embun" aria-describedby={err ? 'k-err' : undefined} aria-invalid={!!err} />
              {err && <p id="k-err" className="text-sm font-semibold text-hint">⚠ {err}</p>}</div>
            <div className="flex flex-col gap-1"><label htmlFor="k-desc" className={labelCls}>Deskripsi</label><input id="k-desc" value={desc} onChange={(e) => setDesc(e.target.value)} className={inputCls} /></div>
            <div className="flex gap-2 sm:col-span-2"><Button type="submit">Simpan kelas</Button><Button variant="soft" onClick={() => setOpen(false)}>Batal</Button></div>
          </form>
        </Panel>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {db.classes.map((c) => {
          const pairs = assignmentPairs(db, { classId: c.id });
          const done = pairs.filter((p) => p.status === 'dikumpulkan' || p.status === 'dinilai').length;
          return (
            <li key={c.id}>
              <a href={href(`guru-kelas-${c.id}`)} className="flex h-full flex-col gap-3 rounded-3xl border border-line bg-surface p-5 no-underline hover:border-primary">
                <span className="font-display text-xl font-semibold text-ink">{c.name}</span>
                <span className="text-muted">{c.description || 'Belum ada deskripsi.'}</span>
                <span className="flex flex-wrap gap-2 text-sm">
                  <span className="rounded-full bg-sky px-3 py-1 font-semibold text-ink">{c.studentIds.length} siswa</span>
                  <span className="rounded-full bg-bg px-3 py-1 text-ink">{db.materials.filter((m) => m.classIds.includes(c.id)).length} materi</span>
                  <span className="rounded-full bg-bg px-3 py-1 text-ink">{db.assignments.filter((a) => a.classIds.includes(c.id)).length} tugas</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true"><span className="block h-full bg-primary" style={{ width: `${pairs.length ? (done / pairs.length) * 100 : 0}%` }} /></span>
                  <span className="text-sm text-muted">{done}/{pairs.length} tugas terkumpul</span>
                  <ArrowRight className="h-5 w-5 text-primary" aria-hidden="true" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </TeacherPage>
  );
}
