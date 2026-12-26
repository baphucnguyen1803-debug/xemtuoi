import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  assetUrl,
  baseUrl,
  basenameRouter,
  duongDanTrongApp,
  siteUrl,
  tenMienTrenThiep,
} from '../src/lib/duong-dan'
import { urlChiaSeThiep } from '../src/lib/chia-se'
import { modelUrl } from '../src/lib/rig'

describe('BASE_URL và VITE_SITE_URL', () => {
  it('mặc định base "/" và site chính thức', () => {
    expect(baseUrl()).toBe('/')
    expect(basenameRouter()).toBe('/')
    expect(assetUrl('con-giap/ngo_nhun_mung.webp')).toBe('/con-giap/ngo_nhun_mung.webp')
    expect(modelUrl('ngo')).toBe('/models/congiap-rig/ngo.glb')
    expect(duongDanTrongApp('/nam-sinh?nam=1990&gioi=nam')).toBe('/nam-sinh?nam=1990&gioi=nam')
    expect(siteUrl()).toBe('https://tuoi.tripleb.blog')
    expect(tenMienTrenThiep()).toBe('tuoi.tripleb.blog')
    expect(urlChiaSeThiep()).toBe(
      'https://tuoi.tripleb.blog/?utm_source=thiep&utm_medium=share&utm_campaign=tet2027',
    )
  })

  it('React Router dùng basename từ BASE_URL', () => {
    const main = readFileSync(path.resolve('src/main.tsx'), 'utf8')
    expect(main).toContain('basename={basenameRouter()}')
  })

  it('ảnh / font / mô hình không viết cứng đường dẫn gốc trong helper', () => {
    const anh = readFileSync(path.resolve('src/lib/con-giap-anh.ts'), 'utf8')
    const rig = readFileSync(path.resolve('src/lib/rig.ts'), 'utf8')
    expect(anh).toContain('assetUrl(')
    expect(rig).toContain('assetUrl(')
    expect(anh.includes("'/con-giap/")).toBe(false)
    expect(rig.includes("'/models/")).toBe(false)
  })
})
