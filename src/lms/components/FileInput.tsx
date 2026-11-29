import { useId, useState } from 'react';
import { FileUp, Paperclip, X } from 'lucide-react';
import type { StoredFile } from '../types';

export interface FileRule { mime: string[]; ext: string; maxMb: number; label: string }

const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`);

/**
 * File picker with type and size validation. Files are read into a data URL and kept in this
 * browser only (prototype). A real backend should scan uploads and store them privately.
 */
export function FileInput({ label, rule, value, onChange, hint }: { label: string; rule: FileRule; value?: StoredFile; onChange: (f: StoredFile | undefined) => void; hint?: string }) {
  const id = useId();
  const [error, setError] = useState('');

  const pick = (file?: File) => {
    setError('');
    if (!file) return;
    const okType = rule.mime.includes(file.type) || rule.ext.split(',').some((e) => file.name.toLowerCase().endsWith(e));
    if (!okType) { setError(`Jenis file belum sesuai. Yang boleh: ${rule.label}.`); return; }
    if (file.size > rule.maxMb * 1024 * 1024) { setError(`File terlalu besar (${fmtSize(file.size)}). Batasnya ${String(rule.maxMb).replace('.', ',')} MB. Coba kecilkan foto atau pilih file lain.`); return; }
    const reader = new FileReader();
    reader.onload = () => onChange({ name: file.name, type: file.type, size: file.size, dataUrl: String(reader.result) });
    reader.onerror = () => setError('File tidak bisa dibaca. Coba pilih lagi.');
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">{label}</label>
      <p id={`${id}-hint`} className="text-sm text-muted">{hint ?? `Boleh: ${rule.label}. Maksimal ${String(rule.maxMb).replace('.', ',')} MB.`}</p>
      {value ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-good bg-good-bg p-3">
          {value.type.startsWith('image/') && value.dataUrl ? <img src={value.dataUrl} alt="" className="h-16 w-16 rounded-xl object-cover" /> : <Paperclip className="h-6 w-6 text-good" aria-hidden="true" />}
          <span className="min-w-0 flex-1 break-all font-semibold text-ink">{value.name} <span className="font-normal text-muted">({fmtSize(value.size)})</span></span>
          <button type="button" onClick={() => onChange(undefined)} className="rk-outline inline-flex min-h-[44px] items-center gap-1 rounded-full border-2 border-line bg-surface px-4 font-semibold">
            <X className="h-4 w-4" aria-hidden="true" /> Hapus file
          </button>
        </div>
      ) : (
        <label htmlFor={id} className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-[3px] border-dashed border-primary bg-surface p-4 text-center font-semibold text-primary has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)]">
          <FileUp className="h-8 w-8" aria-hidden="true" /> Pilih file
          <input id={id} type="file" accept={rule.ext} className="sr-only" aria-describedby={`${id}-hint${error ? ` ${id}-err` : ''}`} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      )}
      {error && <p id={`${id}-err`} role="alert" className="font-semibold text-hint">⚠ {error}</p>}
    </div>
  );
}

export function FileLink({ file }: { file: StoredFile }) {
  const href = file.dataUrl ?? file.url;
  if (file.type.startsWith('image/') && href) return <figure><img src={href} alt={`Lampiran: ${file.name}`} className="max-h-64 rounded-2xl border border-line" /><figcaption className="text-sm text-muted">{file.name}</figcaption></figure>;
  if (file.type.startsWith('audio/') && href) return <figure><audio controls src={href} className="w-full" /><figcaption className="text-sm text-muted">{file.name}</figcaption></figure>;
  return href ? <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-primary underline"><Paperclip className="h-4 w-4" aria-hidden="true" />{file.name} ({fmtSize(file.size)})</a> : <span>{file.name}</span>;
}
