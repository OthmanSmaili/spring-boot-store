/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary, #2563eb)',
        secondary: 'var(--color-secondary, #64748b)',
        accent: 'var(--color-accent, #f59e0b)',
      },
      fontFamily: {
        sans: ['var(--font-family, Inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
