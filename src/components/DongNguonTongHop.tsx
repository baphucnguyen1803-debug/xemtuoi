import { Link } from 'react-router-dom'
import { urlCachTinh } from '../lib/dieu-huong'

/** Dòng cuối trang kết quả / xem thêm — dẫn tới /cach-tinh (giữ năm sinh trên URL). */
export function DongNguonTongHop({ search }: { search?: string }) {
  return (
    <p className="muted" style={{ fontSize: 17, marginTop: 16 }}>
      Nội dung tổng hợp từ các trang lịch âm và báo điện tử.{' '}
      <Link to={urlCachTinh(undefined, search)} className="nguon-link" style={{ fontSize: 17 }}>
        Cách tính
      </Link>
    </p>
  )
}
