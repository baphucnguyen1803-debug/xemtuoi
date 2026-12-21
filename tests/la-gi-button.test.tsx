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
  it('chữ "Định nghĩa", aria-label có tên mục, bấm mở giải thích', async () => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => {
      root!.render(<LaGiButton muc="tam_tai" />)
    })
    const nut = host.querySelector('button')!
    expect(nut.textContent).toBe('Định nghĩa')
    expect(nut.getAttribute('aria-label')).toBe('Định nghĩa: Tam Tai')
    expect(document.body.textContent).not.toContain('Là gì')
    await act(async () => {
      nut.click()
    })
    expect(nut.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('[role="note"]')?.textContent).toContain('Tam Tai là gì?')
  })

  it('tách tên mục từ tiêu đề', () => {
    expect(tenMucLaGi('Sao chiếu mệnh là gì?')).toBe('Sao chiếu mệnh')
    expect(tenMucLaGi('Thái Tuế')).toBe('Thái Tuế')
  })
})
