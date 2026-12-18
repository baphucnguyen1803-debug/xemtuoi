import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  catTuDai,
  layoutTenDong,
  layoutThiepChu,
  loiChucCoVua,
  LOGO_ZONE_H,
  MAX_TEN,
  MIN_GUI_FONT,
  uocLuongTextW,
  wrapLines,
} from '../src/thiep/thiep-chu-layout'
import { KICH_THUOC, MAU_THIEP_V1, SAFE, type MauThiepId } from '../src/thiep/types'

type CauChuc = { noi_dung: string }

const data = JSON.parse(readFileSync(path.resolve('data/cau-chuc.json'), 'utf8')) as {
  cau_chuc: CauChuc[]
}

function measure(text: string, fontPx: number, _weight: 400 | 700): number {
  let w = 0
  for (const ch of [...text]) {
    const code = ch.codePointAt(0) ?? 0
    if (code > 0xffff) w += fontPx * 1.15 // emoji
    else if (ch === 'W' || ch === 'M') w += fontPx * 0.82
    else if (code > 127) w += fontPx * 0.62
    else w += fontPx * 0.55
  }
  return w
}

const TEN_20 = 'Nguyễn Thị Ánh Tuyết'
const TEN_DAI = 'Ông bà nội ngoại và cả đại gia'
const TEN_W25 = 'W'.repeat(25)

describe('layoutThiepChu — khối chữ không tràn', () => {
  it('tên 20 ký tự có dấu', () => {
    expect([...TEN_20].length).toBe(20)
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
          gui: TEN_20,
          tu: TEN_20,
          loiChuc: mau === 'cau-doi' ? '' : longest,
          measure,
        })
        const label = `${mau}/${kho}`
        expect(layout.textBlockBottom, label).toBeLessThanOrEqual(h - SAFE - LOGO_ZONE_H + 0.5)
        expect(layout.textBlockBottom, label).toBeLessThanOrEqual(layout.textBottomLimit + 0.5)
        expect(layout.textBlockTop, label).toBeGreaterThanOrEqual(layout.contentInset.top - 1)
        expect(layout.textBlockBottom, label).toBeLessThanOrEqual(layout.contentInset.bottom + 0.5)
        if (mau !== 'cau-doi') {
          expect(layout.loiSize, label).toBeGreaterThanOrEqual(42)
        }
      }
    }
  })

  it('story căn khối chữ giữa đáy giáp và vùng logo', () => {
    const longest = data.cau_chuc.reduce(
      (a, b) => (a.noi_dung.length >= b.noi_dung.length ? a : b),
      data.cau_chuc[0],
    ).noi_dung
    const layout = layoutThiepChu({
      kho: 'story',
      mau: 'troi-xanh-mai-vang',
      gui: 'Bố mẹ',
      tu: 'Con',
      loiChuc: longest.slice(0, 60),
      measure,
    })
    const mid = (layout.textTopMin + layout.textBottomLimit) / 2
    const blockMid = (layout.textBlockTop + layout.textBlockBottom) / 2
    expect(Math.abs(blockMid - mid)).toBeLessThan(layout.textBlockH / 2 + 2)
  })
})

describe('tên Gửi/Từ', () => {
  it('giới hạn 25 ký tự; tên dài giảm cỡ rồi xuống 2 dòng', () => {
    expect([...TEN_DAI].length).toBeGreaterThan(MAX_TEN) // ô nhập sẽ cắt
    expect(TEN_W25.length).toBe(25)
    const textW = 400
    for (const ten of [TEN_DAI.slice(0, MAX_TEN), TEN_W25]) {
      const layout = layoutTenDong('Gửi: ', ten, textW, 48, measure)
      expect(layout.fontSize).toBeGreaterThanOrEqual(MIN_GUI_FONT)
      expect(layout.lines.length).toBeLessThanOrEqual(2)
      for (const line of layout.lines) {
        expect(measure(line, layout.fontSize, 700)).toBeLessThanOrEqual(textW + 1)
      }
    }
    const full = layoutThiepChu({
      kho: 'feed',
      mau: 'troi-xanh-mai-vang',
      gui: TEN_DAI.slice(0, MAX_TEN),
      tu: TEN_W25,
      loiChuc: 'Chúc mừng năm mới',
      measure,
    })
    expect(full.guiLayout.fontSize).toBeGreaterThanOrEqual(MIN_GUI_FONT)
    expect(full.tuLayout.fontSize).toBeGreaterThanOrEqual(MIN_GUI_FONT)
    expect(full.guiLayout.lines.length).toBeLessThanOrEqual(2)
    expect(full.tuLayout.lines.length).toBeLessThanOrEqual(2)
  })
})

describe('wrapLines và lời quá dài', () => {
  it('từ dài hơn textW thì cắt theo ký tự', () => {
    const word = 'A'.repeat(80)
    const parts = catTuDai(word, 200, 42, measure)
    expect(parts.length).toBeGreaterThan(1)
    for (const p of parts) {
      expect(measure(p, 42, 400)).toBeLessThanOrEqual(200 + 1)
    }
    const lines = wrapLines(word, 200, 42, measure, 0)
    expect(lines.length).toBeGreaterThan(1)
    expect(lines.join('')).toBe(word)
  })

  it('120 ký tự không dấu cách → loiChucCoVua false (không cắt âm thầm)', () => {
    const noSpace = 'W'.repeat(120)
    expect(noSpace.length).toBe(120)
    const textW = uocLuongTextW('feed', 'troi-xanh-mai-vang')
    const lines = wrapLines(noSpace, textW, 42, measure, 0)
    expect(lines.length).toBeGreaterThan(5)
    expect(loiChucCoVua(noSpace, textW, measure, 5, 42)).toBe(false)
  })

  it('120 ký tự có emoji → loiChucCoVua false khi quá nhiều dòng', () => {
    // 60 emoji (~2 code units mỗi cái trong UTF-16) + chữ → 120 ký tự đếm theo [...str]
    const chars: string[] = []
    while (chars.length < 120) chars.push(chars.length % 2 === 0 ? '🎉' : 'W')
    const padded = chars.slice(0, 120).join('')
    expect([...padded].length).toBe(120)
    const textW = uocLuongTextW('feed', 'troi-xanh-mai-vang')
    const lines = wrapLines(padded, textW, 42, measure, 0)
    expect(lines.length).toBeGreaterThan(5)
    expect(loiChucCoVua(padded, textW, measure, 5, 42)).toBe(false)
  })
})
