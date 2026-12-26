/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        navy: '#0F295C',
        cobalt: '#2563EB',
        gold: '#D99B06',
        emeraldBrand: '#10B981',
        alabaster: '#F8FAFC',
      },
    },
  },
  plugins: [],
}
