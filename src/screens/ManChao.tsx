import { Link } from 'react-router-dom'
import { Sparkles, Shield, Palette, Gift, BadgeCheck } from 'lucide-react'
import { RIG_IDS, CON_GIAP_TEN } from '../lib/rig'
import { urlNamSinh } from '../lib/dieu-huong'
import { coGa } from '../lib/ga'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { LogoPlaceholder } from '../components/LogoPlaceholder'
import { KhoeThiepMau } from '../components/KhoeThiepMau'
import { DemNguocTetChip } from '../components/DemNguocTet'

const LOI_ICH = [
  { icon: Sparkles, text: 'Sao chiếu mệnh 2027' },
  { icon: Shield, text: 'Thái Tuế, Tam Tai' },
  { icon: Palette, text: 'Màu hợp mệnh' },
  { icon: Gift, text: 'Thiệp Tết có tên người nhận' },
] as const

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
            <Link key={id} to={urlNamSinh(null, null, id)} className="zodiac-tile zodiac-tile--link">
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

        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: '16px 0 0',
            display: 'grid',
            gap: 12,
          }}
        >
          {LOI_ICH.map(({ icon: Icon, text }) => (
            <li
              key={text}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontSize: 18,
                color: 'var(--navy)',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 40,
                  height: 40,
                  minWidth: 40,
                  borderRadius: 12,
                  background: 'var(--cream)',
                  border: '2px solid var(--teal)',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'var(--navy)',
                }}
              >
                <Icon size={22} strokeWidth={2.4} />
              </span>
              {text}
            </li>
          ))}
        </ul>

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
