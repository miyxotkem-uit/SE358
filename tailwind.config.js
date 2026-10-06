/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        volunteer: {
          green: '#16a34a', // Màu xanh tình nguyện chủ đạo
          dark: '#14532d',
          light: '#dcfce7',
          accent: '#f59e0b', // Màu cam nhiệt huyết
          blue: '#0284c7', // Màu xanh hy vọng / thanh niên
        }
      }
    },
  },
  plugins: [],
}
