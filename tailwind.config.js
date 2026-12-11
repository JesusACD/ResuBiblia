/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', '"Times New Roman"', 'serif'],
        scripture: ['"EB Garamond"', 'Georgia', '"Times New Roman"', 'serif'],
        serif: ['"EB Garamond"', 'Georgia', '"Times New Roman"', 'serif'],
      },
      colors: {
        parchment: {
          50: '#fdfaf3',
          100: '#f8f0df',
          200: '#efe1c6',
          300: '#dfcaa4',
          400: '#c7a978',
          500: '#a6824d',
        },
        gold: {
          300: '#e7c985',
          400: '#d4a853',
          500: '#b88835',
          600: '#946822',
          700: '#714d18',
        },
        crimson: {
          500: '#a6362e',
          600: '#8b2626',
          700: '#6e1c1c',
          800: '#511414',
        },
        leather: {
          700: '#3c2b1f',
          800: '#2a1d15',
          900: '#1c140e',
          950: '#120c08',
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
