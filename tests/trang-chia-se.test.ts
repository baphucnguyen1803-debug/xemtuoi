import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
// @ts-expect-error script .mjs không có kiểu
import { TRANG_CHIA_SE, htmlTrang } from '../scripts/gen-trang-chia-se.mjs'
import { TIEU_DE } from '../src/lib/tieu-de'

const SITE = 'https://vi-du.test/xemtuoi'
const goc = readFileSync('index.html', 'utf8').replaceAll('%SITE_URL%', SITE)

describe('trang tĩnh cho link chia sẻ (GitHub Pages)', () => {
  it('đủ mọi trang một cấp của app', () => {
    const can = Object.keys(TIEU_DE).filter((d) => d !== '/' && d.split('/').length === 2)
    expect([...TRANG_CHIA_SE].sort()).toEqual(can.map((d) => d.slice(1)).sort())
  })

  it('sticker và rút lộc có tiêu đề, địa chỉ, ảnh xem trước riêng', () => {
    for (const [d, ten] of [['sticker', 'Sticker Tết con giáp'], ['rut-loc', 'Rút lộc Tết 2027']]) {
      const html: string = htmlTrang(goc, SITE, d)
      expect(html).toContain(`property="og:title" content="${ten}"`)
      expect(html).toContain(`property="og:url" content="${SITE}/${d}"`)
      expect(html).toContain(`property="og:image" content="${SITE}/og/og-${d}.jpg"`)
      expect(html).not.toContain('og-home.jpg')
      expect(html).toContain('<div id="root"></div>')
    }
  })
})
