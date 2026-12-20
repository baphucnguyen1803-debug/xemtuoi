import { describe, expect, it } from 'vitest'
import { layoutThiepChu, MAX_TEN, MAX_LOI } from '../src/thiep/thiep-chu-layout'
import { KICH_THUOC, MAU_THIEP_V1, SAFE, LOGO_W, type MauThiepId } from '../src/thiep/types'

/** Đo giả lập gần canvas — cùng quy ước M4. */
function measure(text: string, fontPx: number, _w: 400 | 700): number {
  let w = 0
  for (const ch of [...text]) {
    const code = ch.codePointAt(0) ?? 0
    if (code > 0xffff) w += fontPx * 1.15
    else if (ch === 'W' || ch === 'M') w += fontPx * 0.82
    else if (code > 127) w += fontPx * 0.62
    else w += fontPx * 0.55
  }
  return w
}

const TEN_40 = 'NguyễnVănAaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' // đúng 40 ký tự
const LOI_DAI =
  'Chúc năm mới bình an, sức khỏe dồi dào, công việc thuận lợi, gia đình hạnh phúc, vạn sự như ý luôn luôn tươi vui.'

describe('thiệp: khối chữ trong vùng an toàn (mọi mẫu × 2 khổ)', () => {
  it('tên 40 ký tự + lời dài nhất không vượt SAFE / vùng logo', () => {
    expect([...TEN_40]).toHaveLength(MAX_TEN)
    expect(LOI_DAI.length).toBeLessThanOrEqual(MAX_LOI)

    for (const mau of MAU_THIEP_V1) {
      for (const kho of ['story', 'feed'] as const) {
        const layout = layoutThiepChu({
          kho,
          mau: mau.id as MauThiepId,
          gui: TEN_40,
          tu: TEN_40,
          loiChuc: mau.id === 'cau-doi' ? '' : LOI_DAI,
          measure,
        })
        const { w, h } = KICH_THUOC[kho]
        const logoZoneTop = h - SAFE - 140

        expect(layout.textX, `${mau.id}/${kho} textX`).toBeGreaterThanOrEqual(SAFE)
        expect(layout.textX + layout.textW, `${mau.id}/${kho} textRight`).toBeLessThanOrEqual(
          w - SAFE + 1,
        )
        expect(layout.guiY, `${mau.id}/${kho} guiY`).toBeGreaterThanOrEqual(SAFE - 1)
        expect(layout.textBlockBottom, `${mau.id}/${kho} textBottom`).toBeLessThanOrEqual(
          logoZoneTop + 8,
        )
        // Logo góc dưới phải: khối chữ không đè vùng logo
        expect(layout.textBlockBottom).toBeLessThanOrEqual(h - SAFE - LOGO_W / 2)

        // Con giáp ~50% bề ngang (cho phép fit nhỏ hơn khi chật)
        expect(layout.giapSize).toBeLessThanOrEqual(Math.round(w * 0.5) + 1)
        expect(layout.giapSize).toBeGreaterThanOrEqual(140)

        if (mau.id === 'giao-thua') {
          const top = layout.giapCy - layout.giapSize / 2
          expect(top, `giao-thua/${kho} giap top`).toBeGreaterThanOrEqual(h * 0.3 - 1)
        }
      }
    }
  })
})
