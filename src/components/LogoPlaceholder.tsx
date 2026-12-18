/** Placeholder logo — thay bằng SVG từ Claude (22/12). */
export function LogoPlaceholder() {
  return (
    <div
      aria-label="Logo Lều báo Happy (tạm)"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        background: 'var(--cream)',
        borderRadius: 12,
        padding: '8px 12px',
      }}
    >
      <svg width="40" height="28" viewBox="0 0 40 28" aria-hidden="true">
        <rect x="1" y="1" width="38" height="26" rx="6" fill="#FFF8EE" stroke="#1F3A68" />
        <text x="8" y="18" fontSize="12" fontWeight="700" fill="#1F3A68">
          Happy
        </text>
        <circle cx="22" cy="12" r="3" fill="#F5A332" opacity="0.9" />
        <circle cx="28" cy="12" r="3" fill="#F5A332" opacity="0.9" />
      </svg>
      <span style={{ fontWeight: 700, color: 'var(--navy)' }}>Lều báo Happy</span>
    </div>
  )
}
