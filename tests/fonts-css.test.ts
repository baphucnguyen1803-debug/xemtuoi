import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(path.resolve('src/styles/fonts.css'), 'utf8')
const faces = css.split('@font-face').slice(1)

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
const VIET =
  'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'

describe('fonts.css', () => {
  it('mỗi @font-face chỉ có một file và có unicode-range', () => {
    expect(faces.length).toBeGreaterThan(10)
    for (const face of faces) {
      const urls = [...face.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)].map((m) => m[2])
      expect(urls, face).toHaveLength(1)
      expect(face).toMatch(/unicode-range:/)
      const file = urls[0].replace('/fonts/', '')
      expect(existsSync(path.resolve('public/fonts', file)), file).toBe(true)
      if (file.includes('vietnamese')) expect(face).toContain(VIET)
      else expect(face).toContain(LATIN)
    }
  })

  it('có Be Vietnam Pro 400/500/600, Playfair 800/900 và Dancing Script 700 latin + vietnamese', () => {
    const can = [
      'be-vietnam-pro-latin-400-normal.woff2',
      'be-vietnam-pro-vietnamese-400-normal.woff2',
      'be-vietnam-pro-latin-500-normal.woff2',
      'be-vietnam-pro-vietnamese-500-normal.woff2',
      'be-vietnam-pro-latin-600-normal.woff2',
      'be-vietnam-pro-vietnamese-600-normal.woff2',
      'playfair-display-latin-800-normal.woff2',
      'playfair-display-vietnamese-800-normal.woff2',
      'playfair-display-latin-900-normal.woff2',
      'playfair-display-vietnamese-900-normal.woff2',
      'dancing-script-latin-700-normal.woff2',
      'dancing-script-vietnamese-700-normal.woff2',
    ]
    for (const file of can) {
      expect(css).toContain(`/fonts/${file}`)
      expect(existsSync(path.resolve('public/fonts', file)), file).toBe(true)
    }
  })

  it('đường dẫn font là /fonts/ để base / và /xemtuoi/ cùng dùng được', () => {
    expect(css).toMatch(/url\('\/fonts\//)
    expect(css).not.toMatch(/url\('\/xemtuoi\//)
    const plugin = readFileSync(path.resolve('vite.config.ts'), 'utf8')
    expect(plugin).toContain('rebase-font-urls')
    expect(plugin).toContain('${base}fonts/')
  })
})
