import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        surface: 'var(--color-surface)',
        ink: 'var(--color-ink)',
        muted: 'var(--color-muted)',
        line: 'var(--color-line)',
        signal: 'var(--color-signal)',
        caution: 'var(--color-caution)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
      },
      boxShadow: {
        panel: '0 20px 70px color-mix(in oklch, var(--color-ink) 10%, transparent)',
      },
    },
  },
  plugins: [],
} satisfies Config;
