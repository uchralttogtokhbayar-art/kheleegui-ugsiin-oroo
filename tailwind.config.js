/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // the room at night: "paper" is the room's ground, "ink" the words on it
        paper: { DEFAULT: '#10100F', deep: '#0B0B0A', light: '#171717' },
        ink: { DEFAULT: '#E8DFD0', soft: '#CFC6B7' },
        // burgundy: #683D42 for surfaces, a lifted tone for text so it stays legible
        wine: { DEFAULT: '#B8868C', deep: '#683D42' },
        olive: '#89847E',
        dust: '#89847E',
        // real sheets of paper inside the room (letters, envelopes)
        sheet: { DEFAULT: '#E8DFD0', ink: '#1C1A18', shade: '#D8CDBB' },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"EB Garamond"', 'Georgia', 'serif'],
        serif: ['"EB Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter Tight"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        hand: ['Caveat', '"Segoe Print"', 'cursive'],
      },
      letterSpacing: { label: '0.22em' },
    },
  },
  plugins: [],
}
