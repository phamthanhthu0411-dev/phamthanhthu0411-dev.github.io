/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,md,json}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F5F0',      // nền giấy ngà ấm
        ink: '#1F2421',        // chữ than đậm
        muted: '#5A635E',      // chữ phụ
        sage: '#3E5C52',       // điểm nhấn xanh rêu trầm
        'sage-soft': '#E7ECE9',
        border: '#DDD9CE',
      },
      fontFamily: {
        serif: ['"Newsreader Variable"', '"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', '"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
