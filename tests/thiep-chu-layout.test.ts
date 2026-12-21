import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  catTuDai,
  layoutTenDong,
  layoutThiepChu,
  LOGO_ZONE_H,
  MAX_TEN,
  MIN_GUI_FONT,
  MIN_LOI_FONT,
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
    if (code > 0xffff) w += fontPx * 1.15
    else if (ch === 'W' || ch === 'M') w += fontPx * 0.82
    else if (code > 127) w += fontPx * 0.62
    else w += fontPx * 0.55
  }
  return w
}

const TEN_20 = 'Nguyễn Thị Ánh Tuyết'
/** 40 ký tự có dấu (kể cả khoảng trắng) */
const TEN_40 = 'Ông bà nội ngoại và cả đại gia đình yêu!'
const TEN_DAI = 'Ông bà nội ngoại và cả đại gia đình yêu thương'

describe('layoutThiepChu — khối chữ không tràn', () => {
  it('tên 40 ký tự có dấu', () => {
    expect([...TEN_40].length).toBe(40)
    expect(MAX_TEN).toBe(40)
  })

  it('tên 40 ký tự có dấu vừa mọi mẫu × 2 khổ', () => {
    for (const mau of MAU_THIEP_V1.map((m) => m.id) as MauThiepId[]) {
      for (const kho of ['story', 'feed'] as const) {
        const layout = layoutThiepChu({
          kho,
          mau,
          gui: TEN_40,
          tu: TEN_40,
          loiChuc: mau === 'cau-doi' ? '' : 'Chúc mừng năm mới an khang',
          measure,
        })
        const label = `${mau}/${kho}`
        expect(layout.guiLayout.fontSize, label).toBeGreaterThanOrEqual(MIN_GUI_FONT)
        expect(layout.tuLayout.fontSize, label).toBeGreaterThanOrEqual(MIN_GUI_FONT)
        expect(layout.guiLayout.lines.length, label).toBeLessThanOrEqual(2)
        expect(layout.textBlockBottom, label).toBeLessThanOrEqual(layout.textBottomLimit + 0.5)
      }
    }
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
          expect(layout.loiSize, label).toBeGreaterThanOrEqual(MIN_LOI_FONT[kho])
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
  it('MAX_TEN = 40; tên 40 ký tự giảm cỡ rồi xuống 2 dòng', () => {
    expect([...TEN_40].length).toBe(MAX_TEN)
    expect([...TEN_DAI].length).toBeGreaterThan(MAX_TEN) // dán quá → báo, cắt còn 40
    const textW = 400
    const ten = [...TEN_DAI].slice(0, MAX_TEN).join('')
    for (const t of [ten, TEN_40]) {
      const layout = layoutTenDong('Gửi: ', t, textW, 48, measure)
      expect(layout.fontSize).toBeGreaterThanOrEqual(MIN_GUI_FONT)
      expect(layout.lines.length).toBeLessThanOrEqual(2)
      for (const line of layout.lines) {
        expect(measure(line, layout.fontSize, 700)).toBeLessThanOrEqual(textW + 1)
      }
    }
  })
})

describe('wrapLines và loiQuaDai sau fit', () => {
  it('từ dài hơn textW thì cắt theo ký tự', () => {
    const word = 'A'.repeat(80)
    const parts = catTuDai(word, 200, 42, measure)
    expect(parts.length).toBeGreaterThan(1)
    const lines = wrapLines(word, 200, 42, measure, 0)
    expect(lines.length).toBeGreaterThan(1)
    expect(lines.join('')).toBe(word)
  })

  it('120 ký tự có emoji × mọi mẫu × 2 khổ: hiện đủ hoặc loiQuaDai', () => {
    const chars: string[] = []
    while (chars.length < 120) chars.push(chars.length % 2 === 0 ? '🎉' : 'W')
    const padded = chars.slice(0, 120).join('')
    expect([...padded].length).toBe(120)

    for (const mau of MAU_THIEP_V1.map((m) => m.id) as MauThiepId[]) {
      if (mau === 'cau-doi') continue
      for (const kho of ['story', 'feed'] as const) {
        const layout = layoutThiepChu({
          kho,
          mau,
          gui: 'Bố mẹ',
          tu: 'Con',
          loiChuc: padded,
          measure,
        })
        const label = `${mau}/${kho}`
        const full = wrapLines(padded, layout.textW, layout.loiSize, measure, 0)
        if (layout.loiQuaDai) {
          expect(full.length, label).toBeGreaterThan(layout.maxLoiLines)
          expect(layout.loiLinesFull, label).toBe(full.length)
        } else {
          // Hiện đủ chữ — số dòng layout = wrap đủ
          expect(layout.loiLines.length, label).toBe(full.length)
          expect(layout.loiLinesFull, label).toBe(full.length)
        }
      }
    }
  })

  it('loiQuaDai tính sau fit theo loiSize và maxLoiLines cuối', () => {
    const noSpace = 'W'.repeat(120)
    const layout = layoutThiepChu({
      kho: 'feed',
      mau: 'troi-xanh-mai-vang',
      gui: 'Bố',
      tu: 'Con',
      loiChuc: noSpace,
      measure,
    })
    const full = wrapLines(noSpace, layout.textW, layout.loiSize, measure, 0)
    expect(layout.loiQuaDai).toBe(full.length > layout.maxLoiLines)
    expect(layout.loiLinesFull).toBe(full.length)
  })
})
