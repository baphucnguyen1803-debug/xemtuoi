import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, 'src'),
      '@vendor': path.resolve(rootDir, 'vendor'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/thiep-snapshot.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**'],
  },
})
