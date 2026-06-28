/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f5f4f0',
          100: '#e8e5dc',
          200: '#d1cbb8',
          300: '#b5ab90',
          400: '#9a8f6c',
          500: '#837658',
          600: '#6d5f47',
          700: '#594d3a',
          800: '#4a3f31',
          900: '#3d3427',
        },
        paper: '#faf8f3',
        parchment: '#f2ede2',
      },
      fontFamily: {
        display: ['Georgia', 'Times New Roman', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
