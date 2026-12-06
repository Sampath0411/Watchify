import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        black: '#000000',
        ink: '#0B0B0B',
        'ink-2': '#161616',
        line: '#262626',
        'grey-500': '#8A8A8A',
        'grey-300': '#BDBDBD',
        paper: '#F4F4F2',
        white: '#FFFFFF',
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
