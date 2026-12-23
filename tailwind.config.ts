import type { Config } from 'tailwindcss';

const config: Config = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        auro: {
          blue: '#0061FE',
          'blue-dark': '#004AC4',
          'blue-soft': '#EEF4FF',
          green: '#009B1C',
          'green-dark': '#007B16',
          'green-soft': '#ECFDF0',
          orange: '#FF4208',
          yellow: '#FFD101',
          grey: '#8B8B8B',
          ink: '#0F172A',
          surface: '#F7FAFC',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.06), 0 8px 24px -12px rgba(0, 97, 254, 0.08)',
        elevated: '0 12px 36px -12px rgba(15, 23, 42, 0.14)',
      },
    },
  },
  plugins: [],
};

export default config;
