import { useState } from 'react';
import { Info } from 'lucide-react';
import { SpeakButton } from '../../components/ui';
import type { Block } from '../types';
import { FileLink } from './FileInput';

function QuestionBlock({ b }: { b: Extract<Block, { kind: 'question' }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <fieldset className="rounded-3xl border-2 border-line bg-bg p-5">
      <legend className="sr-only">Pertanyaan</legend>
      <p className="mb-3 flex items-start gap-2 font-display text-xl font-semibold">{b.prompt} <SpeakButton text={b.prompt} className="!h-10 !w-10" /></p>
      <div className="grid gap-2 sm:grid-cols-3">
        {b.options.map((o, i) => {
          const sel = picked === i, right = picked !== null && i === b.answer;
          return (
            <button key={i} type="button" onClick={() => setPicked(i)} aria-pressed={sel}
              className={`rk-outline min-h-[56px] rounded-2xl border-[3px] px-4 font-semibold ${right ? 'border-good bg-good-bg text-good' : sel ? 'border-dashed border-hint bg-hint-bg text-hint' : 'border-line bg-surface hover:border-primary'}`}>
              {o}{right && ' ✓'}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p role="status" className={`mt-3 rounded-2xl p-3 font-semibold ${picked === b.answer ? 'bg-good-bg text-good' : 'bg-hint-bg text-hint'}`}>
          {picked === b.answer ? `Benar! ${b.feedback}` : 'Hampir. Coba pilih yang lain.'}
        </p>
      )}
    </fieldset>
  );
}

/** Renders teacher-made block content accessibly: real headings, alt text, captions and transcripts. */
export function BlocksView({ blocks, speak = true }: { blocks: Block[]; speak?: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((b) => {
        switch (b.kind) {
          case 'heading': return <h2 key={b.id} className="text-2xl font-bold">{b.text}</h2>;
          case 'paragraph': return (
            <div key={b.id} className="flex items-start gap-3">
              <p className="max-w-prose flex-1 whitespace-pre-line text-lg leading-relaxed">{b.text}</p>
              {speak && <SpeakButton text={b.text} className="!h-10 !w-10" />}
            </div>
          );
          case 'instruction': return (
            <div key={b.id} className="flex items-start gap-3 rounded-2xl border-l-8 border-primary bg-sky p-4">
              <Info className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
              <p className="flex-1 text-lg font-semibold"><span className="sr-only">Instruksi: </span>{b.text}</p>
              {speak && <SpeakButton text={b.text} className="!h-10 !w-10" />}
            </div>
          );
          case 'visual': return (
            <figure key={b.id} className="rounded-3xl bg-bg p-6 text-center">
              <p className="text-5xl leading-snug sm:text-6xl" aria-hidden="true">{b.symbols}</p>
              <figcaption className="mt-2 text-lg font-semibold">{b.caption}</figcaption>
            </figure>
          );
          case 'image': return (
            <figure key={b.id}>
              <img src={b.src} alt={b.alt} className="max-h-[420px] w-full rounded-3xl object-contain" />
              {b.caption && <figcaption className="mt-2 text-muted">{b.caption}</figcaption>}
            </figure>
          );
          case 'video': return (
            <figure key={b.id} className="flex flex-col gap-2">
              <video controls preload="none" className="w-full rounded-3xl bg-black" aria-label={b.title}>
                <source src={b.url} />
                {b.captionsUrl && <track kind="captions" src={b.captionsUrl} srcLang="id" label="Bahasa Indonesia" default />}
              </video>
              <figcaption className="font-semibold">{b.title}</figcaption>
              <details className="rounded-2xl bg-bg p-3"><summary className="cursor-pointer font-semibold">Transkrip video</summary><p className="mt-2 whitespace-pre-line">{b.transcript}</p></details>
            </figure>
          );
          case 'audio': return (
            <figure key={b.id} className="flex flex-col gap-2">
              <audio controls preload="none" src={b.src} className="w-full" />
              <details className="rounded-2xl bg-bg p-3"><summary className="cursor-pointer font-semibold">Transkrip audio</summary><p className="mt-2 whitespace-pre-line">{b.transcript}</p></details>
            </figure>
          );
          case 'question': return <QuestionBlock key={b.id} b={b} />;
          case 'file': return (
            <div key={b.id} className="rounded-2xl border-2 border-line p-4">
              <p className="mb-2 font-semibold">File pendukung{b.description ? `: ${b.description}` : ''}</p>
              <FileLink file={b.file} />
            </div>
          );
        }
      })}
    </div>
  );
}
