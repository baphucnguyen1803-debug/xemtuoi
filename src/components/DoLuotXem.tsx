import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { xemTrang } from '../lib/ga'

/** Gửi page_view khi đổi đường dẫn. Đặt trước <Routes> để chạy trước sự kiện của từng trang. */
export function DoLuotXem() {
  const { pathname } = useLocation()
  useEffect(() => {
    xemTrang()
  }, [pathname])
  return null
}
