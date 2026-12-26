import { useSearchParams } from 'react-router-dom'
import type { GioiTinh } from './sao-chieu-menh'

/** Chỉ đổi gioi trên URL, giữ nam, truocTet, thang3, khongNho, amLich; thay mục lịch sử và không cuộn trang. */
export function useDoiGioi(): (moi: GioiTinh) => void {
  const [params, setParams] = useSearchParams()
  return (moi) => {
    if (moi === params.get('gioi')) return
    const tiep = new URLSearchParams(params)
    tiep.set('gioi', moi)
    setParams(tiep, { replace: true, preventScrollReset: true })
  }
}
