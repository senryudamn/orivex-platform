import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Anton"', 'Impact', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        ink: 'var(--text-primary)',
        muted: 'var(--text-muted)',
        brand: 'var(--accent-orange)',
        'brand-text': 'var(--accent-orange-text)',
        line: 'var(--border-grid)',
        'line-strong': 'var(--border-ui)',
        ok: 'var(--status-ok)',
        danger: 'var(--status-err)',
      },
      borderRadius: {
        none: '0px',
      },
    },
  },
  plugins: [],
};

export default config;