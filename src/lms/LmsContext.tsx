import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LocalLmsRepository, sessionStore, type Session } from './repository';
import { autoScore } from './grading';
import type { ActivityKind, Answers, Assignment, ClassRoom, LmsDb, LmsMaterial, Student, Submission, SubmissionStatus, TeacherSettings } from './types';
import { makeCode, nowIso, uid } from './util';

const repo = LocalLmsRepository;

interface Ctx {
  db: LmsDb;
  session: Session;
  saveError: string | null;
  me: Student | null;
  // session (demo only, no real authentication)
  signInStudent: (id: string) => void;
  signInWithCode: (classCode: string, accessCode: string) => { ok: true } | { ok: false; error: string };
  signInTeacher: () => void;
  signOut: () => void;
  // classes
  createClass: (name: string, description: string) => ClassRoom;
  updateClass: (id: string, patch: Partial<Pick<ClassRoom, 'name' | 'description'>>) => void;
  regenerateJoinCode: (id: string) => void;
  addStudent: (classId: string, pseudonym: string, avatar: string) => Student;
  removeStudent: (classId: string, studentId: string) => void;
  // materials
  saveMaterial: (m: LmsMaterial) => void;
  deleteMaterial: (id: string) => void;
  duplicateMaterial: (id: string) => string;
  // assignments
  saveAssignment: (a: Assignment) => void;
  deleteAssignment: (id: string) => void;
  duplicateAssignment: (id: string) => string;
  // submissions
  submissionFor: (assignmentId: string, studentId: string) => Submission | undefined;
  saveProgress: (assignmentId: string, answers: Answers) => void;
  submit: (assignmentId: string, answers: Answers) => Submission | undefined;
  retry: (assignmentId: string) => void;
  grade: (submissionId: string, patch: { feedback: string; grade: number | null; status: Extract<SubmissionStatus, 'dinilai' | 'perlu-perbaikan'> }) => void;
  // misc
  log: (kind: ActivityKind, ref: string, label: string) => void;
  updateTeacherSettings: (patch: Partial<TeacherSettings>) => void;
  resetDemo: () => void;
  /** Carries a material id from Bank Materi into the assignment builder. */
  taskPrefill: string | null;
  setTaskPrefill: (id: string | null) => void;
}

const C = createContext<Ctx | null>(null);

export function LmsProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<LmsDb>(() => repo.load());
  const [session, setSession] = useState<Session>(() => sessionStore.load());
  const [saveError, setSaveError] = useState<string | null>(null);
  const [taskPrefill, setTaskPrefill] = useState<string | null>(null);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  useEffect(() => { const r = repo.save(db); setSaveError(r.ok ? null : r.error); }, [db]);
  useEffect(() => sessionStore.save(session), [session]);

  const update = useCallback((fn: (d: LmsDb) => LmsDb) => setDb((d) => fn(d)), []);
  const me = session.role === 'siswa' ? db.students.find((s) => s.id === session.studentId) ?? null : null;

  const logFor = useCallback((studentId: string, kind: ActivityKind, ref: string, label: string) =>
    update((d) => ({ ...d, activity: [...d.activity, { id: uid('a'), studentId, kind, ref, label, at: nowIso() }].slice(-2000) })), [update]);

  // Activities finished anywhere in Ruang Kita are logged for the signed-in student.
  useEffect(() => {
    const onActivity = (e: Event) => {
      const { id, label } = (e as CustomEvent<{ id: string; label: string }>).detail;
      const s = sessionRef.current;
      if (s.role === 'siswa' && s.studentId) logFor(s.studentId, id.startsWith('materi:') ? 'materi-dibuka' : 'aktivitas-selesai', id, label);
    };
    window.addEventListener('rk:activity', onActivity);
    return () => window.removeEventListener('rk:activity', onActivity);
  }, [logFor]);

  const value = useMemo<Ctx>(() => {
    const submissionFor = (assignmentId: string, studentId: string) => db.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);
    const upsert = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]);
    const label = (assignmentId: string) => db.assignments.find((a) => a.id === assignmentId)?.title ?? assignmentId;

    return {
      db, session, saveError, me,
      signInStudent: (id) => setSession({ role: 'siswa', studentId: id }),
      signInWithCode: (classCode, accessCode) => {
        const cls = db.classes.find((c) => c.joinCode.toUpperCase() === classCode.trim().toUpperCase());
        if (!cls) return { ok: false, error: 'Kode kelas tidak ditemukan. Periksa lagi bersama guru atau pendamping.' };
        const st = db.students.find((s) => cls.studentIds.includes(s.id) && s.accessCode.toUpperCase() === accessCode.trim().toUpperCase());
        if (!st) return { ok: false, error: 'Kode siswa belum cocok dengan kelas ini. Minta bantuan guru atau pendamping.' };
        setSession({ role: 'siswa', studentId: st.id });
        return { ok: true };
      },
      signInTeacher: () => setSession({ role: 'guru', studentId: null }),
      signOut: () => setSession({ role: null, studentId: null }),

      createClass: (name, description) => {
        const c: ClassRoom = { id: uid('k'), name, description, joinCode: `${makeCode(3)}-${makeCode(3)}`, teacherId: db.teacher.id, studentIds: [], createdAt: nowIso() };
        update((d) => ({ ...d, classes: [...d.classes, c] }));
        return c;
      },
      updateClass: (id, patch) => update((d) => ({ ...d, classes: d.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      regenerateJoinCode: (id) => update((d) => ({ ...d, classes: d.classes.map((c) => (c.id === id ? { ...c, joinCode: `${makeCode(3)}-${makeCode(3)}` } : c)) })),
      addStudent: (classId, pseudonym, avatar) => {
        const s: Student = { id: uid('s'), pseudonym, avatar, accessCode: makeCode(6), classIds: [classId] };
        update((d) => ({ ...d, students: [...d.students, s], classes: d.classes.map((c) => (c.id === classId ? { ...c, studentIds: [...c.studentIds, s.id] } : c)) }));
        return s;
      },
      removeStudent: (classId, studentId) => update((d) => ({
        ...d,
        classes: d.classes.map((c) => (c.id === classId ? { ...c, studentIds: c.studentIds.filter((x) => x !== studentId) } : c)),
        students: d.students.map((s) => (s.id === studentId ? { ...s, classIds: s.classIds.filter((x) => x !== classId) } : s)),
      })),

      saveMaterial: (m) => update((d) => ({ ...d, materials: upsert(d.materials, { ...m, updatedAt: nowIso() }) })),
      deleteMaterial: (id) => update((d) => ({ ...d, materials: d.materials.filter((m) => m.id !== id), assignments: d.assignments.map((a) => (a.materialId === id ? { ...a, materialId: undefined } : a)) })),
      duplicateMaterial: (id) => {
        const src = db.materials.find((m) => m.id === id);
        const nid = uid('m');
        if (src) update((d) => ({ ...d, materials: [...d.materials, { ...src, id: nid, title: `${src.title} (salinan)`, status: 'draft', sourceId: src.id, createdAt: nowIso(), updatedAt: nowIso(), blocks: src.blocks.map((b) => ({ ...b, id: uid('b') })) }] }));
        return nid;
      },

      saveAssignment: (a) => update((d) => ({ ...d, assignments: upsert(d.assignments, { ...a, updatedAt: nowIso() }) })),
      deleteAssignment: (id) => update((d) => ({ ...d, assignments: d.assignments.filter((a) => a.id !== id), submissions: d.submissions.filter((s) => s.assignmentId !== id) })),
      duplicateAssignment: (id) => {
        const src = db.assignments.find((a) => a.id === id);
        const nid = uid('t');
        if (src) update((d) => ({ ...d, assignments: [...d.assignments, { ...src, id: nid, title: `${src.title} (salinan)`, status: 'draft', createdAt: nowIso(), updatedAt: nowIso() }] }));
        return nid;
      },

      submissionFor,
      saveProgress: (assignmentId, answers) => {
        const sid = session.studentId;
        if (session.role !== 'siswa' || !sid) return;
        update((d) => {
          const ex = d.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === sid);
          if (ex && ex.status !== 'sedang' && ex.status !== 'perlu-perbaikan') return d;
          const sub: Submission = ex
            ? { ...ex, answers, status: 'sedang', updatedAt: nowIso() }
            : { id: uid('sub'), assignmentId, studentId: sid, status: 'sedang', answers, attempt: 1, startedAt: nowIso(), updatedAt: nowIso() };
          const activity = ex ? d.activity : [...d.activity, { id: uid('a'), studentId: sid, kind: 'tugas-dimulai' as const, ref: assignmentId, label: label(assignmentId), at: nowIso() }];
          return { ...d, submissions: upsert(d.submissions, sub), activity };
        });
      },
      submit: (assignmentId, answers) => {
        const sid = session.studentId;
        const a = db.assignments.find((x) => x.id === assignmentId);
        if (session.role !== 'siswa' || !sid || !a) return undefined;
        const ex = submissionFor(assignmentId, sid);
        const sub: Submission = {
          ...(ex ?? { id: uid('sub'), assignmentId, studentId: sid, attempt: 1, startedAt: nowIso() }),
          answers, status: 'dikumpulkan', updatedAt: nowIso(), submittedAt: nowIso(), auto: autoScore(a, answers),
          feedback: undefined, grade: undefined, gradedAt: undefined,
          history: ex?.history,
        } as Submission;
        update((d) => ({ ...d, submissions: upsert(d.submissions, sub), activity: [...d.activity, { id: uid('a'), studentId: sid, kind: 'tugas-dikumpulkan', ref: assignmentId, label: a.title, at: nowIso() }] }));
        return sub;
      },
      retry: (assignmentId) => {
        const sid = session.studentId;
        if (!sid) return;
        update((d) => ({
          ...d,
          submissions: d.submissions.map((s) => (s.assignmentId === assignmentId && s.studentId === sid
            ? { ...s, status: 'sedang', attempt: s.attempt + 1, answers: {}, updatedAt: nowIso(), history: [...(s.history ?? []), { attempt: s.attempt, submittedAt: s.submittedAt, auto: s.auto, feedback: s.feedback, grade: s.grade }], submittedAt: undefined, auto: undefined }
            : s)),
        }));
      },
      grade: (submissionId, patch) => update((d) => {
        const s = d.submissions.find((x) => x.id === submissionId);
        if (!s) return d;
        return {
          ...d,
          submissions: d.submissions.map((x) => (x.id === submissionId ? { ...x, ...patch, gradedAt: nowIso() } : x)),
          activity: [...d.activity, { id: uid('a'), studentId: s.studentId, kind: 'feedback-diterima', ref: s.assignmentId, label: label(s.assignmentId), at: nowIso() }],
        };
      }),

      log: (kind, ref, lbl) => { if (session.role === 'siswa' && session.studentId) logFor(session.studentId, kind, ref, lbl); },
      updateTeacherSettings: (patch) => update((d) => ({ ...d, teacherSettings: { ...d.teacherSettings, ...patch }, teacher: patch.displayName ? { ...d.teacher, displayName: patch.displayName } : d.teacher })),
      resetDemo: () => { setDb(repo.reset()); },
      taskPrefill, setTaskPrefill,
    };
  }, [db, session, saveError, me, update, logFor, taskPrefill]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useLms() {
  const c = useContext(C);
  if (!c) throw new Error('useLms must be used inside LmsProvider');
  return c;
}

/** Assignments visible to a student: active and assigned to one of their classes. */
export function studentAssignments(db: LmsDb, student: Student) {
  return db.assignments.filter((a) => a.status === 'aktif' && a.classIds.some((c) => student.classIds.includes(c)));
}

export function studentMaterials(db: LmsDb, student: Student) {
  return db.materials.filter((m) => m.status === 'terbit' && m.classIds.some((c) => student.classIds.includes(c)));
}
