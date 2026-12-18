import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { layoutThiepChu, LOGO_ZONE_H } from '../src/thiep/thiep-chu-layout'
import { KICH_THUOC, MAU_THIEP_V1, SAFE, type MauThiepId } from '../src/thiep/types'

type CauChuc = { noi_dung: string }

const data = JSON.parse(readFileSync(path.resolve('data/cau-chuc.json'), 'utf8')) as {
  cau_chuc: CauChuc[]
}

/** Đo giả lập: ký tự có dấu hơi rộng hơn ASCII. */
function measure(text: string, fontPx: number, _weight: 400 | 700): number {
  let w = 0
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0
    w += code > 127 ? fontPx * 0.62 : fontPx * 0.52
  }
  return w
}

const TEN_20 =
  'Nguyễn Văn Hoàng' // 16 chars with diacritics — pad to 20
const TEN_20_FULL = 'Nguyễn Thị Ánh Tuyết' // 20 ký tự có dấu (kể cả khoảng trắng)

describe('layoutThiepChu — khối chữ không tràn', () => {
  it('tên 20 ký tự có dấu', () => {
    expect([...TEN_20_FULL].length).toBe(20)
  })

  it('câu dài nhất × mọi mẫu × 2 khổ: khối chữ trong vùng cho phép', () => {
    let longest = ''
    for (const c of data.cau_chuc) {
      if (c.noi_dung.length > longest.length) longest = c.noi_dung
    }
    expect(longest.length).toBeGreaterThan(40)

    const maus = MAU_THIEP_V1.map((m) => m.id) as MauThiepId[]
    for (const mau of maus) {
      for (const kho of ['story', 'feed'] as const) {
        const { h } = KICH_THUOC[kho]
        const layout = layoutThiepChu({
          kho,
          mau,
          gui: TEN_20_FULL,
          tu: TEN_20_FULL,
          loiChuc: mau === 'cau-doi' ? '' : longest,
          measure,
        })

        const label = `${mau}/${kho}`

        // Không vào vùng logo + tên miền
        expect(layout.textBlockBottom, label).toBeLessThanOrEqual(h - SAFE - LOGO_ZONE_H + 0.5)
        expect(layout.textBlockBottom, label).toBeLessThanOrEqual(layout.textBottomLimit + 0.5)

        // Nằm dưới đáy con giáp (cau-doi dùng dải riêng — giap vẫn có)
        if (mau !== 'cau-doi') {
          expect(layout.textBlockTop, label).toBeGreaterThanOrEqual(layout.giapBottom + 20)
        }

        // Trong inset bao-li-xi / tem-thu
        expect(layout.textBlockTop, label).toBeGreaterThanOrEqual(layout.contentInset.top - 1)
        expect(layout.textBlockBottom, label).toBeLessThanOrEqual(layout.contentInset.bottom + 0.5)
        expect(layout.textX, label).toBeGreaterThanOrEqual(layout.contentInset.left - 1)
        expect(layout.textX + layout.textW, label).toBeLessThanOrEqual(
          layout.contentInset.right + 1,
        )

        // Lời chúc không nhỏ hơn 42 (trừ cau-doi không có lời)
        if (mau !== 'cau-doi') {
          expect(layout.loiSize, label).toBeGreaterThanOrEqual(42)
        }

        // Khối chữ không vượt quá khoảng trống
        expect(layout.textBlockH, label).toBeLessThanOrEqual(
          layout.textBottomLimit - layout.textTopMin + 1,
        )
      }
    }
  })

  it('feed (1080×1350) dùng chiều cao thật — khối chữ không tràn đáy', () => {
    const longest = data.cau_chuc.reduce(
      (a, b) => (a.noi_dung.length >= b.noi_dung.length ? a : b),
      data.cau_chuc[0],
    ).noi_dung
    const layout = layoutThiepChu({
      kho: 'feed',
      mau: 'troi-xanh-mai-vang',
      gui: TEN_20_FULL,
      tu: TEN_20,
      loiChuc: longest,
      measure,
    })
    expect(layout.h).toBe(1350)
    expect(layout.textBlockBottom).toBeLessThanOrEqual(1350 - SAFE - LOGO_ZONE_H)
    expect(layout.giapSize).toBeLessThanOrEqual(300)
  })
})
