import { describe, expect, it } from 'vitest'
import { giaoNhau, layoutThiepVe, trongSafe, type Rect } from '../src/thiep/thiep-ve-layout'
import { MAU_THIEP_V1, type KhoThiep, type MauThiepId } from '../src/thiep/types'

const TEN_40 = [...'Nguyễn Thị Mai Anh Hương Lan Quỳnh Dao thêm chữ'].slice(0, 40).join('')
const LOI_120 = (() => {
  let s =
    'Con chúc bố mẹ năm mới mạnh khỏe, bớt lo toan, dành nhiều thời gian hơn cho những niềm vui của riêng mình và cả nhà.'
  while ([...s].length < 120) s += ' Vui.'
  return [...s].slice(0, 120).join('')
})()

const LOI_180 = (() => {
  let s =
    'Năm mới về, con chỉ mong bố mẹ luôn mạnh khỏe, ăn ngon ngủ yên, sáng nào cũng thức dậy với nụ cười và chiều nào cũng có con cháu quây quần bên mâm cơm ấm.'
  while ([...s].length < 180) s += ' Vui nhé.'
  return [...s].slice(0, 180).join('')
})()

const BO_QUA = new Set([
  'khung|hero',
  'khung|chan',
  'dau-buu-dien|hero',
  'khung|gui',
  'khung|loi',
  'khung|ky',
  'khung|title',
  'khung|eyebrow',
  'khung|lien-1',
  'khung|lien-2',
])

function khoa(a: string, b: string) {
  return [a, b].sort().join('|')
}

describe('layout thiệp không chồng khối', () => {
  it('tên 40 ký tự và lời chúc 120 ký tự nằm đúng độ dài', () => {
    expect([...TEN_40]).toHaveLength(40)
    expect([...LOI_120]).toHaveLength(120)
    expect([...LOI_180]).toHaveLength(180)
  })

  for (const [tenLoi, LOI] of [['120 ký tự', LOI_120], ['180 ký tự', LOI_180]] as const) {
  for (const mau of MAU_THIEP_V1) {
    for (const kho of ['story', 'feed'] as KhoThiep[]) {
      it(`${mau.id} ${kho} lời ${tenLoi}: khối không giao nhau và nằm trong vùng an toàn`, () => {
        const layout = layoutThiepVe({
          mau: mau.id as MauThiepId,
          kho,
          gui: TEN_40,
          tu: TEN_40,
          loiChuc: LOI,
          ve1: 'Xuân về phúc lộc đầy nhà ấm',
          ve2: 'Tết đến an khang khắp chốn vui',
        })
        const chu = layout.rects.filter((r) => !r.id.startsWith('trang-tri') && r.id !== 'khung' && r.id !== 'hero')
        for (const r of chu) {
          expect(trongSafe(r, layout.safe), `${r.id} ngoài vùng an toàn`).toBe(true)
        }
        if (layout.frame) {
          for (const r of chu) {
            const leTrai = r.id === 'chan' && kho === 'feed' ? 16 : 40
            const lePhai = r.id === 'chan' && kho === 'feed' ? 16 : 40
            const leDay = r.id === 'chan' ? (kho === 'feed' ? 16 : 40) : 40
            expect(r.x, `${r.id} sát khung trái`).toBeGreaterThanOrEqual(layout.frame.x + leTrai)
            expect(r.x + r.w, `${r.id} sát khung phải`).toBeLessThanOrEqual(layout.frame.x + layout.frame.w - lePhai)
            expect(r.y, `${r.id} sát khung trên`).toBeGreaterThanOrEqual(layout.frame.y + 40)
            expect(r.y + r.h, `${r.id} sát khung dưới`).toBeLessThanOrEqual(layout.frame.y + layout.frame.h - leDay)
          }
        }
        const canSo: Rect[] = layout.rects.filter((r) => r.id !== 'khung')
        for (let i = 0; i < canSo.length; i++) {
          for (let j = i + 1; j < canSo.length; j++) {
            const a = canSo[i]
            const b = canSo[j]
            if (BO_QUA.has(khoa(a.id, b.id))) continue
            // Hero là lớp đỡ; chữ không được đè lên hero, nhưng hero không tính là khối chữ.
            expect(giaoNhau(a, b), `${mau.id}/${kho} ${a.id} giao ${b.id}`).toBe(false)
          }
        }
        if (mau.id !== 'cau-doi') {
          expect(layout.wish.size, `${mau.id}/${kho} cỡ lời chúc`).toBeGreaterThanOrEqual(kho === 'story' ? 36 : 32)
          expect(layout.wish.lines?.join(' ').replace(/\s+/g, ' ')).toBe(LOI.replace(/\s+/g, ' '))
        }
        if (mau.id === 'cau-doi') {
          expect(layout.wish.lines?.length ?? 0).toBeGreaterThan(0)
          const lienPhai = layout.banners[0].x + layout.banners[0].w
          const lienTrai = layout.banners[1].x
          const gui = layout.rects.find((r) => r.id === 'gui')!
          const ky = layout.rects.find((r) => r.id === 'ky')!
          expect(gui.x).toBeGreaterThanOrEqual(lienPhai + 24)
          expect(gui.x + gui.w).toBeLessThanOrEqual(lienTrai - 24)
          expect(ky.x).toBeGreaterThanOrEqual(lienPhai + 24)
          expect(ky.x + ky.w).toBeLessThanOrEqual(lienTrai - 24)
          expect(layout.to.size).toBeGreaterThanOrEqual(56)
          expect(layout.from?.size ?? 0).toBeGreaterThanOrEqual(56)
          expect(layout.title.size).toBeGreaterThanOrEqual(72)
        }
        if (mau.id === 'tem-thu' && kho === 'feed') {
          expect(layout.title.size).toBeGreaterThanOrEqual(72)
          expect(layout.to.size).toBeGreaterThanOrEqual(56)
          if (layout.from) expect(layout.from.size).toBeGreaterThanOrEqual(56)
        }
      })
    }
  }
  }

  it('tem thư feed tên ngắn giữ con tem khoảng 44% bề ngang', () => {
    const layout = layoutThiepVe({
      mau: 'tem-thu',
      kho: 'feed',
      gui: 'Bố mẹ',
      tu: 'Phúc',
      loiChuc: 'Chúc mừng năm mới an khang',
    })
    expect(layout.hero.w / layout.w).toBeGreaterThanOrEqual(0.42)
    expect(layout.hero.w / layout.w).toBeLessThanOrEqual(0.48)
    expect(layout.title.size).toBeGreaterThanOrEqual(72)
  })
})
