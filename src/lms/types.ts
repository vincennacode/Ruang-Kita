/**
 * LMS data model for Ruang Guru and the assignment system.
 * Privacy by design: students are identified by a pseudonym + avatar only. No real names,
 * birth dates, photos, diagnoses or contact details are stored.
 */
import type { Difficulty } from '../data/types';
import type { Op } from '../lib/math';

export type Role = 'siswa' | 'guru';
export type ID = string;
export type ISODate = string;

export interface Teacher { id: ID; displayName: string }

export interface Student {
  id: ID;
  pseudonym: string; // e.g. "Bintang"
  avatar: string; // emoji
  accessCode: string; // demo sign-in code, would be replaced by a real auth flow
  classIds: ID[];
}

export interface ClassRoom {
  id: ID;
  name: string;
  description: string;
  joinCode: string;
  teacherId: ID;
  studentIds: ID[];
  createdAt: ISODate;
}

export type LmsCategory = 'literasi' | 'numerasi' | 'kalibataku' | 'lingkungan' | 'komunikasi' | 'keterampilan' | 'umum';
export const LMS_CATEGORIES: { id: LmsCategory; label: string; symbol: string }[] = [
  { id: 'literasi', label: 'Literasi', symbol: '🔤' },
  { id: 'numerasi', label: 'Numerasi', symbol: '🔢' },
  { id: 'kalibataku', label: 'Kalibataku', symbol: '🧮' },
  { id: 'lingkungan', label: 'Lingkungan', symbol: '🏡' },
  { id: 'komunikasi', label: 'Komunikasi', symbol: '💬' },
  { id: 'keterampilan', label: 'Keterampilan hidup', symbol: '🧼' },
  { id: 'umum', label: 'Materi umum', symbol: '📘' },
];

/** Stored file. Prototype keeps small files as data URLs in this browser only. */
export interface StoredFile { name: string; type: string; size: number; dataUrl?: string; url?: string }

/** Block-based content. */
export type Block =
  | { id: ID; kind: 'heading'; text: string }
  | { id: ID; kind: 'paragraph'; text: string }
  | { id: ID; kind: 'instruction'; text: string }
  | { id: ID; kind: 'image'; src: string; alt: string; caption?: string }
  | { id: ID; kind: 'video'; url: string; title: string; captionsUrl?: string; transcript: string }
  | { id: ID; kind: 'audio'; src: string; transcript: string }
  | { id: ID; kind: 'visual'; symbols: string; caption: string }
  | { id: ID; kind: 'question'; prompt: string; options: string[]; answer: number; feedback: string }
  | { id: ID; kind: 'file'; file: StoredFile; description: string };
export type BlockKind = Block['kind'];

export type PublishStatus = 'draft' | 'terbit';

export interface LmsMaterial {
  id: ID;
  title: string;
  description: string;
  category: LmsCategory;
  classIds: ID[];
  level: Difficulty;
  objectives: string[];
  blocks: Block[];
  tags: string[];
  status: PublishStatus;
  authorId: ID;
  createdAt: ISODate;
  updatedAt: ISODate;
  /** Set when duplicated from another material (reuse from Bank Materi). */
  sourceId?: ID;
}

export type AssignmentType = 'pilihan-ganda' | 'jawaban-singkat' | 'mencocokkan' | 'kalibataku' | 'gambar' | 'upload' | 'interaktif' | 'kartu-komunikasi';

export interface McQuestion { id: ID; prompt: string; symbol?: string; options: { id: ID; text: string }[]; correctId: ID; feedback: string }
export interface ShortQuestion { id: ID; prompt: string; example: string; rubric: string }
export interface MatchPair { id: ID; left: string; right: string }
export interface MathProblem { id: ID; a: number; b: number; op: Op }
export interface PictureItem { id: ID; prompt: string; options: { id: ID; symbol: string; label: string }[]; correctId: ID }
export type UploadKind = 'gambar' | 'pdf' | 'audio';
export const UPLOAD_KINDS: Record<UploadKind, { label: string; mime: string[]; ext: string }> = {
  gambar: { label: 'Gambar (JPG, PNG)', mime: ['image/jpeg', 'image/png'], ext: '.jpg,.jpeg,.png' },
  pdf: { label: 'Dokumen PDF', mime: ['application/pdf'], ext: '.pdf' },
  audio: { label: 'Rekaman suara (MP3, M4A)', mime: ['audio/mpeg', 'audio/mp4', 'audio/x-m4a'], ext: '.mp3,.m4a' },
};
/** Prototype limit: files are kept in browser storage, which is small. */
export const MAX_UPLOAD_MB = 1;

export type AssignmentContent =
  | { type: 'pilihan-ganda'; questions: McQuestion[] }
  | { type: 'jawaban-singkat'; questions: ShortQuestion[] }
  | { type: 'mencocokkan'; pairs: MatchPair[] }
  | { type: 'kalibataku'; op: Op | 'campuran'; mode: 'otomatis' | 'manual'; count: number; problems: MathProblem[] }
  | { type: 'gambar'; items: PictureItem[] }
  | { type: 'upload'; allowed: UploadKind[]; maxMb: number; guidance: string }
  | { type: 'interaktif'; activityRoute: string; activityLabel: string; reflection: string }
  | { type: 'kartu-komunikasi'; prompt: string; groups: ('kebutuhan' | 'perasaan' | 'aktivitas')[]; minCards: number };

export interface AssignmentSettings {
  allowResume: boolean; // save progress and continue later
  allowRetry: boolean; // may redo after submitting
  showResult: boolean; // show automatic result after submitting
  readAloud: boolean; // show speaker buttons
}

export type AssignmentStatus = 'draft' | 'aktif' | 'ditutup';

export interface Assignment {
  id: ID;
  title: string;
  description: string;
  instructions: string;
  classIds: ID[];
  materialId?: ID; // LMS material id, or "rm:<id>" for a built-in Ruang Materi item
  level: Difficulty;
  givenAt: ISODate; // yyyy-mm-dd
  dueAt?: ISODate; // optional, informative only
  settings: AssignmentSettings;
  attachments: StoredFile[];
  status: AssignmentStatus;
  content: AssignmentContent;
  authorId: ID;
  createdAt: ISODate;
  updatedAt: ISODate;
}

/** Answers keyed by question/item id. Values depend on the assignment type. */
export type Answers = Record<string, unknown>;

export type SubmissionStatus = 'sedang' | 'dikumpulkan' | 'dinilai' | 'perlu-perbaikan';

export interface Submission {
  id: ID;
  assignmentId: ID;
  studentId: ID;
  status: SubmissionStatus;
  answers: Answers;
  attempt: number;
  startedAt: ISODate;
  updatedAt: ISODate;
  submittedAt?: ISODate;
  auto?: { correct: number; total: number };
  feedback?: string;
  grade?: number | null;
  gradedAt?: ISODate;
  history?: { attempt: number; submittedAt?: ISODate; auto?: { correct: number; total: number }; feedback?: string; grade?: number | null }[];
}

export type ActivityKind = 'materi-dibuka' | 'aktivitas-selesai' | 'tugas-dimulai' | 'tugas-dikumpulkan' | 'feedback-diterima';
export interface ActivityLog { id: ID; studentId: ID; kind: ActivityKind; ref: string; label: string; at: ISODate }

export interface TeacherSettings {
  displayName: string;
  feedbackTemplates: string[];
  defaultSettings: AssignmentSettings;
  showGrades: boolean; // show numeric grades to students
}

export interface LmsDb {
  version: 1;
  teacher: Teacher;
  teacherSettings: TeacherSettings;
  students: Student[];
  classes: ClassRoom[];
  materials: LmsMaterial[];
  assignments: Assignment[];
  submissions: Submission[];
  activity: ActivityLog[];
}

export const TYPE_INFO: Record<AssignmentType, { label: string; symbol: string; hint: string; autoGraded: boolean }> = {
  'pilihan-ganda': { label: 'Pilihan ganda', symbol: '🔘', hint: 'Pilih satu jawaban yang benar.', autoGraded: true },
  'jawaban-singkat': { label: 'Jawaban singkat', symbol: '✏️', hint: 'Tulis jawaban dengan kata-katamu.', autoGraded: false },
  mencocokkan: { label: 'Mencocokkan', symbol: '🔗', hint: 'Pasangkan gambar atau kata yang cocok.', autoGraded: true },
  kalibataku: { label: 'Kalibataku', symbol: '🧮', hint: 'Soal kali, bagi, tambah, kurang.', autoGraded: true },
  gambar: { label: 'Berbasis gambar', symbol: '🖼️', hint: 'Lihat gambar, pilih gambar yang tepat.', autoGraded: true },
  upload: { label: 'Unggah file', symbol: '📎', hint: 'Kirim foto, dokumen, atau rekaman.', autoGraded: false },
  interaktif: { label: 'Aktivitas interaktif', symbol: '🎮', hint: 'Lakukan aktivitas di Ruang Kita.', autoGraded: false },
  'kartu-komunikasi': { label: 'Kartu komunikasi', symbol: '💬', hint: 'Susun pesan dengan kartu gambar.', autoGraded: false },
};

export const SUBMISSION_LABEL: Record<SubmissionStatus | 'belum', string> = {
  belum: 'Belum dikerjakan', sedang: 'Sedang dikerjakan', dikumpulkan: 'Sudah dikumpulkan', dinilai: 'Sudah dinilai', 'perlu-perbaikan': 'Boleh diperbaiki',
};
