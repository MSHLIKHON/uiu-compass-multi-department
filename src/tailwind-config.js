window.tailwind = window.tailwind || {};
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Hind Siliguri', 'sans-serif'],
        mono: ['ui-monospace', 'monospace']
      },
      colors: {
        slate: { 50:'#FAF7F2',100:'#F3EEE6',200:'#E7DFD3',300:'#D8CCBC',400:'#8A7C6E',500:'#625A53',600:'#4E463F',700:'#3B342E',800:'#2A241F',900:'#211E1B',950:'#171412' },
        uiu: { 50:'#FDF3EC',100:'#FBE7D8',200:'#F5CBA9',300:'#EDA878',400:'#E07F3E',500:'#B54408',600:'#A83C06',700:'#8C3205',800:'#6E2804',900:'#4F1D03' }
      }
    }
  }
};
