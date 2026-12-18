import { NGU_HANH_TEN, type NguHanh } from '../lib/menh-mau'

const ORDER: NguHanh[] = ['kim', 'thuy', 'moc', 'hoa', 'tho']
const FILL: Record<NguHanh, string> = {
  kim: '#E8E8E8',
  moc: '#C8E6C9',
  thuy: '#BBDEFB',
  hoa: '#FFCDD2',
  tho: '#FFE0B2',
}

/** Hình tượng đơn giản (không dùng emoji — UX profile). */
function HinhTuong({ h, x, y }: { h: NguHanh; x: number; y: number }) {
  if (h === 'kim') {
    return <circle cx={x} cy={y - 6} r={8} fill="#1F3A68" opacity={0.35} />
  }
  if (h === 'moc') {
    return (
      <path
        d={`M${x} ${y + 4} L${x} ${y - 12} M${x} ${y - 4} L${x - 8} ${y - 10} M${x} ${y - 4} L${x + 8} ${y - 10}`}
        stroke="#1F3A68"
        strokeWidth="2.5"
        fill="none"
      />
    )
  }
  if (h === 'thuy') {
    return (
      <path
        d={`M${x} ${y - 12} Q${x + 10} ${y - 2} ${x} ${y + 6} Q${x - 10} ${y - 2} ${x} ${y - 12}`}
        fill="#1F3A68"
        opacity={0.4}
      />
    )
  }
  if (h === 'hoa') {
    return (
      <path
        d={`M${x} ${y + 6} L${x - 6} ${y - 8} L${x} ${y - 2} L${x + 6} ${y - 8} Z`}
        fill="#E5483B"
        opacity={0.7}
      />
    )
  }
  return (
    <path
      d={`M${x - 10} ${y + 2} L${x - 4} ${y - 10} L${x + 4} ${y - 10} L${x + 10} ${y + 2} Z`}
      fill="#8B5A2B"
      opacity={0.55}
    />
  )
}

type Props = {
  hanhBan: NguHanh
  hanhNam: NguHanh
}

/**
 * Vòng 5 hành: mũi tên tương sinh (liền, xanh lá, "sinh")
 * và tương khắc (nét đứt, đỏ, "khắc") — SPEC mục 5.
 */
export function VongNguHanh({ hanhBan, hanhNam }: Props) {
  const cx = 160
  const cy = 160
  const r = 110
  const pos = ORDER.map((h, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    return { h, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }
  })
  const byH = Object.fromEntries(pos.map((p) => [p.h, p])) as Record<
    NguHanh,
    { h: NguHanh; x: number; y: number }
  >

  // Sinh: Kim→Thuỷ→Mộc→Hoả→Thổ→Kim
  const sinhPairs: Array<[NguHanh, NguHanh]> = [
    ['kim', 'thuy'],
    ['thuy', 'moc'],
    ['moc', 'hoa'],
    ['hoa', 'tho'],
    ['tho', 'kim'],
  ]
  // Khắc: Kim→Mộc, Mộc→Thổ, Thổ→Thuỷ, Thuỷ→Hoả, Hoả→Kim
  const khacPairs: Array<[NguHanh, NguHanh]> = [
    ['kim', 'moc'],
    ['moc', 'tho'],
    ['tho', 'thuy'],
    ['thuy', 'hoa'],
    ['hoa', 'kim'],
  ]

  function midLabel(a: { x: number; y: number }, b: { x: number; y: number }, pull = 0.35) {
    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    // kéo nhẹ về tâm để chữ không đè node
    return { x: mx + (cx - mx) * pull * 0.15, y: my + (cy - my) * pull * 0.15 }
  }

  function edge(a: { x: number; y: number }, b: { x: number; y: number }, inset = 28) {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    const ux = dx / len
    const uy = dy / len
    return {
      x1: a.x + ux * inset,
      y1: a.y + uy * inset,
      x2: b.x - ux * inset,
      y2: b.y - uy * inset,
    }
  }

  return (
    <svg
      viewBox="0 0 320 320"
      width="100%"
      role="img"
      aria-label="Vòng ngũ hành tương sinh và tương khắc"
      style={{ display: 'block', maxWidth: 360, margin: '0 auto' }}
    >
      <defs>
        <marker id="arrow-sinh" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#2E9E5B" />
        </marker>
        <marker id="arrow-khac" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#E5483B" />
        </marker>
      </defs>

      {sinhPairs.map(([from, to]) => {
        const a = byH[from]
        const b = byH[to]
        const e = edge(a, b)
        const m = midLabel(a, b)
        return (
          <g key={`s-${from}-${to}`}>
            <line
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              stroke="#2E9E5B"
              strokeWidth="3"
              markerEnd="url(#arrow-sinh)"
            />
            <text
              x={m.x}
              y={m.y}
              textAnchor="middle"
              fill="#2E9E5B"
              fontSize="12"
              fontWeight="700"
              fontFamily="system-ui,sans-serif"
            >
              sinh
            </text>
          </g>
        )
      })}

      {khacPairs.map(([from, to]) => {
        const a = byH[from]
        const b = byH[to]
        const e = edge(a, b, 36)
        const m = midLabel(a, b, 0.5)
        // lệch chữ khắc ra ngoài một chút
        const ox = (m.x - cx) * 0.08
        const oy = (m.y - cy) * 0.08
        return (
          <g key={`k-${from}-${to}`}>
            <line
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              stroke="#E5483B"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              markerEnd="url(#arrow-khac)"
            />
            <text
              x={m.x + ox}
              y={m.y + oy}
              textAnchor="middle"
              fill="#E5483B"
              fontSize="12"
              fontWeight="700"
              fontFamily="system-ui,sans-serif"
            >
              khắc
            </text>
          </g>
        )
      })}

      {pos.map(({ h, x, y }) => {
        const active = h === hanhBan || h === hanhNam
        const stroke =
          h === hanhBan ? '#F5A332' : h === hanhNam ? '#2F6FD6' : '#1F3A68'
        return (
          <g key={h}>
            <circle
              cx={x}
              cy={y}
              r={active ? 34 : 30}
              fill={FILL[h]}
              stroke={stroke}
              strokeWidth={active ? 4 : 2}
            />
            <HinhTuong h={h} x={x} y={y} />
            <text
              x={x}
              y={y + 18}
              textAnchor="middle"
              fill="#1F3A68"
              fontSize="13"
              fontWeight="700"
              fontFamily="system-ui,sans-serif"
            >
              {NGU_HANH_TEN[h]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
