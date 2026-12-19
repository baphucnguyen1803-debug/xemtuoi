import { describe, expect, it } from 'vitest'
import {
  doRongChuTem,
  kinhLupTitleBox,
  temChuNamTrongVong,
  temDauBuuDienLayout,
  temStampNenTrenCanvas,
  temStampTrenCanvas,
  TEM_CHU_DONG,
  TEM_LE_PHAI_STORY,
  TEM_PHONG_CHU,
  TEM_R_STORY_CU,
} from '../src/thiep/veThiep'
import { SAFE } from '../src/thiep/types'

describe('tem-thu stamp trên canvas', () => {
  it('story: vòng cách mép phải ≥ 80 px, trong vùng an toàn', () => {
    const w = 1080
    const h = 1920
    const s = temStampTrenCanvas('story', w, h)
    expect(w - (s.cx + s.r + 3)).toBeGreaterThanOrEqual(TEM_LE_PHAI_STORY)
    expect(s.cy - s.r - 3).toBeGreaterThanOrEqual(SAFE - 1)
    expect(s.r).toBeGreaterThan(TEM_R_STORY_CU)
  })

  it('feed: vòng mới nằm góc trên phải, không cắt mép', () => {
    const s = temStampTrenCanvas('feed', 1080, 1350)
    expect(s.cx).toBeGreaterThan(800)
    expect(s.cy).toBeLessThan(280)
    expect(s.cx + s.r + 3).toBeLessThanOrEqual(1080)
    expect(s.cy - s.r - 3).toBeGreaterThanOrEqual(48)
  })

  it('chữ gấp rưỡi và vẫn nằm trọn trong vòng story và feed', () => {
    for (const kho of ['story', 'feed'] as const) {
      const { w, h } = kho === 'story' ? { w: 1080, h: 1920 } : { w: 1080, h: 1350 }
      const layout = temDauBuuDienLayout(kho, w, h, doRongChuTem)
      const rCu = kho === 'story' ? TEM_R_STORY_CU : temStampNenTrenCanvas(kho, w, h).r
      const fontGoc = temChuNamTrongVong(rCu, doRongChuTem).font
      expect(layout.fontGoc).toBe(fontGoc)
      expect(layout.font).toBe(Math.round(fontGoc * TEM_PHONG_CHU))
      expect(layout.lines).toEqual([...TEM_CHU_DONG])
      expect(layout.r).toBeGreaterThan(rCu)
      const d = layout.lineGap / 2 + layout.font * 0.55
      const inner = layout.r - 8
      const chord = 2 * Math.sqrt(inner * inner - d * d)
      for (const line of layout.lines) {
        expect(doRongChuTem(line, layout.font), `${kho} ${line}`).toBeLessThanOrEqual(chord + 0.5)
      }
    }
  })
})

describe('kinh-lup tiêu đề ngoài vòng', () => {
  it('hộp tiêu đề nằm trên, vòng kính bắt đầu bên dưới', () => {
    const box = kinhLupTitleBox('story', 1080, 1920)
    expect(box.boxY).toBeGreaterThan(200)
    expect(box.boxY + box.boxH).toBeLessThan(1920 * 0.45)
  })
})
