import { describe, expect, it } from 'vitest'
import {
  isAbortError,
  isInAppBrowser,
  isIosSafari,
  textChiaSeHienThi,
  textChiaSeThiep,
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

  it('chữ hiển thị bỏ UTM, link sao chép vẫn giữ UTM', () => {
    expect(textChiaSeHienThi()).not.toContain('utm_')
    expect(textChiaSeHienThi()).toContain('Làm thiệp Tết con giáp')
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
