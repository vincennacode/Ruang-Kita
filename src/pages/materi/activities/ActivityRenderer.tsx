import { ArrowRight } from 'lucide-react';
import type { Activity } from '../../../data/materi/types';
import { href } from '../../../router';
import { Symbol } from '../../../components/ui';
import LettersModule from '../../modules/LettersModule';
import NumbersModule from '../../modules/NumbersModule';
import type { Difficulty } from '../../../data/types';
import { CardsActivity } from './CardsActivity';
import { SyllablesActivity } from './SyllablesActivity';
import { SentencesActivity } from './SentencesActivity';
import { ArithmeticActivity } from './ArithmeticActivity';
import { SequenceActivity } from './SequenceActivity';
import { SortActivity } from './SortActivity';
import { InstructionsActivity } from './InstructionsActivity';
import { ChoicesActivity } from './ChoicesActivity';

/** Picks the renderer for an activity type. New formats are added here. */
export function ActivityRenderer({ activity, level, onComplete }: { activity: Activity; level: Difficulty; onComplete: () => void }) {
  switch (activity.type) {
    case 'cards': return <CardsActivity items={activity.items} onComplete={onComplete} />;
    case 'module': return activity.module === 'letters' ? <LettersModule key={level} level={level} /> : <NumbersModule key={level} level={level} />;
    case 'syllables': return <SyllablesActivity words={activity.words} onComplete={onComplete} />;
    case 'sentences': return <SentencesActivity sentences={activity.sentences} onComplete={onComplete} />;
    case 'arithmetic': return <ArithmeticActivity op={activity.op} examples={activity.examples} onComplete={onComplete} />;
    case 'sequence': return <SequenceActivity title={activity.title} steps={activity.steps} onComplete={onComplete} />;
    case 'sort': return <SortActivity prompt={activity.prompt} bins={activity.bins} items={activity.items} onComplete={onComplete} />;
    case 'instructions': return <InstructionsActivity choices={activity.choices} tasks={activity.tasks} onComplete={onComplete} />;
    case 'choices': return <ChoicesActivity prompt={activity.prompt} situations={activity.situations} onComplete={onComplete} />;
    case 'link':
      return (
        <a href={href(activity.route)} onClick={onComplete} className="rk-tile group flex items-center gap-5 rounded-blob bg-sun p-6 no-underline">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-surface"><Symbol symbol={activity.symbol} className="text-5xl" /></span>
          <span className="flex flex-col gap-1">
            <span className="font-display text-2xl font-semibold text-ink">{activity.label}</span>
            <span className="text-muted">{activity.text}</span>
          </span>
          <ArrowRight className="ml-auto h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
        </a>
      );
  }
}
