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
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          500: '#0284c7',
          600: '#0369a1',
          700: '#075985',
          800: '#0c4a6e',
          900: '#0a3654',
        },
        gov: {
          50: '#f5f5f5',
          100: '#e5e5e5',
          200: '#d4d4d4',
          300: '#a3a3a3',
          400: '#737373',
          500: '#1e3a8a',
          600: '#1e40af',
          700: '#1d4ed8',
          800: '#11234a',
          900: '#0a1a3a',
        },
        saffron: {
          500: '#ff9933',
        },
        green: {
          500: '#138808',
        }
      }
    },
  },
  plugins: [],
}