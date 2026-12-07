/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Nunito', '"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: { DEFAULT: '#21375B', soft: '#4C617B', mute: '#6F829B' },
        sky: { 50: '#F1F7FF', 100: '#E1EDFF', 200: '#BCD7FF', 300: '#8DBBFF', 400: '#5B9BFA', 500: '#326AD8', 600: '#2459B7', 700: '#1F4997' },
        lilac: { 50: '#F5F7FB', 100: '#EEE9FA', 200: '#DAD3FF', 300: '#BDB1FB', 400: '#9C8AF2', 500: '#7966BE' },
        sun: { 100: '#FFF3C9', 300: '#FFD966', 400: '#FFC83D', 500: '#F5AE13' },
        mint: { 100: '#DDF7EA', 300: '#8EE0B8', 500: '#2FB67A', 600: '#209463' },
        coral: { 100: '#FFE4DE', 300: '#FFA796', 500: '#F2674E' },
      },
      borderRadius: { '4xl': '2rem', '5xl': '2.5rem' },
      boxShadow: {
        soft: '0 2px 4px rgba(33,55,91,.03), 0 12px 28px -15px rgba(33,55,91,.20)',
        lift: '0 3px 8px rgba(33,55,91,.05), 0 25px 55px -24px rgba(33,55,91,.34)',
      },
    },
  },
  plugins: [],
};
