import { Link, useLocation } from 'react-router-dom'
import { assetUrl } from '../lib/duong-dan'

/** Logo góc trên phải kèm chữ "Trang đầu" — mọi trang bên trong; người ít rành máy không đoán được logo bấm được. */
export function HeaderLogo() {
  const { pathname } = useLocation()
  if (pathname === '/') return null

  return (
    <Link
      to="/"
      aria-label="Về trang đầu"
      className="header-logo"
    >
      <img
        src={assetUrl('images/logo/logo-leu-bao-happy.svg')}
        alt=""
        width={84}
        height={Math.round((84 * 365) / 1011)}
      />
      <span className="header-logo-chu">Trang đầu</span>
    </Link>
  )
}
