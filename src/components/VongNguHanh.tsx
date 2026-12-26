import type { ReactNode } from 'react'
import { NGU_HANH_TEN, SINH, KHAC, type NguHanh } from '../lib/menh-mau'

/** Thứ tự theo chiều kim đồng hồ, đúng chiều tương sinh: Kim → Thuỷ → Mộc → Hoả → Thổ → Kim. */
const ORDER: NguHanh[] = ['kim', 'thuy', 'moc', 'hoa', 'tho']

/** Màu viên ngọc: sáng ở trên, đậm ở dưới; chữ đủ tương phản trên phần đậm. */
const NGOC: Record<NguHanh, { sang: string; dam: string; chu: string }> = {
  kim: { sang: '#FFFFFF', dam: '#C3CBD6', chu: '#1F3A68' },
  thuy: { sang: '#6DB6FF', dam: '#1B4FA8', chu: '#FFFFFF' },
  moc: { sang: '#6FD08A', dam: '#17693A', chu: '#FFFFFF' },
  hoa: { sang: '#FF9A6B', dam: '#B9291F', chu: '#FFFFFF' },
  tho: { sang: '#F2BE5C', dam: '#81501F', chu: '#FFFFFF' },
}

const TAM = 200
/** Bán kính vòng đặt 5 hành, và bán kính viên ngọc. */
const R = 122
const RN = 41
const SANG_SINH = '#6BE3A4'
const SANG_KHAC = '#FF8272'
const VANG = '#F2D28B'

type Diem = { x: number; y: number }
type Loai = 'sinh' | 'khac'

const rad = (do_: number) => (do_ * Math.PI) / 180
const cuc = (r: number, do_: number): Diem => ({
  x: TAM + r * Math.cos(rad(do_)),
  y: TAM + r * Math.sin(rad(do_)),
})
const gocHanh = (h: NguHanh) => -90 + ORDER.indexOf(h) * 72
const so = (n: number) => n.toFixed(1)

/** Đầu mũi tên đặc: đỉnh tại p, hướng theo góc (độ). */
function DauTen({ p, goc, co, mau }: { p: Diem; goc: number; co: number; mau: string }) {
  return (
    <path
      d={`M0 0 L${-co} ${-co * 0.62} L${-co * 0.72} 0 L${-co} ${co * 0.62} Z`}
      transform={`translate(${so(p.x)} ${so(p.y)}) rotate(${so(goc)})`}
      fill={mau}
      stroke={mau}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  )
}

/** Nhãn có nền đặc, luôn vẽ sau mọi đường nên không bị đường nào đè lên. */
function Nhan({ p, chu, nen, mau, rong }: { p: Diem; chu: string; nen: string; mau: string; rong: number }) {
  return (
    <g data-nhan={chu}>
      <rect x={so(p.x - rong / 2)} y={so(p.y - 14)} width={rong} height="28" rx="14" fill={nen} stroke="#12274B" strokeWidth="2.5" />
      <text x={so(p.x)} y={so(p.y + 6)} textAnchor="middle" fontSize="18" fontWeight="700" fill={mau}>
        {chu}
      </text>
    </g>
  )
}

/** Hình của từng hành, vẽ quanh gốc 0,0 trong khung khoảng 34×30. */
const HINH: Record<NguHanh, ReactNode> = {
  // Đồng tiền xưa
  kim: (
    <>
      <circle r="14" fill="#E9B94A" stroke="#A87415" strokeWidth="2" />
      <circle r="10.5" fill="none" stroke="#FFF0BF" strokeWidth="1.5" />
      <rect x="-4" y="-4" width="8" height="8" rx="1" fill="#FFFFFF" stroke="#A87415" strokeWidth="1.8" />
    </>
  ),
  // Giọt nước và sóng
  thuy: (
    <>
      <path d="M0 -17 C7 -7 11 -2 11 4 A11 11 0 0 1 -11 4 C-11 -2 -7 -7 0 -17 Z" fill="#EAF6FF" />
      <path d="M-6 4 A6.5 6.5 0 0 0 0 10" fill="none" stroke="#4C9BEA" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  // Mầm cây hai lá
  moc: (
    <>
      <path d="M0 15 C0 7 0 3 0 -3" fill="none" stroke="#EFFFF2" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M0 1 C-2 -10 -10 -13 -17 -12 C-16 -3 -10 3 0 1 Z" fill="#DDF8E3" />
      <path d="M0 -3 C1 -13 8 -18 16 -17 C16 -8 10 -2 0 -3 Z" fill="#FFFFFF" />
    </>
  ),
  // Ngọn lửa hai lớp
  hoa: (
    <>
      <path d="M1 -18 C4 -9 13 -5 13 5 A13 11 0 0 1 -13 5 C-13 -1 -9 -4 -8 -10 C-4 -8 -3 -5 -2 -3 C1 -7 2 -12 1 -18 Z" fill="#FFE3A6" />
      <path d="M0 -3 C2 1 6.5 3 6.5 8 A6.5 6 0 0 1 -6.5 8 C-6.5 4 -2 2 0 -3 Z" fill="#F0592C" />
    </>
  ),
  // Núi đất
  tho: (
    <>
      <path d="M-18 13 L-6 -8 L1 3 L6 -4 L18 13 Z" fill="#FFF1D2" stroke="#FFF1D2" strokeWidth="2" strokeLinejoin="round" />
      <path d="M-6 -8 L-1.5 -1 L-6 3 L-10.5 0 Z" fill="#D79A3B" />
    </>
  ),
}

const NEN_BAN = '#F5A332'
const NEN_NAM = '#8FD0F2'
const CHU_NHAN = '#12274B'

/** Chỗ đặt nhãn "Bạn" / "2027": phía ngoài viên ngọc, tránh cả mũi tên đi vào lẫn đi ra. */
const VI_TRI_NHAN: Record<NguHanh, Diem> = {
  kim: { x: 200, y: 29 },
  thuy: { x: 356, y: 132 },
  moc: { x: 272, y: 349 },
  hoa: { x: 128, y: 349 },
  tho: { x: 44, y: 132 },
}

type Props = {
  hanhBan: NguHanh
  hanhNam: NguHanh
}

/**
 * Vòng ngũ hành kiểu mặt la bàn: cung xanh ngoài = tương sinh (theo chiều kim đồng hồ),
 * ngôi sao đỏ trong = tương khắc. Chỉ quan hệ giữa mệnh người xem và năm 2027 được làm nổi và có nhãn.
 */
export function VongNguHanh({ hanhBan, hanhNam }: Props) {
  const noi: { tu: NguHanh; den: NguHanh; loai: Loai } | null =
    hanhBan === hanhNam
      ? null
      : SINH[hanhBan] === hanhNam
        ? { tu: hanhBan, den: hanhNam, loai: 'sinh' }
        : SINH[hanhNam] === hanhBan
          ? { tu: hanhNam, den: hanhBan, loai: 'sinh' }
          : KHAC[hanhBan] === hanhNam
            ? { tu: hanhBan, den: hanhNam, loai: 'khac' }
            : { tu: hanhNam, den: hanhBan, loai: 'khac' }

  const laNoi = (tu: NguHanh, loai: Loai) => noi?.tu === tu && noi.loai === loai
  // Mũi tên nổi vẽ sau cùng để nằm trên các mũi tên khác
  const xep = (loai: Loai) => [...ORDER].sort((a, b) => Number(laNoi(a, loai)) - Number(laNoi(b, loai)))

  function cungSinh(tu: NguHanh) {
    const on = laNoi(tu, 'sinh')
    const g0 = gocHanh(tu) + 24
    const g1 = gocHanh(tu) + 72 - 23
    const co = on ? 20 : 16
    // Thân cung dừng trước đỉnh mũi tên để đầu tên nhọn
    const lui = ((co * 0.72) / R) * (180 / Math.PI)
    const a = cuc(R, g0)
    const b = cuc(R, g1 - lui)
    const d = `M${so(a.x)} ${so(a.y)} A${R} ${R} 0 0 1 ${so(b.x)} ${so(b.y)}`
    const dinh = cuc(R, g1)
    return (
      <g key={tu} data-loai="sinh" data-tu={tu} data-den={SINH[tu]} data-noi={on || undefined}>
        {on ? <path d={d} fill="none" stroke={SANG_SINH} strokeWidth="18" strokeLinecap="round" opacity="0.25" /> : null}
        <path d={d} fill="none" stroke={SANG_SINH} strokeWidth={on ? 7 : 4.5} strokeLinecap="round" />
        {on ? <path className="nh-chay" d={d} fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" /> : null}
        <DauTen p={dinh} goc={g1 + 90 - lui / 2} co={co} mau={SANG_SINH} />
      </g>
    )
  }

  function duongKhac(tu: NguHanh) {
    const den = KHAC[tu]
    const on = laNoi(tu, 'khac')
    const a = cuc(R, gocHanh(tu))
    const b = cuc(R, gocHanh(den))
    const dai = Math.hypot(b.x - a.x, b.y - a.y)
    const ux = (b.x - a.x) / dai
    const uy = (b.y - a.y) / dai
    const goc = (Math.atan2(uy, ux) * 180) / Math.PI
    const co = on ? 19 : 11
    const p0 = { x: a.x + ux * (RN + 6), y: a.y + uy * (RN + 6) }
    const dinh = { x: b.x - ux * (RN + 7), y: b.y - uy * (RN + 7) }
    const p1 = { x: dinh.x - ux * co * 0.72, y: dinh.y - uy * co * 0.72 }
    const d = `M${so(p0.x)} ${so(p0.y)} L${so(p1.x)} ${so(p1.y)}`
    return (
      <g key={tu} data-loai="khac" data-tu={tu} data-den={den} data-noi={on || undefined} opacity={on ? 1 : 0.6}>
        {on ? <path d={d} stroke={SANG_KHAC} strokeWidth="16" strokeLinecap="round" opacity="0.25" /> : null}
        <path d={d} stroke={SANG_KHAC} strokeWidth={on ? 6 : 2.2} strokeLinecap="round" strokeDasharray={on ? undefined : '5 6'} />
        {on ? <path className="nh-chay" d={d} stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" /> : null}
        <DauTen p={dinh} goc={goc} co={co} mau={SANG_KHAC} />
      </g>
    )
  }

  let nhanNoi: ReactNode = null
  if (noi) {
    const g = gocHanh(noi.tu)
    const p =
      noi.loai === 'sinh'
        ? cuc(R + 47, g + 36)
        : {
            x: (cuc(R, g).x + cuc(R, gocHanh(noi.den)).x) / 2,
            y: (cuc(R, g).y + cuc(R, gocHanh(noi.den)).y) / 2,
          }
    nhanNoi = (
      <Nhan
        p={p}
        chu={noi.loai === 'sinh' ? 'sinh' : 'khắc'}
        nen={noi.loai === 'sinh' ? SANG_SINH : SANG_KHAC}
        mau={CHU_NHAN}
        rong={noi.loai === 'sinh' ? 54 : 58}
      />
    )
  }

  const moTa = noi
    ? `${NGU_HANH_TEN[noi.tu]} ${noi.loai === 'sinh' ? 'sinh' : 'khắc'} ${NGU_HANH_TEN[noi.den]}`
    : `cùng hành ${NGU_HANH_TEN[hanhBan]}`

  return (
    <figure className="nh">
      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={`Vòng ngũ hành: mệnh của bạn là ${NGU_HANH_TEN[hanhBan]}, năm 2027 là ${NGU_HANH_TEN[hanhNam]}, ${moTa}`}
      >
        <defs>
          <radialGradient id="nh-dia" cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="#35598F" />
            <stop offset="60%" stopColor="#1F3A68" />
            <stop offset="100%" stopColor="#12274B" />
          </radialGradient>
          <linearGradient id="nh-vang" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0C2" />
            <stop offset="50%" stopColor="#D9A441" />
            <stop offset="100%" stopColor="#FFE9AE" />
          </linearGradient>
          {ORDER.map((h) => (
            <radialGradient key={h} id={`nh-${h}`} cx="38%" cy="22%" r="85%">
              <stop offset="0%" stopColor={NGOC[h].sang} />
              <stop offset="78%" stopColor={NGOC[h].dam} />
              <stop offset="100%" stopColor={NGOC[h].dam} />
            </radialGradient>
          ))}
        </defs>

        {/* Mặt đĩa la bàn: viền vàng, vạch chia, vòng trong */}
        <circle cx={TAM} cy={TAM} r="197" fill="url(#nh-vang)" />
        <circle cx={TAM} cy={TAM} r="191" fill="url(#nh-dia)" />
        <g stroke={VANG}>
          {Array.from({ length: 60 }, (_, i) => {
            const dai = i % 5 === 0
            const a = cuc(187, i * 6)
            const b = cuc(dai ? 177 : 182, i * 6)
            return (
              <line key={i} x1={so(a.x)} y1={so(a.y)} x2={so(b.x)} y2={so(b.y)} strokeWidth={dai ? 2.2 : 1.2} opacity={dai ? 0.9 : 0.5} />
            )
          })}
        </g>
        <circle cx={TAM} cy={TAM} r="172" fill="none" stroke={VANG} strokeWidth="1.2" opacity="0.55" />

        {xep('khac').map(duongKhac)}
        {xep('sinh').map(cungSinh)}

        {ORDER.map((h) => {
          const { x, y } = cuc(R, gocHanh(h))
          const ban = h === hanhBan
          const nam = h === hanhNam
          return (
            <g key={h} data-hanh={h} transform={`translate(${so(x)} ${so(y)})`}>
              {ban || nam ? <circle r={RN + 11} fill={ban ? NEN_BAN : NEN_NAM} opacity="0.3" /> : null}
              <circle r={RN + 4} fill={ban ? NEN_BAN : nam ? NEN_NAM : '#12274B'} />
              <circle r={RN} fill={`url(#nh-${h})`} />
              <g transform="translate(0 -9)">{HINH[h]}</g>
              <text y="27" textAnchor="middle" fontSize="21" fontWeight="700" fill={NGOC[h].chu}>
                {NGU_HANH_TEN[h]}
              </text>
            </g>
          )
        })}

        {nhanNoi}
        {hanhBan === hanhNam ? (
          <>
            <Nhan p={{ x: 350, y: 120 }} chu="Bạn" nen={NEN_BAN} mau={CHU_NHAN} rong={56} />
            <Nhan p={{ x: 363, y: 151 }} chu="2027" nen={NEN_NAM} mau={CHU_NHAN} rong={62} />
          </>
        ) : (
          <>
            <Nhan p={VI_TRI_NHAN[hanhNam]} chu="2027" nen={NEN_NAM} mau={CHU_NHAN} rong={62} />
            <Nhan p={VI_TRI_NHAN[hanhBan]} chu="Bạn" nen={NEN_BAN} mau={CHU_NHAN} rong={56} />
          </>
        )}
      </svg>
      <figcaption className="nh-chu-thich">
        <span>
          <svg width="34" height="14" viewBox="0 0 34 14" aria-hidden="true">
            <path d="M2 7 H22" stroke="#2E9E5B" strokeWidth="4" strokeLinecap="round" />
            <path d="M33 7 L20 0 L23 7 L20 14 Z" fill="#2E9E5B" />
          </svg>
          Tương sinh
        </span>
        <span>
          <svg width="34" height="14" viewBox="0 0 34 14" aria-hidden="true">
            <path d="M2 7 H22" stroke="#E5483B" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 5" />
            <path d="M33 7 L20 0 L23 7 L20 14 Z" fill="#E5483B" />
          </svg>
          Tương khắc
        </span>
      </figcaption>
    </figure>
  )
}
