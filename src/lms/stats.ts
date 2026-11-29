import type { Assignment, LmsDb, Student, Submission, SubmissionStatus } from './types';

export interface Pair { a: Assignment; s: Student; sub?: Submission; status: SubmissionStatus | 'belum' }

/** Every (active assignment, assigned student) pair with its current status. */
export function assignmentPairs(db: LmsDb, opts: { classId?: string; includeInactive?: boolean } = {}): Pair[] {
  const out: Pair[] = [];
  for (const a of db.assignments) {
    if (!opts.includeInactive && a.status !== 'aktif') continue;
    const classIds = opts.classId ? a.classIds.filter((c) => c === opts.classId) : a.classIds;
    const studentIds = new Set(db.classes.filter((c) => classIds.includes(c.id)).flatMap((c) => c.studentIds));
    for (const sid of studentIds) {
      const s = db.students.find((x) => x.id === sid);
      if (!s) continue;
      const sub = db.submissions.find((x) => x.assignmentId === a.id && x.studentId === sid);
      out.push({ a, s, sub, status: sub?.status ?? 'belum' });
    }
  }
  return out;
}

export function studentSummary(db: LmsDb, studentId: string) {
  const acts = db.activity.filter((x) => x.studentId === studentId);
  const st = db.students.find((s) => s.id === studentId)!;
  const pairs = assignmentPairs(db).filter((p) => p.s.id === studentId);
  return {
    materialsOpened: new Set(acts.filter((x) => x.kind === 'materi-dibuka').map((x) => x.ref)).size,
    activitiesDone: acts.filter((x) => x.kind === 'aktivitas-selesai').length,
    submitted: pairs.filter((p) => p.status === 'dikumpulkan' || p.status === 'dinilai').length,
    assigned: pairs.length,
    lastActive: acts.map((x) => x.at).sort().pop(),
    student: st,
    pairs,
    acts,
  };
}
