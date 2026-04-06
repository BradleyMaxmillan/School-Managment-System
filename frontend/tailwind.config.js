/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#edf8f6',
          100: '#d5efe8',
          500: '#1f8f7a',
          700: '#15685a',
        },
      },
    },
  },
  plugins: [],
};
