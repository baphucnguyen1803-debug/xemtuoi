import { CheckCircle2, MinusCircle, AlertCircle } from 'lucide-react'

type Props = {
  nhan: 'Tốt' | 'Trung bình' | 'Xấu' | 'Lưu ý'
  mucDo: 'tot' | 'trung_binh' | 'xau'
}

/** Chữ + icon + chấm màu — không dùng màu làm cách báo duy nhất. */
export function MucDoBadge({ nhan, mucDo }: Props) {
  const color =
    mucDo === 'tot' ? 'var(--green)' : mucDo === 'xau' ? 'var(--red)' : 'var(--orange)'
  const Icon = mucDo === 'tot' ? CheckCircle2 : mucDo === 'xau' ? AlertCircle : MinusCircle
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        color: 'var(--navy)',
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 10,
          height: 10,
          borderRadius: 99,
          background: color,
          display: 'inline-block',
        }}
      />
      <Icon size={18} aria-hidden="true" color="var(--navy)" />
      {nhan}
    </span>
  )
}
