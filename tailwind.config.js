/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'kpi-blue': '#1e3a5f',
        'kpi-green': '#10b981',
        'kpi-yellow': '#f59e0b',
        'kpi-red': '#ef4444',
        'kpi-gray': '#64748b',
      }
    },
  },
  plugins: [],
}
