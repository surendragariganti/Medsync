/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        p50:'#E6F7F7', p100:'#B3E9E9', p200:'#7DD6D6', p300:'#3DBFBF',
        p400:'#00A8A8', p500:'#008C8C', p600:'#007070', p700:'#005555',
        s50:'#EEF2F7',  s100:'#D0DAE8', s200:'#A8BDD4', s300:'#7A9BBF',
        s400:'#5279A8', s500:'#2D5A8E', s600:'#214472', s700:'#163057',
        s800:'#0C1E3C', s900:'#060F21',
        a50:'#FFF1EE',  a100:'#FFD5CC', a200:'#FFB3A3', a300:'#FF8C77',
        a400:'#FF6B52', a500:'#F24E33', a600:'#C93A22',
        n0:'#FFFFFF',   n50:'#F8FAFB',  n100:'#F1F4F7', n200:'#E2E8EF',
        n300:'#C8D2DC', n400:'#9AAABB', n500:'#6B7D8E', n600:'#4A5A6A',
        n700:'#2F3D4A', n800:'#1A2530', n900:'#0D1318',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}

