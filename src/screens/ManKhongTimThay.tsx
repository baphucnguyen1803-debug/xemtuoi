import { Link } from 'react-router-dom'

/** Đường dẫn không có trong web (gõ sai, link cũ). */
export function ManKhongTimThay() {
  return (
    <main className="card main-duoi-logo">
      <h1>Không tìm thấy trang này</h1>
      <p>Đường dẫn có thể đã cũ hoặc gõ sai. Bạn quay về trang đầu để xem tuổi nhé.</p>
      <Link className="btn-primary" to="/" style={{ textDecoration: 'none' }}>
        Về trang đầu
      </Link>
    </main>
  )
}
