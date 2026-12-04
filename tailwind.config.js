/** @type {import('tailwindcss').Config} */
// The reference styles almost everything with arbitrary values (e.g. text-[#15151B]); these theme
// settings cover the few named utilities it relies on (fonts, container width).
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: {
      // The reference's spotlight track aligns to calc((100vw - 1400px) / 2 + 1rem) → 1400px container
      screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1400px' },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Inter Tight"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
