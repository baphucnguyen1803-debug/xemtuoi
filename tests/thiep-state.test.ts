import { describe, expect, it, beforeEach } from 'vitest'
import { clearThiepDraft, loadThiepDraft, saveThiepDraft } from '../src/thiep/thiep-state'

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
      kho: 'feed',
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
    expect(d?.kho).toBe('feed')
    clearThiepDraft()
    expect(loadThiepDraft()).toBeNull()
  })
})
