import type { Config } from 'tailwindcss';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0f1117',
          muted: '#6b7280',
        },
        surface: {
          DEFAULT: '#ffffff',
          alt: '#f8fafc',
        },
        border: '#e2e8f0',
        accent: {
          DEFAULT: '#2563eb',
          hover: '#1d4ed8',
        },
        success: '#16a34a',
        warning: '#d97706',
        danger: '#dc2626',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config;
