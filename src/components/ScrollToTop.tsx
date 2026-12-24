import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Đổi trang thì về đầu trang. Có #hash thì cuộn tới mục đó. Nút Back giữ hành vi mặc định. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const cachDi = useNavigationType()
  // Chỉ đổi trang (pathname) hoặc #hash mới cuộn. Đổi mỗi query (vd công tắc Nam | Nữ) thì giữ nguyên vị trí.
  const cachDiRef = useRef(cachDi)
  cachDiRef.current = cachDi

  useEffect(() => {
    if (cachDiRef.current === 'POP') return
    if (hash) {
      const id = decodeURIComponent(hash.replace(/^#/, ''))
      const muc = id ? document.getElementById(id) : null
      if (muc) {
        muc.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}
