/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#00704A',
        secondary: '#D4AF37',
        accent: '#F4E4D6',
      },
    },
  },
  plugins: [],
}
