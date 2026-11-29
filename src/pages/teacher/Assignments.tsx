import { useState } from 'react';
import { ClipboardCheck, Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, LinkButton } from '../../components/ui';
import { useLms } from '../../lms/LmsContext';
import { assignmentPairs } from '../../lms/stats';
import { PubPill } from '../../lms/components/StatusPill';
import { TYPE_INFO } from '../../lms/types';
import { fmtDate } from '../../lms/util';
import { href, navigate } from '../../router';
import { inputCls, labelCls, TeacherPage } from './TeacherLayout';

export default function Assignments() {
  const { db, deleteAssignment, duplicateAssignment } = useLms();
  const [cls, setCls] = useState('semua');
  const [st, setSt] = useState('semua');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const pairs = assignmentPairs(db, { includeInactive: true });
  const list = db.assignments.filter((a) => (cls === 'semua' || a.classIds.includes(cls)) && (st === 'semua' || a.status === st)).sort((x, y) => y.givenAt.localeCompare(x.givenAt));
  return (
    <TeacherPage title="Penugasan" description="Semua tugas untuk kelas Anda." actions={<LinkButton to="guru-tugas-baru"><Plus className="h-5 w-5" aria-hidden="true" /> Buat tugas</LinkButton>}>
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col gap-1"><label htmlFor="af-c" className={labelCls}>Kelas</label><select id="af-c" value={cls} onChange={(e) => setCls(e.target.value)} className={inputCls}><option value="semua">Semua kelas</option>{db.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="flex flex-col gap-1"><label htmlFor="af-s" className={labelCls}>Status</label><select id="af-s" value={st} onChange={(e) => setSt(e.target.value)} className={inputCls}><option value="semua">Semua</option><option value="aktif">Aktif</option><option value="draft">Draft</option><option value="ditutup">Ditutup</option></select></div>
      </div>
      <p role="status" className={msg ? 'rounded-xl bg-good-bg p-3 font-semibold text-good' : 'sr-only'}>{msg}</p>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[760px] text-left">
          <caption className="sr-only">Daftar tugas</caption>
          <thead className="bg-bg text-sm"><tr><th scope="col" className="p-3">Tugas</th><th scope="col" className="p-3">Kelas</th><th scope="col" className="p-3">Diberikan</th><th scope="col" className="p-3">Terkumpul</th><th scope="col" className="p-3">Status</th><th scope="col" className="p-3"><span className="sr-only">Aksi</span></th></tr></thead>
          <tbody>
            {list.map((a) => {
              const ps = pairs.filter((p) => p.a.id === a.id);
              const done = ps.filter((p) => p.status === 'dikumpulkan' || p.status === 'dinilai').length;
              return (
                <tr key={a.id} className="border-t border-line bg-surface align-top">
                  <th scope="row" className="p-3 font-normal"><a href={href(`guru-tugas-edit-${a.id}`)} className="font-semibold hover:text-primary hover:underline">{a.title}</a><span className="block text-sm text-muted"><span aria-hidden="true">{TYPE_INFO[a.content.type].symbol} </span>{TYPE_INFO[a.content.type].label}</span></th>
                  <td className="p-3 text-sm">{a.classIds.map((id) => db.classes.find((c) => c.id === id)?.name).join(', ')}</td>
                  <td className="p-3 text-sm">{fmtDate(a.givenAt)}{a.dueAt && <span className="block text-muted">tenggat {fmtDate(a.dueAt)}</span>}</td>
                  <td className="p-3 text-sm tabular-nums">{a.status === 'draft' ? '—' : `${done} / ${ps.length}`}</td>
                  <td className="p-3"><PubPill status={a.status} /></td>
                  <td className="p-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => navigate(`guru-tugas-edit-${a.id}`)}><Pencil className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Edit {a.title}</span></Button>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => navigate('guru-pengumpulan')}><ClipboardCheck className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Pengumpulan {a.title}</span></Button>
                      <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => { duplicateAssignment(a.id); setMsg(`Salinan ${a.title} dibuat sebagai draft.`); }}><Copy className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Duplikat {a.title}</span></Button>
                      {confirm === a.id ? (
                        <span className="flex items-center gap-1 text-sm font-semibold text-hint">Hapus beserta pengumpulannya?
                          <Button className="!min-h-[40px] !px-3" onClick={() => { deleteAssignment(a.id); setConfirm(null); setMsg(`${a.title} dihapus.`); }}>Ya</Button>
                          <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setConfirm(null)}>Batal</Button></span>
                      ) : <Button variant="soft" className="!min-h-[40px] !px-3" onClick={() => setConfirm(a.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Hapus {a.title}</span></Button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </TeacherPage>
  );
}
