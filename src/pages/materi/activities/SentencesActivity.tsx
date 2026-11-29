import { useState } from 'react';
import { ArrowLeft, ArrowRight, Volume2 } from 'lucide-react';
import { Button, Symbol } from '../../../components/ui';
import { useSettings } from '../../../context/SettingsContext';

/** Read a sentence word by word: tap each word to hear it; the current word is highlighted. */
export function SentencesActivity({ sentences, onComplete }: { sentences: { text: string; symbol: string }[]; onComplete: () => void }) {
  const [si, setSi] = useState(0);
  const [wi, setWi] = useState<number | null>(null);
  const { say, settings } = useSettings();
  const s = sentences[si];
  const words = s.text.split(' ');
  const tapWord = (i: number) => { setWi(i); say(words[i].replace(/[.,]/g, '')); };
  const nextWord = () => { const n = wi === null ? 0 : Math.min(wi + 1, words.length - 1); tapWord(n); if (n === words.length - 1 && si === sentences.length - 1) onComplete(); };
  const go = (n: number) => { setSi(n); setWi(null); };

  return (
    <div className="flex flex-col gap-5">
      <p className="font-semibold text-muted">Kalimat {si + 1} dari {sentences.length}</p>
      <div className="flex flex-col items-center gap-5 rounded-blob bg-bg p-6 text-center sm:p-10">
        <Symbol symbol={s.symbol} className="text-7xl" />
        <p className="flex flex-wrap justify-center gap-2">
          {words.map((w, i) => (
            <button key={i} type="button" onClick={() => tapWord(i)} aria-current={wi === i ? 'true' : undefined}
              className={`rk-outline rounded-xl px-2 py-1 font-display text-4xl font-semibold sm:text-5xl ${wi === i ? 'bg-accent text-on-accent underline decoration-4 underline-offset-8' : 'hover:bg-sky'}`}>
              {w}
            </button>
          ))}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={nextWord}>{wi === null ? 'Mulai baca kata pertama' : 'Kata berikutnya'}</Button>
        {settings.voice && <Button variant="soft" onClick={() => { setWi(null); say(s.text); }}><Volume2 className="h-5 w-5" aria-hidden="true" /> Bacakan kalimat</Button>}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="soft" onClick={() => go(si - 1)} disabled={si === 0}><ArrowLeft className="h-5 w-5" aria-hidden="true" /> Kalimat sebelumnya</Button>
        <Button variant="soft" onClick={() => { if (si === sentences.length - 1) { onComplete(); go(0); } else go(si + 1); }}>
          {si === sentences.length - 1 ? 'Ulangi dari awal' : 'Kalimat berikutnya'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
