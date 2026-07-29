import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#111827',
        canvas: '#f7f8fa',
        brand: { 50: '#f0f5ff', 500: '#3155d9', 600: '#2645bd' },
      },
      boxShadow: { card: '0 1px 2px rgba(16, 24, 40, .04), 0 1px 3px rgba(16, 24, 40, .08)' },
    },
  },
  plugins: [],
} satisfies Config;
