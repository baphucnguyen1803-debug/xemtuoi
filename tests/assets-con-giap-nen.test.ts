import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { RIG_IDS } from '../src/lib/rig'
import { poseThiep, urlConGiapAnh, urlNenThiep } from '../src/lib/con-giap-anh'
import { MAU_THIEP_V1 } from '../src/thiep/types'
import { isDuLieuMau } from '../src/lib/tuoi-data'
import { napAmTuNamAm } from '../src/lib/menh-mau'
import { hexMau, canVienXam } from '../src/lib/mau-swatch'

const root = path.resolve('.')

describe('tài sản con giáp + nền thiệp', () => {
  it('đủ 36 webp con-giap theo RIG_IDS × 3 pose', () => {
    const dir = path.join(root, 'public/con-giap')
    const files = readdirSync(dir).filter((f) => f.endsWith('.webp'))
    expect(files).toHaveLength(36)
    for (const id of RIG_IDS) {
      for (const pose of ['cui_chao', 'nhun_mung', 'ngang_dau'] as const) {
        const name = `${id}_${pose}.webp`
        expect(existsSync(path.join(dir, name)), name).toBe(true)
        expect(urlConGiapAnh(id, pose)).toBe(`/con-giap/${name}`)
      }
    }
  })

  it('đủ 6 nền thiệp', () => {
    for (const m of MAU_THIEP_V1) {
      const file = `nen-${m.id}.webp`
      expect(existsSync(path.join(root, 'public/nen-thiep', file)), file).toBe(true)
      expect(urlNenThiep(m.id)).toBe(`/nen-thiep/${file}`)
    }
  })

  it('pose thiệp theo mẫu', () => {
    expect(poseThiep('tem-thu')).toBe('cui_chao')
    expect(poseThiep('kinh-lup')).toBe('ngang_dau')
    expect(poseThiep('giao-thua')).toBe('ngang_dau')
    expect(poseThiep('troi-xanh-mai-vang')).toBe('nhun_mung')
  })
})

describe('dữ liệu thật', () => {
  it('mau=false', () => {
    expect(isDuLieuMau()).toBe(false)
  })

  it('nap âm 1990 = Lộ Bàng Thổ, đất bên đường', () => {
    const nap = napAmTuNamAm(1990)
    expect(nap.ten).toBe('Lộ Bàng Thổ')
    expect(nap.nghia.toLowerCase()).toMatch(/đất bên đường/)
    expect(nap.hanh).toBe('tho')
  })

  it('ô trắng lấy mã #FFFFFF và cần viền xám', () => {
    expect(hexMau('trắng').toUpperCase()).toBe('#FFFFFF')
    expect(canVienXam(hexMau('trắng'))).toBe(true)
  })
})
