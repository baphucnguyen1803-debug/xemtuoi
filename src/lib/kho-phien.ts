/**
 * sessionStorage có dự phòng: trình duyệt chặn bộ nhớ thì giữ tạm trong trang, không làm sập trang.
 * Bản nháp thiệp chỉ nằm trên máy khách, đóng tab là mất.
 */
export type KhoNho = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const tam = new Map<string, string>()

export const khoPhien: KhoNho = {
  getItem(k) {
    if (tam.has(k)) return tam.get(k)!
    try {
      return sessionStorage.getItem(k)
    } catch {
      return null
    }
  },
  setItem(k, v) {
    try {
      sessionStorage.setItem(k, v)
      tam.delete(k)
    } catch {
      tam.set(k, v)
    }
  },
  removeItem(k) {
    tam.delete(k)
    try {
      sessionStorage.removeItem(k)
    } catch {
      /* bộ nhớ bị chặn: chỉ có bản tạm */
    }
  },
}
