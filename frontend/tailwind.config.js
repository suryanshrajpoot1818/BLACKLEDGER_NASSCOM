/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          main: '#111312',
          secondary: '#191C19',
          surface: '#20231F',
          surfaceHover: '#262A25',
          elevated: '#2A2E29',
        },
        text: {
          primary: '#EAE6DA',
          secondary: '#96998F',
          muted: '#686B63',
        },
        accent: {
          lime: '#C5F36B',
          limeHover: '#B2E057',
          orange: '#D97845',
          coral: '#E36D63',
        },
        border: {
          DEFAULT: '#353932',
          subtle: '#262A25',
          strong: '#464C42',
        }
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'terminal': '0 4px 20px -2px rgba(0, 0, 0, 0.7)',
        'lime-glow': '0 0 15px -3px rgba(197, 243, 107, 0.15)',
        'orange-glow': '0 0 15px -3px rgba(217, 120, 69, 0.15)',
        'coral-glow': '0 0 15px -3px rgba(227, 109, 99, 0.15)',
      }
    },
  },
  plugins: [],
}
