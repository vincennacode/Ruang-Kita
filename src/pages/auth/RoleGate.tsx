import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { useLms } from '../../lms/LmsContext';
import { LinkButton } from '../../components/ui';
import type { Role } from '../../lms/types';

/**
 * Client-side role check for the prototype. In production the server must enforce this too:
 * a hidden page is not a security boundary.
 */
export function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const { session } = useLms();
  if (session.role === role && (role === 'guru' || session.studentId)) return <>{children}</>;
  return (
    <div className="rk-gutter">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-20 text-center">
        <Lock className="h-12 w-12 text-primary" aria-hidden="true" />
        <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none">{role === 'guru' ? 'Halaman ini untuk guru' : 'Halaman ini untuk siswa'}</h1>
        <p className="text-lg text-muted">{role === 'guru' ? 'Masuk sebagai guru untuk membuka Ruang Guru.' : 'Masuk sebagai siswa untuk melihat tugasmu.'}</p>
        <LinkButton to="masuk">Ke halaman Masuk</LinkButton>
      </div>
    </div>
  );
}
