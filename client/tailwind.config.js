/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#ece7df', // Soft warm beige background
        surface: '#ffffff',
        surfaceHover: '#f5f0e8',
        primary: '#ea9121',   // Warm vibrant orange
        secondary: '#1c221a', // Dark olive/black for premium banners
        sage: '#b7c9a8',
        peach: '#e6b89c',
        textBase: '#252926',
        textMuted: '#717873',
        textDim: '#aeb3af',
        borderLight: 'rgba(0, 0, 0, 0.06)',
        borderEm: 'rgba(0, 0, 0, 0.12)',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        serif: ['"DM Serif Display"', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(106, 168, 79, 0.08)',
        'glow': '0 0 20px rgba(106, 168, 79, 0.15)',
      }
    },
  },
  plugins: [],
}
