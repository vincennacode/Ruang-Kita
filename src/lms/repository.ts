import type { LmsDb } from './types';
import { seedDb } from './seed';

/**
 * Storage boundary. The UI only talks to LmsContext, which talks to a repository.
 * Swap LocalLmsRepository for an HTTP implementation to connect a real backend
 * (with server-side role checks: teachers see their classes only, students see their own work only).
 */
export interface LmsRepository {
  load(): LmsDb;
  save(db: LmsDb): { ok: true } | { ok: false; error: string };
  reset(): LmsDb;
}

const KEY = 'ruangkita.lms.v1';

export const LocalLmsRepository: LmsRepository = {
  load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const db = JSON.parse(raw) as LmsDb;
        if (db.version === 1) return db;
      }
    } catch { /* fall through to seed */ }
    return seedDb();
  },
  save(db) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(db));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Penyimpanan di perangkat ini penuh atau tidak tersedia. Perubahan hanya bertahan sampai halaman ditutup. Coba hapus file lampiran yang besar.' };
    }
  },
  reset() {
    try { window.localStorage.removeItem(KEY); } catch { /* ignore */ }
    return seedDb();
  },
};

const SESSION_KEY = 'ruangkita.session.v1';
export interface Session { role: 'siswa' | 'guru' | null; studentId: string | null }
export const sessionStore = {
  load(): Session {
    try { const r = window.localStorage.getItem(SESSION_KEY); if (r) return JSON.parse(r); } catch { /* ignore */ }
    return { role: null, studentId: null };
  },
  save(s: Session) { try { window.localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch { /* ignore */ } },
};
