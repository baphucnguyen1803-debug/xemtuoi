import { Link } from 'react-router-dom'
import { BadgeCheck } from 'lucide-react'
import { RIG_IDS, CON_GIAP_TEN } from '../lib/rig'
import { urlNamSinh } from '../lib/dieu-huong'
import { coGa } from '../lib/ga'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { LogoPlaceholder } from '../components/LogoPlaceholder'
import { KhoeThiepMau } from '../components/KhoeThiepMau'
import { VuiTet } from '../components/VuiTet'
import { DemNguocTetChip } from '../components/DemNguocTet'

/** M0 — pattern: single-focus welcome (page-patterns). */
export function ManChao() {
  return (
    <main>
      <LogoPlaceholder />
      <div className="card" style={{ marginTop: 16 }}>
        <DemNguocTetChip />
        <h1>Xem tuổi năm 2027 và làm thiệp Tết tặng cả nhà</h1>
        <p className="muted">
          Chọn năm sinh, xem mình đứng đâu trong năm Đinh Mùi, rồi làm thiệp gửi Zalo.
        </p>
        <Link className="btn-primary" to="/lam-thiep" style={{ textDecoration: 'none', marginTop: 12 }}>
          Làm thiệp ngay
        </Link>
        <Link
          className="btn-secondary"
          to="/nam-sinh"
          style={{ width: '100%', marginTop: 8, minHeight: 48 }}
        >
          Xem tuổi 2027
        </Link>
        <KhoeThiepMau />
        <div className="zodiac-grid" aria-label="12 con giáp">
          {RIG_IDS.map((id) => (
            <Link key={id} to={urlNamSinh(null, id)} className="zodiac-tile zodiac-tile--link">
              <img
                src={urlConGiapAnh(id, 'nhun_mung')}
                alt=""
                width={160}
                height={160}
                draggable={false}
              />
              <span className="zodiac-tile__ten">{CON_GIAP_TEN[id]}</span>
            </Link>
          ))}
        </div>

        <VuiTet tieuDe="Vui Tết cùng con giáp" />

        <p
          className="muted"
          style={{
            marginTop: 16,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            fontSize: 16,
          }}
        >
          <BadgeCheck
            size={22}
            strokeWidth={2.4}
            aria-hidden="true"
            style={{ flexShrink: 0, marginTop: 2, color: 'var(--green)' }}
          />
          <span>Miễn phí, không cần đăng ký, không lưu tên và năm sinh của bạn.</span>
        </p>
      </div>
      {coGa() ? (
        <p className="muted" style={{ margin: '16px 0 0', textAlign: 'center' }}>
          Web dùng Google Analytics để đếm lượt xem.
        </p>
      ) : null}
    </main>
  )
}
