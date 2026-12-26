import { useEffect, useState } from 'react'
import { maNgay } from '../vui-tet/loc'

const XEM_LAI_MS = 30_000

/** Ngày hôm nay (giờ Việt Nam), tự đổi khi qua nửa đêm hoặc khi khách mở lại tab để từ hôm trước. */
export function useHomNay(): string {
  const [ngay, setNgay] = useState(() => maNgay())
  useEffect(() => {
    const xem = () => setNgay(maNgay())
    document.addEventListener('visibilitychange', xem)
    window.addEventListener('pageshow', xem)
    const t = window.setInterval(xem, XEM_LAI_MS)
    return () => {
      document.removeEventListener('visibilitychange', xem)
      window.removeEventListener('pageshow', xem)
      window.clearInterval(t)
    }
  }, [])
  return ngay
}
