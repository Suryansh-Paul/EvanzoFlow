/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
        tight: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#050505',
        surface: {
          DEFAULT: '#0A0A0A',
          2: '#0F0F0F',
          3: '#131313',
          4: '#181818',
          5: '#1F1F1F',
          6: '#262626',
        },
        fg: {
          DEFAULT: '#FFFFFF',
          2: '#A1A1AA',
          3: '#71717A',
        },
        // Monochrome system: "accent" resolves to white / soft white so legacy classes stay on-palette.
        accent: {
          DEFAULT: '#FFFFFF',
          soft: '#E4E4E7',
        },
      },
      borderColor: {
        line: 'rgba(255,255,255,0.06)',
        'line-2': '#1F1F1F',
        'line-3': 'rgba(255,255,255,0.12)',
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '10px',
        lg: '12px',
        xl: '14px',
        '2xl': '18px',
      },
      boxShadow: {
        pop: '0 24px 60px -12px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.06)',
        lift: '0 10px 30px -12px rgba(255,255,255,0.28)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: { shimmer: 'shimmer 1.6s infinite' },
    },
  },
  plugins: [],
};
