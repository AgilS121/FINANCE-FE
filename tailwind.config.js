/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Poppins', 'ui-sans-serif', 'system-ui'],
        display: ['Montserrat', 'ui-sans-serif'],
      },
      colors: {
        navy:    { 50:'#E6E9FB',100:'#C0C8F5',200:'#97A5EE',300:'#6D81E8',400:'#4460E3',500:'#001ED2',600:'#001BBF',700:'#0015A3',800:'#000F87',900:'#000043' },
        gray:    { 50:'#FFFEFF',100:'#F6F7F8',200:'#EAECEE',300:'#D5D9DC',400:'#B1B8BC',500:'#787E7F',600:'#5F6567',700:'#485056',800:'#323A40',900:'#232933' },
        success: { 50:'#DCF6EA',500:'#30CE84',600:'#28B873' },
        danger:  { 50:'#FFF0F3',500:'#FF4D6D',600:'#E84060' },
        warning: { 50:'#FFF8EC',500:'#D2A03A',600:'#B88E30' },
        info:    { 50:'#E3F2FD',500:'#2196F3',600:'#1A7FD8' },
      },
      boxShadow: { card: '0px 4px 35px 0px rgba(112,144,176,0.25)' },
    },
  },
  plugins: [],
}
