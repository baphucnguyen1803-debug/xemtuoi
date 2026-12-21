/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { LaGiButton, tenMucLaGi } from '../src/components/LaGiButton'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
})

describe('nút Định nghĩa', () => {
  it('icon tròn 48px, aria-label có tên mục, bấm mở hộp giải thích dưới đáy', async () => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => {
      root!.render(<LaGiButton muc="tam_tai" />)
    })
    const nut = host.querySelector('button')!
    expect(nut.textContent).toBe('')
    expect(nut.querySelector('svg')).toBeTruthy()
    expect(nut.classList.contains('la-gi-nut')).toBe(true)
    expect(nut.getAttribute('aria-label')).toBe('Định nghĩa: Tam Tai')
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    await act(async () => {
      nut.click()
    })
    expect(nut.getAttribute('aria-expanded')).toBe('true')
    const hop = document.querySelector('[role="dialog"]')!
    expect(hop.getAttribute('aria-modal')).toBe('true')
    expect(hop.textContent).toContain('Tam Tai là gì?')
    // focus vào nút Đóng
    expect(document.activeElement?.textContent).toBe('Đóng')
    // Esc đóng và trả focus về nút
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(nut)
  })

  it('nút Đóng và chạm nền mờ đều đóng; chạm trong hộp thì không', async () => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => {
      root!.render(<LaGiButton muc="thai_tue" />)
    })
    const nut = host.querySelector('button')!
    await act(async () => {
      nut.click()
    })
    await act(async () => {
      ;(document.querySelector('.hop-giai-thich') as HTMLElement).click()
    })
    expect(document.querySelector('[role="dialog"]')).toBeTruthy()
    await act(async () => {
      ;(document.querySelector('.hop-lop') as HTMLElement).click()
    })
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    await act(async () => {
      nut.click()
    })
    await act(async () => {
      ;[...document.querySelectorAll('button')].find((b) => b.textContent === 'Đóng')!.click()
    })
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('tách tên mục từ tiêu đề', () => {
    expect(tenMucLaGi('Sao chiếu mệnh là gì?')).toBe('Sao chiếu mệnh')
    expect(tenMucLaGi('Thái Tuế')).toBe('Thái Tuế')
  })
})
