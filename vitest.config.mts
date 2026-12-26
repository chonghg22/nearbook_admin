import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: [
      // Next provides this marker at build time; it has no runtime of its own.
      { find: 'server-only', replacement: path.resolve(import.meta.dirname, 'tests/server-only.ts') },
      { find: /^@\//, replacement: `${import.meta.dirname}/` },
    ],
  },
  // tsconfig keeps JSX for Next; tests need it compiled.
  oxc: { jsx: { runtime: 'automatic' } },
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
})
