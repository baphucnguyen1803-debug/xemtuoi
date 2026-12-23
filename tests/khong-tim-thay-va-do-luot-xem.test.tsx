/** @vitest-environment jsdom */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import { coDoLuotXem } from '../src/lib/analytics'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
})

async function ve(path: string) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    )
  })
  return host
}

describe('route "*": không tìm thấy trang', () => {
  for (const p of ['/khong-co-trang-nay', '/ket-qua-sai/abc', '/anh-tuoi/x/y']) {
    it(`${p} → "Không tìm thấy trang này" và nút Về trang đầu`, async () => {
      const h = await ve(p)
      expect(h.querySelector('h1')?.textContent).toBe('Không tìm thấy trang này')
      const nut = [...h.querySelectorAll('a')].find((a) => a.textContent === 'Về trang đầu')!
      expect(nut.getAttribute('href')).toBe('/')
      expect(nut.className).toContain('btn-primary')
    })
  }

  it('đường dẫn đúng vẫn vào trang của nó', async () => {
    const h = await ve('/nam-sinh')
    expect(h.textContent).not.toContain('Không tìm thấy trang này')
  })
})

describe('đo lượt xem: không nạp Vercel Analytics trên GitHub Pages', () => {
  it('build-pages.mjs đặt VITE_ANALYTICS=off, main.tsx chỉ nạp khi coDoLuotXem()', () => {
    const pages = readFileSync(path.resolve('scripts/build-pages.mjs'), 'utf8')
    expect(pages).toMatch(/process\.env\.VITE_ANALYTICS\s*=\s*'off'/)
    const main = readFileSync(path.resolve('src/main.tsx'), 'utf8')
    expect(main).toContain('coDoLuotXem()')
    expect(main).not.toMatch(/^import .*@vercel\/analytics/m) // chỉ nạp động
    expect(main).toContain("import('@vercel/analytics/react')")
  })

  it('bản thường (không đặt biến) thì đo; TODO-THAY.md ghi việc chọn công cụ', () => {
    expect(coDoLuotXem()).toBe(true)
    const todo = readFileSync(path.resolve('TODO-THAY.md'), 'utf8')
    expect(todo).toMatch(/công cụ đo lượt xem/)
  })
})
