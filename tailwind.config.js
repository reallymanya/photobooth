/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FEF3E2',
        'rose-soft': '#F4C2C2',
        'sage-soft': '#C5D5C5',
        'brown-warm': '#8B6F5C',
        'lavender-soft': '#E2D5F0',
      },
      fontFamily: {
        hand: ['"Caveat"', 'cursive'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        cozy: '0 8px 24px rgba(139, 111, 92, 0.15)',
        soft: '0 4px 14px rgba(139, 111, 92, 0.10)',
      },
    },
  },
  plugins: [],
}
