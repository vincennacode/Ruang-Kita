import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { href } from '../router';
import type { Tint } from '../data/types';
import { tintBg } from './ui';

/** Top band for inner pages: back link, title, short instruction. The h1 receives focus on navigation. */
export function PageHeader({ title, intro, back, tint = 'sky', symbol, children }: {
  title: string; intro?: string; back?: { to: string; label: string }; tint?: Tint; symbol?: ReactNode; children?: ReactNode;
}) {
  return (
    <div className={`${tintBg[tint]} rk-gutter`}>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 py-8 sm:py-10">
        {back && (
          <a href={href(back.to)} className="inline-flex w-fit items-center gap-2 rounded-full bg-surface px-4 py-2 font-semibold text-primary shadow-soft hover:underline">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" /> {back.label}
          </a>
        )}
        <div className="flex items-center gap-4">
          {symbol && <div className="rk-decor hidden h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-surface shadow-soft sm:flex">{symbol}</div>}
          <div className="min-w-0">
            <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold outline-none sm:text-4xl">{title}</h1>
            {intro && <p className="mt-2 max-w-2xl text-lg text-muted">{intro}</p>}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
