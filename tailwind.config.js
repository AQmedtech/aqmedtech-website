/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0B132B',
          dark: '#0F172A',
          blue: '#2563EB',
          blueHover: '#1D4ED8',
          teal: '#0D9488',
          tealLight: '#14B8A6',
          emerald: '#059669',
          amber: '#D97706',
          amberLight: '#F59E0B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
