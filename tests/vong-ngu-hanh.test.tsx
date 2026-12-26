/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { VongNguHanh } from '../src/components/VongNguHanh'
import { KHAC, SINH, type NguHanh } from '../src/lib/menh-mau'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null
async function ve(ban: NguHanh, nam: NguHanh) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root!.render(<VongNguHanh hanhBan={ban} hanhNam={nam} />))
  return host
}
afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
})

const HANH: NguHanh[] = ['kim', 'moc', 'thuy', 'hoa', 'tho']

describe('vòng ngũ hành', () => {
  it('đủ 5 mũi tên sinh, 5 mũi tên khắc, đúng chiều', async () => {
    const h = await ve('hoa', 'thuy')
    for (const [loai, bang] of [['sinh', SINH], ['khac', KHAC]] as const) {
      const g = [...h.querySelectorAll(`[data-loai="${loai}"]`)]
      expect(g).toHaveLength(5)
      for (const e of g) expect(e.getAttribute('data-den')).toBe(bang[e.getAttribute('data-tu') as NguHanh])
    }
  })

  const MONG: Record<NguHanh, string> = {
    kim: 'sinh kim>thuy',
    moc: 'sinh thuy>moc',
    thuy: '',
    hoa: 'khac thuy>hoa',
    tho: 'khac tho>thuy',
  }
  for (const ban of HANH) {
    it(`mệnh ${ban} với năm 2027 (Thuỷ): làm nổi "${MONG[ban] || 'không mũi tên nào'}"`, async () => {
      const h = await ve(ban, 'thuy')
      const noi = [...h.querySelectorAll('[data-noi]')].map(
        (e) => `${e.getAttribute('data-loai')} ${e.getAttribute('data-tu')}>${e.getAttribute('data-den')}`,
      )
      expect(noi).toEqual(MONG[ban] ? [MONG[ban]] : [])
      const nhan = [...h.querySelectorAll('[data-nhan]')].map((e) => e.getAttribute('data-nhan'))
      expect(nhan).toContain('Bạn')
      expect(nhan).toContain('2027')
    })
  }

  it('nhãn vẽ sau mọi đường và mọi viên ngọc nên không bị đè', async () => {
    const h = await ve('tho', 'thuy')
    const nhan = h.querySelector('[data-nhan="khắc"]')!
    for (const e of h.querySelectorAll('[data-loai], [data-hanh]')) {
      expect(e.compareDocumentPosition(nhan) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })
})
