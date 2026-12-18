import { canVienXam, hexMau } from '../lib/mau-swatch'

type Props = {
  ten: string
  size?: number
}

/** Ô màu tròn ≥ 32 px + tên màu; trắng có viền xám. */
export function MauSwatch({ ten, size = 32 }: Props) {
  const hex = hexMau(ten)
  const border = canVienXam(hex) ? '2px solid #9AA0A6' : '2px solid transparent'
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '4px 8px 4px 4px',
        borderRadius: 999,
        background: 'var(--cream)',
        border: '2px solid var(--teal)',
        color: 'var(--navy)',
        fontSize: 16,
        fontWeight: 600,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          minWidth: size,
          minHeight: size,
          borderRadius: '50%',
          background: hex,
          border,
          display: 'inline-block',
        }}
      />
      {ten}
    </span>
  )
}
