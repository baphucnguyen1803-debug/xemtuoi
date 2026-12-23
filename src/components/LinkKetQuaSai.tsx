import { Link } from 'react-router-dom'
import { CANH_BAO_LINK_SAI } from '../thiep/thiep-chu-layout'

/** Thống nhất khi link kết quả / xem thêm thiếu hoặc sai tham số. */
export function LinkKetQuaSai() {
  return (
    <main className="card main-duoi-logo">
      <p role="alert">{CANH_BAO_LINK_SAI}</p>
      <Link className="btn-primary" to="/nam-sinh" style={{ textDecoration: 'none' }}>
        Nhập lại năm sinh
      </Link>
    </main>
  )
}
