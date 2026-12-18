import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { chuDaiNhatTrongDai, layoutCauDoi, tachChu } from '../src/thiep/cau-doi-layout'

type CauDoi = { ve_1: string; ve_2: string }

const data = JSON.parse(
  readFileSync(path.resolve('data/cau-chuc.json'), 'utf8'),
) as { cau_doi: CauDoi[] }

describe('câu đối vẽ dọc theo chữ', () => {
  it('tách theo khoảng trắng, không theo ký tự', () => {
    expect(tachChu('Xuân về phúc lộc đầy nhà ấm')).toEqual([
      'Xuân',
      'về',
      'phúc',
      'lộc',
      'đầy',
      'nhà',
      'ấm',
    ])
    expect(tachChu('Xuân về phúc lộc đầy nhà ấm')).toHaveLength(7)
  })

  it('vế dài nhất vừa dải đỏ ở cả story và feed, không chạm Gửi/Từ', () => {
    let longest = ''
    for (const cd of data.cau_doi) {
      for (const ve of [cd.ve_1, cd.ve_2]) {
        if (ve.length > longest.length) longest = ve
      }
    }
    expect(tachChu(longest).length).toBe(7)

    for (const kho of ['story', 'feed'] as const) {
      const layout = layoutCauDoi(kho)
      expect(layout.stripBottom).toBeLessThanOrEqual(layout.guiTuTop)
      const check = chuDaiNhatTrongDai(longest, kho)
      expect(check.fits, `${kho}: used ${check.usedHeight} > strip ${check.stripHeight}`).toBe(
        true,
      )
      expect(check.usedHeight).toBeLessThanOrEqual(layout.stripHeight + 0.5)
      // Dải kết thúc trước khối Gửi/Từ
      expect(layout.stripBottom + check.usedHeight - layout.stripHeight).toBeLessThanOrEqual(
        layout.guiTuTop,
      )
    }
  })

  it('tự giảm cỡ chữ / nới dải để chữ rộng nhất chừa lề 12 px (feed)', () => {
    const ve1 = 'Xuân về phúc lộc đầy nhà ấm'
    const ve2 = 'Xuân sang tài lộc đến muôn nhà'
    // Giả lập chữ rất rộng → layout phải nới strip hoặc giảm font
    const measure = (text: string, fontSize: number) => text.length * fontSize * 0.72
    const layout = layoutCauDoi('feed', { ve1, ve2, measure })
    const widest = layout.widestWord
    const ww = measure(widest, layout.fontSize)
    expect(ww).toBeLessThanOrEqual(layout.stripWidth - layout.marginTrongDai * 2 + 0.5)
    const check = chuDaiNhatTrongDai(ve1, 'feed', measure)
    expect(check.fontFitsWidth).toBe(true)
  })
})
