import { Link } from 'react-router-dom'
import { Calculator, ChevronRight } from 'lucide-react'
import { urlCachTinh } from '../lib/dieu-huong'

/** Cuối trang kết quả / xem thêm: nút phụ "Cách tính" (dẫn tới /cach-tinh, giữ năm sinh trên URL) + dòng nguồn. */
export function DongNguonTongHop({ search }: { search?: string }) {
  return (
    <div>
      <Link to={urlCachTinh(undefined, search)} className="nut-cach-tinh">
        <Calculator size={20} aria-hidden="true" />
        <span>Cách tính</span>
        <ChevronRight className="nut-cach-tinh-mui-ten" size={22} aria-hidden="true" />
      </Link>
      <p className="muted" style={{ fontSize: 17, margin: '12px 0 0' }}>
        Nội dung tổng hợp từ các trang lịch âm và báo điện tử.
      </p>
    </div>
  )
}
