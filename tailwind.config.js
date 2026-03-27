/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './apps/**/*.{js,ts,jsx,tsx}',
    './packages/ui/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0052CC',
        accent: '#C77DDB',
        neutral: '#F8F9FA',
        charcoal: '#24272a',
        'pastel-blue-light': '#B8D4F1',
        'pastel-blue': '#9BC4E9',
        'pastel-lavender-light': '#D5C6E8',
        'pastel-lavender': '#C2A9D9',
      },
      fontFamily: {
        sans: ['Inter', 'Arial', 'sans-serif'],
      },
      keyframes: {
        confetti: {
          '0%':   { transform: 'translateY(-10px) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: '0' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(1rem)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        marquee: {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        confetti: 'confetti 1.4s ease-in forwards',
        slideUp:  'slideUp 0.25s ease-out forwards',
        marquee:  'marquee 25s linear infinite',
      },
    },
  },
  safelist: [
    {
      pattern: /^(bg|text|border)-(primary|accent|neutral|charcoal)/,
    },
    {
      pattern:
        /^(bg|text|border)-(blue|purple|green|red|yellow|orange|gray)-(50|100|200|300|400|500|600|700|800|900)/,
    },
  ],
  plugins: [],
};
