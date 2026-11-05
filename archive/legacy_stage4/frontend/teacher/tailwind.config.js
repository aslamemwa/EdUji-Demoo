/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        subtle: 'var(--bg-subtle)',
        'slate-border': 'var(--border)',
        'slate-border-strong': 'var(--border-strong)',
        'eduji-dark': '#0D1526',
        'web-primary': 'var(--web-primary)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Geist', 'Inter', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
        arabic: ['var(--font-arabic-sakkal)', 'Amiri', 'serif'],
      },
    },
  },
  plugins: [],
};
