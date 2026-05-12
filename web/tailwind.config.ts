import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './providers/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#1A1A1A',
        card: '#242424',
        border: '#333333',
        muted: '#A1A1AA',
        primary: '#FFFFFF',
        accent: '#3B82F6',
        'accent-hover': '#2563EB',
        danger: '#EF4444',
        success: '#22C55E',
        warning: '#F59E0B',
      },
    },
  },
  plugins: [],
};

export default config;
