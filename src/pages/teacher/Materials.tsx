import { useState } from 'react';
import { Copy, Eye, ListPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, LinkButton } from '../../components/ui';
import { useLms } from '../../lms/LmsContext';
import { PubPill } from '../../lms/components/StatusPill';
import { LMS_CATEGORIES } from '../../lms/types';
import { fmtDate } from '../../lms/util';
import { href, navigate } from '../../router';
import { inputCls, labelCls, TeacherPage } from './TeacherLayout';

export default function Materials() {
  const { db, saveMaterial, deleteMaterial, duplicateMaterial, setTaskPrefill } = useLms();
  const [cls, setCls] = useState('semua');
  const [st, setSt] = useState('semua');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const list = db.materials.filter((m) => (cls === 'semua' || m.classIds.includes(cls)) && (st === 'semua' || m.status === st)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <TeacherPage title="Materi Pembelajaran" description="Materi buatan Anda untuk kelas. Siswa hanya melihat materi berstatus Terbit." actions={<LinkButton to="guru-materi-baru"><Plus className="h-5 w-5" aria-hidden="true" /> Buat materi</LinkButton>}>
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col gap-1"><label htmlFor="mf-c" className={labelCls}>Kelas</label><select id="mf-c" value={cls} onChange={(e) => setCls(e.target.value)} className={inputCls}><option value="semua">Semua kelas</option>{db.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="flex flex-col gap-1"><label htmlFor="mf-s" className={labelCls}>Status</label><select id="mf-s" value={st} onChange={(e) => setSt(e.target.value)} className={inputCls}><option value="semua">Semua</option><option value="terbit">Terbit</option><option value="draft">Draft</option></select></div>
      </div>
      <p role="status" className={msg ? 'rounded-xl bg-good-bg p-3 font-semibold text-good' : 'sr-only'}>{msg}</p>
      {list.length === 0 ? <p className="rounded-2xl border-2 border-dashed border-line p-6 text-muted">Belum ada materi yang cocok dengan saringan.</p> : (
        <ul className="flex flex-col gap-3">
          {list.map((m) => (
            <li key={m.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 md:flex-row md:items-center">
              <span className="text-3xl" aria-hidden="true">{LMS_CATEGORIES.find((c) => c.id === m.category)?.symbol}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><a href={href(`guru-materi-edit-${m.id}`)} className="font-display text-lg font-semibold hover:text-primary hover:underline">{m.title}</a><PubPill status={m.status} /></div>
                <p className="text-sm text-muted">{LMS_CATEGORIES.find((c) => c.id === m.category)?.label} · {m.blocks.length} blok · {m.classIds.map((id) => db.classes.find((c) => c.id === id)?.name).filter(Boolean).join(', ') || 'belum ada kelas'} · diperbarui {fmtDate(m.updatedAt)}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => navigate(`guru-materi-edit-${m.id}`)}><Pencil className="h-4 w-4" aria-hidden="true" /> Edit<span className="sr-only"> {m.title}</span></Button>
                <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => navigate(`guru-materi-lihat-${m.id}`)}><Eye className="h-4 w-4" aria-hidden="true" /> Pratinjau<span className="sr-only"> {m.title}</span></Button>
                <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => { saveMaterial({ ...m, status: m.status === 'terbit' ? 'draft' : 'terbit' }); setMsg(`${m.title} ${m.status === 'terbit' ? 'dijadikan draft' : 'diterbitkan'}.`); }}>{m.status === 'terbit' ? 'Jadikan draft' : 'Terbitkan'}</Button>
                <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => { setTaskPrefill(m.id); navigate('guru-tugas-baru'); }}><ListPlus className="h-4 w-4" aria-hidden="true" /> Buat tugas</Button>
                <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => { duplicateMaterial(m.id); setMsg(`Salinan ${m.title} dibuat sebagai draft.`); }}><Copy className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Duplikat {m.title}</span></Button>
                {confirm === m.id ? (
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-hint">Hapus?
                    <Button className="!min-h-[40px] !px-3" onClick={() => { deleteMaterial(m.id); setConfirm(null); setMsg(`${m.title} dihapus.`); }}>Ya</Button>
                    <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setConfirm(null)}>Batal</Button></span>
                ) : <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setConfirm(m.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Hapus {m.title}</span></Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </TeacherPage>
  );
}
