import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { xemTrang } from '../lib/ga'
import { tieuDeTrang } from '../lib/tieu-de'

/**
 * Khi đổi đường dẫn: đặt tiêu đề trang rồi mới gửi page_view, để lượt xem mang đúng tiêu đề.
 * Đặt trước <Routes> để chạy trước sự kiện của từng trang.
 */
export function DoLuotXem() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = tieuDeTrang(pathname)
    xemTrang()
  }, [pathname])
  return null
}
