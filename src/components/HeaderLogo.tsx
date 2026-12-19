import { Link, useLocation } from 'react-router-dom'
import { assetUrl } from '../lib/duong-dan'

/** Logo nhỏ góc trên phải — mọi trang bên trong, vùng bấm ≥ 48 px. */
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
        width={96}
        height={Math.round((96 * 365) / 1011)}
      />
    </Link>
  )
}
