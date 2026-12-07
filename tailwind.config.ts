import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        black: 'rgb(var(--tw-black-rgb) / <alpha-value>)',
        white: 'rgb(var(--tw-white-rgb) / <alpha-value>)',
        ink: 'var(--surface)',
        'ink-2': 'var(--surface-2)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        line: 'var(--border)',
        border: 'var(--border)',
        text: 'var(--text)',
        body: 'var(--text-body)',
        'grey-500': 'var(--text-muted)',
        'grey-300': 'var(--text-body)',
        paper: 'var(--paper)',
        red: '#E5484D',
      },
      borderRadius: {
        sm: '12px',
        md: '20px',
        lg: '28px',
        xl: '40px',
        pill: '999px',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Arial', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
