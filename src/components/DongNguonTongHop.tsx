import { Link } from 'react-router-dom'

/** Dòng cuối trang kết quả / xem thêm — nguồn gọn, dẫn tới /cach-tinh. */
export function DongNguonTongHop() {
  return (
    <p className="muted" style={{ fontSize: 16, marginTop: 16 }}>
      Nội dung tổng hợp từ các trang lịch âm và báo điện tử.{' '}
      <Link to="/cach-tinh" style={{ fontWeight: 700 }}>
        Xem nguồn tham khảo
      </Link>
    </p>
  )
}
