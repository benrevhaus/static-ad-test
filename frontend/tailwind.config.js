/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          sage: '#4A7C59',
          'sage-light': '#7AAD8A',
          'sage-dark': '#2E5238',
          cream: '#F5F0E8',
          beige: '#E8E0D5',
          'beige-dark': '#D4C5A9',
          gold: '#B8973E',
          'gold-light': '#D4AF6A',
          neutral: '#8B7D6B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
