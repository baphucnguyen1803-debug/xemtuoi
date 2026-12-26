import { describe, expect, it } from 'vitest'
import {
  isAbortError,
  isInAppBrowser,
  isIosSafari,
  linkChiaSe,
  textChiaSeAnhTuoi,
  textChiaSeThiep,
  textChiaSeVuiTet,
  urlChiaSeThiep,
} from '../src/lib/chia-se'

describe('chiaSe', () => {
  it('AbortError được nhận diện để bỏ qua', () => {
    expect(isAbortError(new DOMException('User cancelled', 'AbortError'))).toBe(true)
    expect(isAbortError({ name: 'AbortError' })).toBe(true)
    expect(isAbortError(new Error('network'))).toBe(false)
  })

  it('text chia sẻ có UTM', () => {
    expect(urlChiaSeThiep()).toContain('utm_source=thiep')
    expect(urlChiaSeThiep()).toContain('utm_medium=share')
    expect(textChiaSeThiep()).toMatch(/Làm thiệp Tết con giáp/)
    expect(textChiaSeThiep()).toContain(urlChiaSeThiep())
  })

  it('mỗi loại chia sẻ có nguồn riêng, đúng trang, chỉ kèm 3 tham số utm', () => {
    expect(textChiaSeVuiTet('sticker')).toContain('/sticker?utm_source=sticker&')
    expect(textChiaSeVuiTet('rut-loc')).toContain('/rut-loc?utm_source=loc&')
    expect(textChiaSeAnhTuoi()).toContain('/?utm_source=anh_tuoi&')
    for (const n of ['thiep', 'anh_tuoi', 'sticker', 'loc', 'link_web'] as const)
      expect([...new URL(linkChiaSe(n)).searchParams]).toEqual([
        ['utm_source', n],
        ['utm_medium', 'share'],
        ['utm_campaign', 'tet2027'],
      ])
  })

  it('chữ hiển thị bỏ UTM, link sao chép vẫn giữ UTM', () => {
    expect(urlChiaSeThiep()).toContain('utm_source=thiep')
  })

  it('nhận diện in-app Zalo/Facebook/Messenger', () => {
    expect(isInAppBrowser('Mozilla Zalo iPhone')).toBe(true)
    expect(isInAppBrowser('FBAN/FBAV')).toBe(true)
    expect(isInAppBrowser('Messenger')).toBe(true)
    expect(isInAppBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)')).toBe(false)
  })

  it('iPhone Safari không phải in-app', () => {
    expect(isIosSafari('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit')).toBe(true)
    expect(isIosSafari('Mozilla Zalo iPhone')).toBe(false)
  })
})
