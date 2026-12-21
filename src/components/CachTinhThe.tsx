import type { ReactNode } from 'react'
import { ArrowRight, ChevronDown, Star } from 'lucide-react'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { CON_GIAP_TEN, type RigId } from '../lib/rig'
import { tuoiData } from '../lib/tuoi-data'
import { chuKyTamTai } from '../lib/tam-tai'
import { mauHopTheoNamAm } from '../lib/menh-mau'
import { canVienXam, hexMau } from '../lib/mau-swatch'
import { useDaThay, useDemSo } from '../lib/chuyen-dong'
import type { ViDuCachTinh } from '../lib/cach-tinh-vi-du'
import type { GioiTinh } from '../lib/sao-chieu-menh'

/** Khung chung: tiêu đề + 1 câu dẫn (≤ 2 dòng) + hình minh hoạ. */
function The({ id, tieuDe, dan, children }: { id: string; tieuDe: string; dan: string; children: ReactNode }) {
  return (
    <section id={id} className="card ct" style={{ marginTop: 12 }}>
      <h2>{tieuDe}</h2>
      <p className="ct-dan">{dan}</p>
      {children}
    </section>
  )
}

function Anh({ id, size = 56 }: { id: RigId; size?: number }) {
  return (
    <img
      src={urlConGiapAnh(id)}
      alt={`Con giáp ${CON_GIAP_TEN[id]}`}
      width={size}
      height={size}
      draggable={false}
      className="ct-anh"
      style={{ width: size, height: size }}
    />
  )
}

/* ————— 1. Năm âm lịch và con giáp ————— */
export function TheAmLich({ vd }: { vd: ViDuCachTinh }) {
  const { namSinh, tet, truocTet, caNhan } = vd
  const dau = new Date(namSinh, 0, 1).getTime()
  const cuoi = new Date(namSinh, 11, 31).getTime()
  const tiLe = Math.min(94, Math.max(6, ((new Date(namSinh, tet.month - 1, tet.day).getTime() - dau) / (cuoi - dau)) * 100))
  return (
    <The
      id="am-lich"
      tieuDe="Năm âm lịch và con giáp"
      dan={`Con giáp đổi vào mùng 1 Tết, không phải ngày 1/1. Năm ${namSinh}, mùng 1 Tết rơi vào ${tet.day}/${tet.month}.`}
    >
      <div className="ct-dai" role="img" aria-label={`Năm ${namSinh}: mùng 1 Tết là ngày ${tet.day}/${tet.month}`}>
        <span className="ct-dai-truoc" style={{ width: `${tiLe}%` }} />
        <span className="ct-co" style={{ left: `${tiLe}%` }}>
          <Star size={20} aria-hidden="true" />
        </span>
      </div>
      <div className="ct-dai-chu">
        <span>1/1</span>
        <span>31/12</span>
      </div>
      <div className="ct-hang-nam">
        <div className={`ct-nam-hang${caNhan && !truocTet ? ' ct-o-ban' : ''}`}>
          <p className="ct-dong">Sinh từ mùng 1 Tết</p>
          <ArrowRight size={28} aria-hidden="true" />
          <div className="ct-ket-qua">
            <Anh id={vd.namSauTet.rigId} size={48} />
            <p className="ct-ghi">{vd.namSauTet.canChi}</p>
          </div>
        </div>
        <div className={`ct-nam-hang${caNhan && truocTet ? ' ct-o-ban' : ''}`}>
          <p className="ct-dong">Sinh trước mùng 1 Tết</p>
          <ArrowRight size={28} aria-hidden="true" />
          <div className="ct-ket-qua">
            <Anh id={vd.namTruoc.rigId} size={48} />
            <p className="ct-ghi">{vd.namTruoc.canChi}</p>
          </div>
        </div>
      </div>
      <p className="ct-ghi">
        {caNhan
          ? `Bạn sinh năm ${namSinh}, ${truocTet ? 'trước' : 'từ'} mùng 1 Tết: tuổi ${CON_GIAP_TEN[vd.rigId]}.`
          : 'Sinh trước mùng 1 Tết thì lùi về con giáp của năm trước.'}
      </p>
    </The>
  )
}

/* ————— 2. Tuổi mụ và sao chiếu mệnh ————— */
const GOC_SAO = 360 / 9
const DU_THEO_VONG = [1, 2, 3, 4, 5, 6, 7, 8, 0]

function toaDo(cx: number, cy: number, r: number, doGoc: number): [number, number] {
  const a = ((doGoc - 90) * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

function VongSao({ gioi, du, laBan, chay }: { gioi: GioiTinh; du: number; laBan: boolean; chay: boolean }) {
  const bang = gioi === 'nam' ? tuoiData.sao_chieu_menh.bang_nam : tuoiData.sao_chieu_menh.bang_nu
  const idxBan = DU_THEO_VONG.indexOf(du)
  const cx = 150
  const cy = 150
  const gocKim = (idxBan + 0.5) * GOC_SAO
  return (
    <figure className="ct-vong">
      <figcaption className="ct-dong">
        Vòng sao của {gioi === 'nam' ? 'nam' : 'nữ'}
        {laBan ? ' (bạn)' : ''}: {bang[String(du)]}
      </figcaption>
      <svg viewBox="0 0 300 300" width="100%" role="img" aria-label={`Vòng 9 sao của ${gioi === 'nam' ? 'nam' : 'nữ'}, kim chỉ sao ${bang[String(du)]}`}>
        {DU_THEO_VONG.map((d, i) => {
          const a0 = i * GOC_SAO
          const a1 = (i + 1) * GOC_SAO
          const [x0, y0] = toaDo(cx, cy, 146, a0)
          const [x1, y1] = toaDo(cx, cy, 146, a1)
          const [x2, y2] = toaDo(cx, cy, 58, a1)
          const [x3, y3] = toaDo(cx, cy, 58, a0)
          const chon = d === du
          const [tx, ty] = toaDo(cx, cy, 104, a0 + GOC_SAO / 2)
          const tu = (bang[String(d)] ?? '').split(' ')
          return (
            <g key={d}>
              <path
                d={`M${x0} ${y0} A146 146 0 0 1 ${x1} ${y1} L${x2} ${y2} A58 58 0 0 0 ${x3} ${y3} Z`}
                fill={chon ? '#FCE8CC' : '#FFFFFF'}
                stroke={chon ? '#1F3A68' : '#2EC4B6'}
                strokeWidth={chon ? 4 : 2}
              />
              <text
                x={tx}
                y={ty - (tu.length - 1) * 9}
                textAnchor="middle"
                fontSize="17"
                fontWeight={chon ? 800 : 600}
                fill="#1F3A68"
              >
                {tu.map((t, k) => (
                  <tspan key={k} x={tx} dy={k === 0 ? 6 : 19}>
                    {t}
                  </tspan>
                ))}
              </text>
            </g>
          )
        })}
        <g className={chay ? 'ct-kim' : ''} style={{ transform: `rotate(${gocKim}deg)`, transformOrigin: '150px 150px' }}>
          <path d="M150 150 L150 98 M150 98 L142 112 M150 98 L158 112" stroke="#1F3A68" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        <circle cx={cx} cy={cy} r="9" fill="#1F3A68" />
      </svg>
    </figure>
  )
}

export function TheTuoiMuSao({ vd }: { vd: ViDuCachTinh }) {
  const [ref, thay] = useDaThay<HTMLDivElement>()
  const tm = useDemSo(vd.tuoiMu, thay)
  const hien = thay ? vd.tuoiMu : 0
  void hien
  const gioi: GioiTinh[] = vd.gioi ? [vd.gioi] : ['nam', 'nu']
  return (
    <The
      id="sao"
      tieuDe="Tuổi mụ và sao chiếu mệnh"
      dan="Lấy tuổi mụ chia 9, số dư cho biết bạn rơi vào sao nào."
    >
      <div ref={ref} className={thay ? 'ct-chay' : 'ct-cho'}>
        <p className="ct-phep ct-dong1">
          2027 − {vd.lunarYear} + 1 = <strong>{tm}</strong> tuổi mụ
        </p>
        <p className="ct-phep ct-dong2">
          {vd.tuoiMu} chia 9 dư <strong>{vd.du}</strong>
        </p>
        {gioi.map((g) => (
          <VongSao key={g} gioi={g} du={vd.du} laBan={vd.gioi === g} chay={thay} />
        ))}
        {vd.gioi ? null : <p className="ct-ghi">Nam và nữ có hai vòng sao khác nhau.</p>}
      </div>
    </The>
  )
}

/* ————— 3. Thái Tuế ————— */
export function TheThaiTue({ vd }: { vd: ViDuCachTinh }) {
  const { pho_bien, vtc_them, quan_he } = tuoiData.thai_tue_2027
  const ds = [...pho_bien, ...vtc_them] as RigId[]
  return (
    <The
      id="thai-tue"
      tieuDe="Thái Tuế"
      dan="Năm 2027 là năm Mùi. Đây là các tuổi được nhắc khi nói về Thái Tuế."
    >
      <ul className="ct-ds">
        {ds.map((id) => {
          const rieng = (vtc_them as string[]).includes(id)
          return (
            <li key={id} className={`ct-hang${vd.caNhan && vd.rigId === id ? ' ct-o-ban' : ''}`}>
              <Anh id={id} size={52} />
              <div>
                <p className="ct-dong">
                  Tuổi {CON_GIAP_TEN[id]}
                  {vd.caNhan && vd.rigId === id ? ' (bạn)' : ''}
                </p>
                <p className="ct-ghi">{rieng ? 'Chỉ một trang ghi' : (quan_he[id] ?? 'Được nhắc nhiều')}</p>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="ct-ghi">Nguồn khác nhau ở tuổi Thìn: một trang ghi, các trang khác không ghi.</p>
    </The>
  )
}

/* ————— 4. Tam Tai ————— */
const NAM_THANH = Array.from({ length: 12 }, (_, i) => 2025 + i)

export function TheTamTai({ vd }: { vd: ViDuCachTinh }) {
  const nhom = tuoiData.tam_tai.nhom
  const nhomBan = nhom.find((g) => (g.members as string[]).includes(vd.rigId))!
  const chuKy = chuKyTamTai(nhomBan.nam[0], 2027)
  return (
    <The
      id="tam-tai"
      tieuDe="Tam Tai"
      dan="Mỗi nhóm ba con giáp gặp Tam Tai ba năm liền, 12 năm lặp lại một lần."
    >
      <ul className="ct-ds">
        {nhom.map((g) => {
          const ky = chuKyTamTai(g.nam[0], 2027)
          const laBan = g === nhomBan
          return (
            <li key={g.members.join('-')} className={`ct-hang${laBan && vd.caNhan ? ' ct-o-ban' : ''}`}>
              <span className="ct-ba-anh">
                {g.members.map((m) => (
                  <Anh key={m} id={m} size={44} />
                ))}
              </span>
              <div>
                <p className="ct-dong">
                  {ky[0]}–{ky[2]}
                  {laBan && vd.caNhan ? ' (bạn)' : ''}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="ct-ghi">{vd.caNhan ? 'Nhóm của bạn' : `Ví dụ nhóm tuổi ${CON_GIAP_TEN[vd.rigId]}`}: Tam Tai {chuKy[0]}–{chuKy[2]}.</p>
      <div className="ct-thanh" role="list" aria-label="Thanh 12 năm từ 2025 đến 2036">
        {NAM_THANH.map((n) => {
          const tt = n >= chuKy[0] && n <= chuKy[2]
          return (
            <span
              key={n}
              role="listitem"
              className={`ct-nam${tt ? ' ct-nam-tt' : ''}${n === 2027 ? ' ct-nam-xem' : ''}`}
              aria-label={`${n}${tt ? ', năm Tam Tai' : ''}${n === 2027 ? ', năm xem' : ''}`}
            >
              {n === 2027 ? <Star size={16} aria-hidden="true" /> : null}
              {n}
            </span>
          )
        })}
      </div>
      <p className="ct-ghi">Ô tô đậm: 3 năm Tam Tai. Ô có sao: năm 2027.</p>
    </The>
  )
}

/* ————— 5. Mệnh và màu ————— */
export function TheMenhMau({ vd }: { vd: ViDuCachTinh }) {
  const mau = mauHopTheoNamAm(vd.lunarYear)
  return (
    <The
      id="menh"
      tieuDe="Mệnh và màu hợp"
      dan="Mệnh tính theo năm sinh âm lịch, không chỉ theo con giáp."
    >
      <div className="ct-chuoi">
        <div className="ct-buoc">
          <Anh id={vd.rigId} size={48} />
          <p className="ct-dong">Con giáp: {CON_GIAP_TEN[vd.rigId]}</p>
        </div>
        <ChevronDown size={28} aria-hidden="true" />
        <div className="ct-buoc">
          <p className="ct-dong">Can chi: {vd.canChi}</p>
        </div>
        <ChevronDown size={28} aria-hidden="true" />
        <div className="ct-buoc">
          <p className="ct-dong">
            Mệnh: {vd.nap.ten}
            <span className="ct-ghi" style={{ display: 'block' }}>
              {vd.nap.nghia}
            </span>
          </p>
        </div>
        <ChevronDown size={28} aria-hidden="true" />
        <div className="ct-buoc">
          <div>
            <p className="ct-dong">Màu bản mệnh</p>
            <div className="ct-cham">
              {mau.banMenh.map((m) => {
                const hex = hexMau(m)
                return (
                  <span key={m} className="ct-cham-mau">
                    <span
                      aria-hidden="true"
                      style={{ background: hex, border: canVienXam(hex) ? '2px solid #9AA0A6' : '2px solid transparent' }}
                    />
                    {m}
                  </span>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      {vd.caNhan ? null : <p className="ct-ghi">Hai người cùng con giáp có thể khác mệnh.</p>}
    </The>
  )
}
