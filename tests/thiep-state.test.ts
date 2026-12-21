import { describe, expect, it, beforeEach } from 'vitest'
import {
  clearThiepDraft,
  guiTrenThiep,
  loadThiepDraft,
  saveThiepDraft,
} from '../src/thiep/thiep-state'

class MemoryStorage {
  store = new Map<string, string>()
  getItem(k: string) {
    return this.store.has(k) ? this.store.get(k)! : null
  }
  setItem(k: string, v: string) {
    this.store.set(k, v)
  }
  removeItem(k: string) {
    this.store.delete(k)
  }
}

describe('thiep draft không dùng URL', () => {
  beforeEach(() => {
    const mem = new MemoryStorage()
    // @ts-expect-error test shim
    globalThis.sessionStorage = mem
  })

  it('lưu và đọc draft (gui/tu/loi không cần URL)', () => {
    saveThiepDraft({
      mau: 'cau-doi',
      rigId: 'mui',
      gui: 'Bố mẹ',
      tu: 'Phúc',
      loiChuc: '',
      ve1: 'Xuân về phúc lộc đầy nhà ấm',
      ve2: 'Tết đến an khang khắp chốn vui',
    })
    const d = loadThiepDraft()
    expect(d?.gui).toBe('Bố mẹ')
    expect(d?.tu).toBe('Phúc')
    expect(d?.ve1).toContain('Xuân')
    clearThiepDraft()
    expect(loadThiepDraft()).toBeNull()
  })

  it('M5 → M4: đọc lại draft giữ mẫu, con giáp, tên, lời', () => {
    saveThiepDraft({
      mau: 'bao-li-xi',
      rigId: 'ngo',
      gui: 'Ông bà nội ngoại và cả đại gia'.slice(0, 25),
      tu: 'Con cháu',
      loiChuc: 'Chúc ông bà năm mới an khang',
    })
    const d = loadThiepDraft()
    expect(d).toMatchObject({
      mau: 'bao-li-xi',
      rigId: 'ngo',
      tu: 'Con cháu',
      loiChuc: 'Chúc ông bà năm mới an khang',
    })
    expect(d?.gui.length).toBeLessThanOrEqual(25)
  })

  it('bản nháp cũ có khổ Vuông (kho = feed) vẫn đọc được, trường kho bị bỏ', () => {
    sessionStorage.setItem(
      'xemtuoi-thiep-draft',
      JSON.stringify({ mau: 'cau-doi', kho: 'feed', rigId: 'mui', gui: 'Mẹ', tu: 'Con', loiChuc: 'Chúc mẹ' }),
    )
    const d = loadThiepDraft()
    expect(d?.mau).toBe('cau-doi')
    expect(d?.gui).toBe('Mẹ')
    expect(d).not.toHaveProperty('kho')
  })

  it('ô Gửi trống thì thiệp dùng chữ mẫu Bố mẹ', () => {
    expect(guiTrenThiep('')).toBe('Bố mẹ')
    expect(guiTrenThiep('   ')).toBe('Bố mẹ')
    expect(guiTrenThiep('Cô Mai')).toBe('Cô Mai')
  })
})
