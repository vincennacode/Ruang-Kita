import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Header, BottomNav } from './components/Header';
import { Footer } from './components/Footer';
import { AccessibilityPanel } from './components/AccessibilityPanel';
import { LinkButton } from './components/ui';
import { useRoute } from './router';
import { categoryByRoute } from './data/categories';
import Home from './pages/Home';
import Learn from './pages/Learn';
import LessonPage from './pages/LessonPage';
import Play from './pages/Play';
import Communicate from './pages/Communicate';
import Companion from './pages/Companion';
import MatchGame from './pages/games/MatchGame';
import CountGame from './pages/games/CountGame';
import ColorGame from './pages/games/ColorGame';
import SequenceGame from './pages/games/SequenceGame';
import PuzzleGame from './pages/games/PuzzleGame';
import MateriHub from './pages/materi/MateriHub';
import MateriCategory from './pages/materi/MateriCategory';
import MateriDetail from './pages/materi/MateriDetail';
import KalibatakuHome from './pages/kalibataku/KalibatakuHome';
import OperationPage from './pages/kalibataku/OperationPage';
import IceHub from './pages/ice/IceHub';
import GuessGame from './pages/ice/GuessGame';
import EmotionGame from './pages/ice/EmotionGame';
import FollowGame from './pages/ice/FollowGame';
import MemoryGame from './pages/ice/MemoryGame';
import StoryGame from './pages/ice/StoryGame';
import ChooseActivity from './pages/ice/ChooseActivity';
import { MATERI_CATEGORIES } from './data/materi/categories';
import { useMaterials } from './context/MaterialsContext';
import { OP_INFO, type Op } from './lib/math';
import type { Material } from './data/materi/types';
import Masuk from './pages/auth/Masuk';
import StudentHome from './pages/student/StudentHome';
import MyAssignments from './pages/student/MyAssignments';
import AssignmentWork from './pages/student/AssignmentWork';
import AssignmentResult from './pages/student/AssignmentResult';
import ClassMaterialView from './pages/student/ClassMaterialView';
import TeacherDashboard from './pages/teacher/Dashboard';
import Classes from './pages/teacher/Classes';
import ClassDetail from './pages/teacher/ClassDetail';
import Materials from './pages/teacher/Materials';
import MaterialEditor from './pages/teacher/MaterialEditor';
import Assignments from './pages/teacher/Assignments';
import AssignmentBuilder from './pages/teacher/AssignmentBuilder';
import Submissions from './pages/teacher/Submissions';
import Grading from './pages/teacher/Grading';
import Progress from './pages/teacher/Progress';
import StudentProgress from './pages/teacher/StudentProgress';
import Bank from './pages/teacher/Bank';
import TeacherSettings from './pages/teacher/Settings';

const STATIC_ROUTES: Record<string, { title: string; render: () => ReactNode }> = {
  beranda: { title: 'Beranda', render: () => <Home /> },
  belajar: { title: 'Ruang Belajar', render: () => <Learn /> },
  bermain: { title: 'Ruang Bermain', render: () => <Play /> },
  'bermain-cocok': { title: 'Cocokkan Gambar', render: () => <MatchGame /> },
  'bermain-angka': { title: 'Hitung Bersama', render: () => <CountGame /> },
  'bermain-warna': { title: 'Cari Warna', render: () => <ColorGame /> },
  'bermain-urutan': { title: 'Urutkan Kegiatan', render: () => <SequenceGame /> },
  'bermain-puzzle': { title: 'Puzzle Sederhana', render: () => <PuzzleGame /> },
  komunikasi: { title: 'Ruang Komunikasi', render: () => <Communicate /> },
  pendamping: { title: 'Ruang Pendamping', render: () => <Companion /> },
  materi: { title: 'Ruang Materi', render: () => <MateriHub /> },
  kalibataku: { title: 'Kalibataku', render: () => <KalibatakuHome /> },
  'ice-breaking': { title: 'Ruang Ice Breaking', render: () => <IceHub /> },
  'ice-tebak': { title: 'Tebak Gambar', render: () => <GuessGame /> },
  'ice-emosi': { title: 'Kenali Emosiku', render: () => <EmotionGame /> },
  'ice-ikuti': { title: 'Ikuti Instruksi', render: () => <FollowGame /> },
  'ice-memori': { title: 'Memori Gambar', render: () => <MemoryGame /> },
  'ice-cerita': { title: 'Cerita Interaktif', render: () => <StoryGame /> },
  'ice-aktivitas': { title: 'Pilih Aktivitas', render: () => <ChooseActivity /> },
  masuk: { title: 'Masuk', render: () => <Masuk /> },
  siswa: { title: 'Beranda Siswa', render: () => <StudentHome /> },
  'tugas-saya': { title: 'Tugas Saya', render: () => <MyAssignments /> },
  guru: { title: 'Ruang Guru', render: () => <TeacherDashboard /> },
  'guru-kelas': { title: 'Kelas Saya', render: () => <Classes /> },
  'guru-materi': { title: 'Materi Pembelajaran', render: () => <Materials /> },
  'guru-materi-baru': { title: 'Buat Materi', render: () => <MaterialEditor /> },
  'guru-tugas': { title: 'Penugasan', render: () => <Assignments /> },
  'guru-tugas-baru': { title: 'Buat Tugas', render: () => <AssignmentBuilder /> },
  'guru-pengumpulan': { title: 'Pengumpulan Tugas', render: () => <Submissions /> },
  'guru-progres': { title: 'Progress Siswa', render: () => <Progress /> },
  'guru-bank': { title: 'Bank Materi', render: () => <Bank /> },
  'guru-pengaturan': { title: 'Pengaturan Ruang Guru', render: () => <TeacherSettings /> },
};

/** Routes with an id suffix, e.g. "tugas-t-buah" or "guru-koreksi-sub1". Longest prefix wins. */
const PARAM_ROUTES: { prefix: string; title: string; render: (id: string) => ReactNode }[] = [
  { prefix: 'guru-materi-edit-', title: 'Edit Materi', render: (id) => <MaterialEditor key={id} id={id} /> },
  { prefix: 'guru-materi-lihat-', title: 'Pratinjau Materi', render: (id) => <ClassMaterialView key={id} id={id} preview /> },
  { prefix: 'guru-tugas-edit-', title: 'Edit Tugas', render: (id) => <AssignmentBuilder key={id} id={id} /> },
  { prefix: 'guru-koreksi-', title: 'Koreksi Tugas', render: (id) => <Grading key={id} id={id} /> },
  { prefix: 'guru-progres-', title: 'Progres Siswa', render: (id) => <StudentProgress key={id} id={id} /> },
  { prefix: 'guru-kelas-', title: 'Detail Kelas', render: (id) => <ClassDetail key={id} id={id} /> },
  { prefix: 'materi-kelas-', title: 'Materi Kelas', render: (id) => <ClassMaterialView key={id} id={id} /> },
  { prefix: 'tugas-', title: 'Mengerjakan Tugas', render: (id) => <AssignmentWork key={id} id={id} /> },
  { prefix: 'hasil-', title: 'Hasil Tugas', render: (id) => <AssignmentResult key={id} id={id} /> },
];

function resolve(route: string, getMaterial: (id: string) => Material | undefined): { title: string; node: ReactNode } {
  const s = STATIC_ROUTES[route];
  if (s) return { title: s.title, node: s.render() };
  const param = PARAM_ROUTES.find((p) => route.startsWith(p.prefix) && route.length > p.prefix.length);
  if (param) return { title: param.title, node: param.render(route.slice(param.prefix.length)) };
  if (route.startsWith('kalibataku-')) {
    const op = route.slice('kalibataku-'.length) as Op;
    if (op in OP_INFO) return { title: `Kalibataku: ${OP_INFO[op].name}`, node: <OperationPage key={op} op={op} /> };
  }
  if (route.startsWith('materi-kategori-')) {
    const c = MATERI_CATEGORIES.find((x) => `materi-kategori-${x.id}` === route);
    if (c) return { title: c.title, node: <MateriCategory key={c.id} category={c} /> };
  }
  if (route.startsWith('materi-')) {
    const m = getMaterial(route.slice('materi-'.length));
    if (m) return { title: m.title, node: <MateriDetail key={m.id} material={m} /> };
  }
  const cat = categoryByRoute(route);
  if (cat) return { title: cat.title, node: <LessonPage key={cat.id} category={cat} /> };
  return {
    title: 'Halaman tidak ditemukan',
    node: (
      <div className="rk-gutter">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-20 text-center">
          <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none">Halaman ini belum ada</h1>
          <p className="text-muted">Tautannya mungkin keliru. Ayo kembali ke beranda.</p>
          <LinkButton to="beranda">Ke Beranda</LinkButton>
        </div>
      </div>
    ),
  };
}

export default function App() {
  const route = useRoute();
  const { get } = useMaterials();
  const { title, node } = resolve(route, get);
  const [menuOpen, setMenuOpenState] = useState(false);
  const setMenuOpen = useCallback((o: boolean) => setMenuOpenState(o), []);
  const [announce, setAnnounce] = useState('');
  const first = useRef(true);

  // On navigation: scroll to top, move focus to the page heading, announce the new page.
  useEffect(() => {
    document.title = `${title} · Ruang Kita`;
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.getElementById('page-title')?.focus({ preventScroll: true }));
    setAnnounce(`Halaman ${title}`);
  }, [route, title]);

  const skip = (e: React.MouseEvent) => {
    e.preventDefault(); // keep the hash free for routing
    const h = document.getElementById('page-title') ?? document.getElementById('konten');
    h?.focus();
    h?.scrollIntoView();
  };

  return (
    <div className="flex min-h-screen flex-col pb-20 md:pb-0">
      <a href="#konten" onClick={skip} className="sr-only-focusable fixed left-4 top-4 z-[70] rounded-full bg-accent px-5 py-3 font-semibold text-on-accent shadow-lift">
        Lompat ke konten utama
      </a>
      <Header route={route} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main id="konten" tabIndex={-1} className="flex-1 outline-none">
        {node}
      </main>
      <Footer />
      <BottomNav route={route} onMenu={() => { setMenuOpen(true); window.scrollTo({ top: 0 }); }} />
      <AccessibilityPanel />
      <div className="sr-only" aria-live="polite">{announce}</div>
    </div>
  );
}
