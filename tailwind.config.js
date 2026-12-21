/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#EAE4D8', deep: '#E1D9C9', light: '#F1ECE2' },
        ink: { DEFAULT: '#211F1C', soft: '#3A3732' },
        wine: '#713C42',
        olive: '#777663',
        dust: '#AAA69D',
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
