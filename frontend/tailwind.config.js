/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: {
            DEFAULT: '#4CAF50',
            dark: '#3d8b40',
            light: '#e8f5e9'
          },
          orange: {
            DEFAULT: '#FF9800',
            dark: '#e68900',
            light: '#fff3e0'
          }
        }
      },
      fontFamily: {
        sans: ['Outfit', 'PingFang TC', 'Heiti TC', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
