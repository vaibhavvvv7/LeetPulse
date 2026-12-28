/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#090c12',
        surface: '#10151f',
        elevated: '#161d2b',
        borderline: '#232c3e',
        pulse: {
          DEFAULT: '#10b981',
          bright: '#34d399',
          dim: '#064e3b',
        },
        diff: {
          easy: '#22c55e',
          medium: '#f59e0b',
          hard: '#ef4444',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(16, 185, 129, 0.2), 0 8px 24px -8px rgba(16, 185, 129, 0.16)',
      },
    },
  },
  plugins: [],
};
