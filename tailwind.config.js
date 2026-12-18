/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#04080c',
          900: '#080f17',
          850: '#0c1621',
          800: '#111f2e',
        },
        agri: {
          emerald: '#10b981',
          cyan: '#06b6d4',
          amber: '#f59e0b',
          coral: '#f43f5e',
          cotton: '#f1f5f9',
        },
      },
    },
  },
  plugins: [],
};
