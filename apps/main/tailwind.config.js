import { theme, safelist, plugins } from '../../tailwind.config.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
    '../../packages/access/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme,
  safelist,
  plugins,
};
