import { assetUrl } from '../lib/duong-dan'

/** Logo Lều báo Happy từ vendor (SVG). */
export function LogoPlaceholder({ width = 160 }: { width?: number }) {
  return (
    <div
      aria-label="Logo Lều báo Happy"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        background: 'var(--cream)',
        borderRadius: 12,
        padding: '8px 12px',
      }}
    >
      <img
        src={assetUrl('images/logo/logo-leu-bao-happy.svg')}
        alt=""
        width={width}
        height={Math.round((width * 365) / 1011)}
        style={{ display: 'block' }}
      />
    </div>
  )
}
