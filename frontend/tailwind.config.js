/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0A0B14',
          900: '#0F1120',
          800: '#161827',
          700: '#1D1F33',
          600: '#262A42',
          500: '#3A3F5C',
        },
        mist: {
          50: '#F5F6FB',
          100: '#EEF0F8',
          200: '#E2E4F0',
          300: '#C7CADE',
          400: '#9A9FC0',
          500: '#6B7099',
        },
        violet: {
          DEFAULT: '#8B5CF6',
          deep: '#7C3AED',
        },
        pink: {
          DEFAULT: '#EC4899',
          deep: '#DB2777',
        },
        cyan: {
          DEFAULT: '#22D3EE',
          deep: '#0EA5E9',
        },
        success: '#34D399',
        warning: '#FBBF24',
        danger: '#FB7185',
      },
      backgroundImage: {
        'neon-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 55%, #22D3EE 100%)',
        'neon-gradient-soft': 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(236,72,153,0.15) 55%, rgba(34,211,238,0.15) 100%)',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(139,92,246,0.4), 0 0 24px rgba(139,92,246,0.25)',
        'glow-pink': '0 0 0 1px rgba(236,72,153,0.4), 0 0 24px rgba(236,72,153,0.25)',
        card: '0 4px 24px rgba(10,11,20,0.06)',
        'card-dark': '0 4px 24px rgba(0,0,0,0.4)',
      },
      animation: {
        'drift': 'drift 18s ease-in-out infinite',
        'drift-slow': 'drift 26s ease-in-out infinite reverse',
        'pulse-glow': 'pulse-glow 2.4s ease-in-out infinite',
        'fade-up': 'fade-up 0.5s ease-out forwards',
      },
      keyframes: {
        drift: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(30px, -40px) scale(1.08)' },
          '66%': { transform: 'translate(-20px, 30px) scale(0.95)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: 0.55 },
          '50%': { opacity: 1 },
        },
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
