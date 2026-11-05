import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
          950: '#09090B',
        },
        brand: {
          DEFAULT: '#0D1526',
          dark: '#0D1526',
        },
        canvas: '#F3F5F9',
        surface: '#FFFFFF',
        subtle: '#F8FAFC',
        muted: '#F1F5F9',
        border: {
          DEFAULT: '#E3E8F0',
          strong: '#CBD5E1',
        },
        focus: '#2563EB',
        accent: {
          DEFAULT: '#3B5BDB',
          hover: '#2B44B8',
          soft: '#EDF2FF',
        },
        primary: {
          DEFAULT: '#1D4ED8',
          hover: '#1E40AF',
          web: '#3B5BDB',
          'web-hover': '#2B44B8',
        },
        danger: {
          DEFAULT: '#B91C1C',
          hover: '#991B1B',
        },
        tone: {
          neutral: {
            fg: '#334155',
            bg: '#F8FAFC',
            bd: '#E2E8F0',
          },
          positive: {
            fg: '#15803D',
            bg: '#F0FDF4',
            bd: '#BBF7D0',
          },
          caution: {
            fg: '#B45309',
            bg: '#FFFBEB',
            bd: '#FDE68A',
          },
          info: {
            fg: '#1D4ED8',
            bg: '#EFF6FF',
            bd: '#BFDBFE',
          },
          critical: {
            fg: '#B91C1C',
            bg: '#FEF2F2',
            bd: '#FECACA',
          },
        },
      },
      borderRadius: {
        xs: '4px',
        sm: '6px',
        md: '10px',
        lg: '12px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.03)',
        sm: '0 2px 8px -1px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)',
        lg: '0 14px 32px -4px rgba(15, 23, 42, 0.14), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', '"Inter"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        arabic: ['var(--font-amiri)', '"Amiri"', '"Noto Naskh Arabic"', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
