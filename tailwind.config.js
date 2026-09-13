/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#070a0f', // deep obsidian
          900: '#0c121e', // dark surface
          850: '#111928', // card background
          800: '#1e293b', // borders & dividers
          700: '#334155', // muted borders
        },
        legal: {
          blue: '#3b82f6',
          gold: '#f59e0b',
          amber: '#d97706',
          emerald: '#10b981',
          crimson: '#ef4444'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Merriweather', 'Georgia', 'serif'],
      },
      boxShadow: {
        'dark-glow': '0 0 25px -5px rgba(59, 130, 246, 0.15)',
        'gold-glow': '0 0 20px -5px rgba(245, 158, 11, 0.15)',
        'card-dark': '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
      }
    },
  },
  plugins: [],
}
