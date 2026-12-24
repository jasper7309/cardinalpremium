/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#171717',
        ivory: '#EAE6DF',
        stone: '#77736E',
        espresso: '#563B35',
        soft: '#F4F3F0',
        // Restrained alias so legacy admin utilities stay cohesive without dominating gold
        gold: {
          DEFAULT: '#563B35',
          light: '#6D4D45',
          dark: '#3F2A25',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Helvetica Neue', 'Helvetica', 'Arial', 'system-ui', 'sans-serif'],
        display: ['Cormorant Garamond', 'Georgia', 'Times New Roman', 'serif'],
      },
      letterSpacing: {
        editorial: '0.16em',
        widest: '0.22em',
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
};
