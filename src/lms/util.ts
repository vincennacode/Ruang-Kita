export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const nowIso = () => new Date().toISOString();
export const daysFromNow = (d: number, hour = 9) => { const t = new Date(); t.setDate(t.getDate() + d); t.setHours(hour, 0, 0, 0); return t.toISOString(); };
export const dateOnly = (iso: string) => iso.slice(0, 10);
export const todayDate = () => dateOnly(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString());

const dFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const dtFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const fmtDate = (iso?: string) => (iso ? dFmt.format(new Date(iso.length === 10 ? iso + 'T00:00:00' : iso)) : '');
export const fmtDateTime = (iso?: string) => (iso ? dtFmt.format(new Date(iso)) : '');

/** Simple, readable code without look-alike characters (no 0/O, 1/I). */
export function makeCode(len = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  const buf = new Uint32Array(len);
  crypto.getRandomValues(buf);
  for (let i = 0; i < len; i++) s += chars[buf[i] % chars.length];
  return s;
}
