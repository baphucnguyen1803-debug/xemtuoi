import { Link } from 'react-router-dom'
import { Calculator } from 'lucide-react'
import { urlCachTinh } from '../lib/dieu-huong'

/** Dòng cuối trang kết quả / xem thêm — dẫn tới /cach-tinh (giữ năm sinh trên URL). */
export function DongNguonTongHop({ search }: { search?: string }) {
  return (
    <div style={{ marginTop: 16 }}>
      <p className="muted" style={{ fontSize: 17, marginBottom: 0 }}>
        Nội dung tổng hợp từ các trang lịch âm và báo điện tử.
      </p>
      <Link to={urlCachTinh(undefined, search)} className="link-cach-tinh">
        <Calculator size={20} aria-hidden="true" />
        Cách tính
      </Link>
    </div>
  )
}
