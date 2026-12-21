import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { RIG_IDS } from '../src/lib/rig'
import {
  DANG_THIEP,
  dangMacDinhTheoMau,
  poseThiep,
  urlConGiapAnh,
  urlNenThiep,
  urlThumbMau,
} from '../src/lib/con-giap-anh'
import { MAU_THIEP_V1 } from '../src/thiep/types'
import { isDuLieuMau } from '../src/lib/tuoi-data'
import { napAmTuNamAm } from '../src/lib/menh-mau'
import { hexMau, canVienXam } from '../src/lib/mau-swatch'

const root = path.resolve('.')

describe('tài sản con giáp + nền thiệp', () => {
  it('đủ 60 webp con-giap theo RIG_IDS × 5 dáng', () => {
    const dir = path.join(root, 'public/con-giap')
    const files = readdirSync(dir).filter((f) => f.endsWith('.webp'))
    expect(files).toHaveLength(60)
    expect(DANG_THIEP.map((d) => d.id)).toEqual(['nhun_mung', 'cui_chao', 'ngang_dau', 'li_xi', 'nhay_cang'])
    for (const id of RIG_IDS) {
      for (const pose of DANG_THIEP.map((d) => d.id)) {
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

  it('đủ ảnh thiệp mẫu và thumbnail chọn mẫu', () => {
    for (const file of ['bao-li-xi-dan.jpg', 'troi-xanh-mai-vang-mui.jpg', 'tem-thu-hoi.jpg']) {
      expect(existsSync(path.join(root, 'public/thiep-mau', file)), file).toBe(true)
    }
    for (const m of MAU_THIEP_V1) {
      const file = `thumb-${m.id}.webp`
      expect(existsSync(path.join(root, 'public/thiep-mau', file)), file).toBe(true)
      expect(urlThumbMau(m.id)).toBe(`/thiep-mau/${file}`)
    }
  })

  it('dáng mặc định theo mẫu: Bao lì xì cầm lì xì, Giao thừa nhảy cẫng, còn lại nhún mừng', () => {
    for (const m of MAU_THIEP_V1) {
      const mong = m.id === 'bao-li-xi' ? 'li_xi' : m.id === 'giao-thua' ? 'nhay_cang' : 'nhun_mung'
      expect(dangMacDinhTheoMau(m.id), m.id).toBe(mong)
      expect(poseThiep(m.id), m.id).toBe(mong)
      // đã chọn dáng thì theo lựa chọn ở mọi mẫu
      for (const d of DANG_THIEP) expect(poseThiep(m.id, d.id)).toBe(d.id)
    }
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
