/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        ink: '#07111f',
        ember: '#f97316',
        aqua: '#22d3ee',
        leaf: '#22c55e',
        berry: '#d946ef'
      },
      boxShadow: {
        glow: '0 0 28px rgba(34, 211, 238, 0.24)'
      }
    }
  },
  plugins: []
};
