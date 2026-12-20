/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../src/thiep/veThiep', () => ({
  veThiep: async () => undefined,
  canvasToJpegBlob: async () => new Blob(['jpeg'], { type: 'image/jpeg' }),
  canvasToJpegDataUrl: () => 'data:image/jpeg;base64,xx',
}))

vi.mock('../src/components/ConGiapView', () => ({
  ConGiapView: () => null,
}))

let root: Root | null = null
let host: HTMLDivElement | null = null
let scrollYGia = 0

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

describe('chuyển trang', () => {
  it('cuộn trang đầu rồi bấm Làm thiệp ngay thì về đầu trang', async () => {
    scrollYGia = 0
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => scrollYGia })
    window.scrollTo = ((...args: unknown[]) => {
      const y = typeof args[0] === 'object' && args[0] !== null ? Number((args[0] as ScrollToOptions).top ?? 0) : Number(args[1] ?? 0)
      scrollYGia = y
    }) as typeof window.scrollTo

    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => {
      root!.render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>,
      )
    })

    scrollYGia = 836
    const nut = [...document.querySelectorAll('a')].find((a) => a.textContent === 'Làm thiệp ngay')
    expect(nut).toBeTruthy()
    await act(async () => {
      nut!.click()
    })
    expect(scrollYGia).toBe(0)
    expect(document.body.textContent).toContain('Làm thiệp Tết')
  })
})
