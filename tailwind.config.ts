import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#f4f1ea',
        ink: '#1f2520',
        forest: '#234b3a',
        moss: '#bfe1ca',
        line: '#d6d0c7',
      },
      boxShadow: {
        panel: '0 10px 30px rgba(24, 40, 31, 0.08)',
      },
    },
  },
  plugins: [],
}

export default config
