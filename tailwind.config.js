/** @type {import('tailwindcss').Config} */
const v = (n) => `var(--${n})`;
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'), surface: v('surface'), ink: v('ink'), muted: v('muted'), line: v('line'),
        primary: v('primary'), 'primary-strong': v('primary-strong'), 'on-primary': v('on-primary'),
        accent: v('accent'), 'on-accent': v('on-accent'),
        sky: v('p-sky'), mint: v('p-mint'), sun: v('p-sun'), lilac: v('p-lilac'), peach: v('p-peach'),
        good: v('good'), 'good-bg': v('good-bg'), hint: v('hint'), 'hint-bg': v('hint-bg'),
      },
      fontFamily: {
        display: v('font-display'),
        body: v('font-body'),
      },
      borderRadius: { blob: '2rem' },
      boxShadow: {
        soft: '0 1px 2px var(--shadow), 0 8px 24px -12px var(--shadow)',
        lift: '0 2px 4px var(--shadow), 0 18px 40px -18px var(--shadow)',
      },
    },
  },
  plugins: [],
};
