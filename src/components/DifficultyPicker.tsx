import { DIFFICULTIES, type Difficulty } from '../data/types';

/** Radio group styled as large pills. Native radios keep keyboard and screen-reader support. */
export function DifficultyPicker({ value, onChange, name }: { value: Difficulty; onChange: (d: Difficulty) => void; name: string }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="mb-2 w-full text-sm font-semibold text-muted">Tingkat kesulitan</legend>
      {DIFFICULTIES.map((d) => (
        <label
          key={d.id}
          className={`rk-outline relative cursor-pointer rounded-full border-2 px-5 py-2.5 font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-[var(--focus)] ${
            value === d.id ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface text-ink hover:border-primary'
          }`}
          title={d.hint}
        >
          <input type="radio" name={name} value={d.id} checked={value === d.id} onChange={() => onChange(d.id)} className="sr-only" />
          {value === d.id && <span aria-hidden="true">✓ </span>}
          {d.label}
        </label>
      ))}
    </fieldset>
  );
}
