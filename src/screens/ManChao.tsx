import { Link } from 'react-router-dom'
import { RIG_IDS, CON_GIAP_TEN } from '../lib/rig'
import { LogoPlaceholder } from '../components/LogoPlaceholder'

/** M0 — pattern: single-focus welcome (page-patterns). */
export function ManChao() {
  return (
    <main>
      <LogoPlaceholder />
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Xem tuổi năm 2027 và làm thiệp Tết tặng cả nhà</h1>
        <p className="muted">
          Chọn năm sinh, xem mình đứng đâu trong năm Đinh Mùi, rồi làm thiệp gửi Zalo.
        </p>
        <div className="zodiac-grid" aria-hidden="true">
          {RIG_IDS.map((id) => (
            <div key={id} className="zodiac-placeholder">
              {CON_GIAP_TEN[id]}
            </div>
          ))}
        </div>
      </div>
      <Link className="btn-primary" to="/nam-sinh" style={{ textDecoration: 'none' }}>
        Bắt đầu
      </Link>
    </main>
  )
}
