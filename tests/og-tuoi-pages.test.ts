import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { RIG_IDS } from '../src/lib/rig'

const root = path.resolve('.')

describe('og + trang /tuoi/<id>/', () => {
  it('có og-home và 12 og-<id>', () => {
    expect(existsSync(path.join(root, 'public/og/og-home.jpg'))).toBe(true)
    for (const id of RIG_IDS) {
      expect(existsSync(path.join(root, `public/og/og-${id}.jpg`)), id).toBe(true)
    }
  })

  it('12 trang tĩnh có og:image riêng', () => {
    for (const id of RIG_IDS) {
      const html = readFileSync(path.join(root, `public/tuoi/${id}/index.html`), 'utf8')
      expect(html).toContain(`og-${id}.jpg`)
      expect(html).toContain('og:title')
      expect(html).toContain('og:description')
      expect(html).toContain(`/tuoi/${id}/`)
    }
  })

  it('favicon + index.html có og tags', () => {
    expect(existsSync(path.join(root, 'public/favicon.svg'))).toBe(true)
    const index = readFileSync(path.join(root, 'index.html'), 'utf8')
    expect(index).toContain('og:image')
    expect(index).toContain('og-home.jpg')
    expect(index).toContain('%SITE_URL%/og/og-home.jpg')
    expect(index).toContain('%BASE_URL%favicon')
  })

  it('đủ 12 thư mục tuoi', () => {
    const dirs = readdirSync(path.join(root, 'public/tuoi'))
    expect(dirs.sort()).toEqual([...RIG_IDS].sort())
  })
})
