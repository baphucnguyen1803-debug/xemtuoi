import { defineConfig, type Plugin } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

function chuanBase(raw: string | undefined): string {
  const value = (raw && raw.trim()) || '/'
  if (value === '/') return '/'
  const withLead = value.startsWith('/') ? value : `/${value}`
  return withLead.endsWith('/') ? withLead : `${withLead}/`
}

function siteUrlTuEnv(): string {
  const raw = (process.env.VITE_SITE_URL || 'https://tuoi.tripleb.blog').trim()
  return raw.replace(/\/$/, '')
}

/** Font trong public/: url('/fonts/...') → BASE_URL. */
function rebaseFontUrls(base: string): Plugin {
  return {
    name: 'rebase-font-urls',
    transform(code, id) {
      if (!id.includes('fonts.css')) return null
      if (base === '/') return null
      return code.replace(/url\((['"]?)\/fonts\//g, `url($1${base}fonts/`)
    },
  }
}

function siteUrlHtml(): Plugin {
  return {
    name: 'site-url-html',
    transformIndexHtml(html) {
      return html.replaceAll('%SITE_URL%', siteUrlTuEnv())
    },
  }
}

/** Các file test mở Chrome thật (puppeteer). */
const TEST_TRINH_DUYET = ['tests/*-trinh-duyet.test.ts', 'tests/nut-man-hinh-dau.test.ts']

export default defineConfig({
  base: chuanBase(process.env.VITE_BASE),
  plugins: [react(), rebaseFontUrls(chuanBase(process.env.VITE_BASE)), siteUrlHtml()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, 'src'),
      '@vendor': path.resolve(rootDir, 'vendor'),
    },
  },
  build: {
    target: ['es2019', 'safari14'],
  },
  test: {
    environment: 'node',
    // Test mở Chrome chạy lần lượt, mỗi lúc một Chrome: mở cả chục Chrome cùng lúc thì trang có thể bị đóng giữa chừng.
    projects: [
      {
        extends: true,
        test: {
          name: 'thuong',
          include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
          exclude: ['tests/thiep-snapshot.test.ts', ...TEST_TRINH_DUYET],
        },
      },
      {
        extends: true,
        test: {
          name: 'trinh-duyet',
          include: TEST_TRINH_DUYET,
          pool: 'forks',
          poolOptions: { forks: { singleFork: true } },
        },
      },
    ],
  },
})
