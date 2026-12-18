import { describe, expect, it } from 'vitest'

/** Logic AbortError dùng trong ManGuiThiep — tách để test không cần DOM share. */
function isAbortError(e: unknown): boolean {
  return (
    (e instanceof DOMException && e.name === 'AbortError') ||
    (typeof e === 'object' &&
      e !== null &&
      'name' in e &&
      (e as { name: string }).name === 'AbortError')
  )
}

describe('chiaSe lỗi', () => {
  it('AbortError được nhận diện để bỏ qua', () => {
    expect(isAbortError(new DOMException('User cancelled', 'AbortError'))).toBe(true)
    expect(isAbortError({ name: 'AbortError' })).toBe(true)
    expect(isAbortError(new Error('network'))).toBe(false)
  })
})
