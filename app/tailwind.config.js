/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0f14',
        panel: '#0f1720',
        border: '#1f2a37',
        accent: '#ffb627',
        accent2: '#ff7a00',
        phase: '#ef4444',
        neutral: '#3b82f6',
        ground: '#84cc16',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      animation: {
        pulse: 'pulse 1.4s ease-in-out infinite',
        'flow': 'flow 1.5s linear infinite',
      },
      keyframes: {
        pulse: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.4' } },
        flow: { from: { offsetDistance: '0%' }, to: { offsetDistance: '100%' } },
      },
    },
  },
  plugins: [],
};
