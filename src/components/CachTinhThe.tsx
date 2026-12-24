import { useState, type ReactNode } from 'react'
import { ChevronDown, Star } from 'lucide-react'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { CON_GIAP_TEN, type RigId } from '../lib/rig'
import { tuoiData } from '../lib/tuoi-data'
import { mauHopTheoNamAm } from '../lib/menh-mau'
import { canVienXam, hexMau } from '../lib/mau-swatch'
import { useDaThay, useDemSo } from '../lib/chuyen-dong'
import { viTriBanTrenThanh, viTriTrenThanh, type ViDuCachTinh } from '../lib/cach-tinh-vi-du'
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
  const { namSinh, tet, caNhan } = vd
  const [ref, thay] = useDaThay<HTMLDivElement>()
  const tiLeTet = viTriTrenThanh(namSinh, tet.day, tet.month)
  const tiLeBan = viTriBanTrenThanh(vd)
  const ngayTet = `${tet.day}/${tet.month}`
  const hienTet = thay ? tiLeTet : 0
  return (
    <The
      id="am-lich"
      tieuDe="Năm âm lịch và con giáp"
      dan={`Con giáp đổi vào mùng 1 Tết, không phải ngày 1/1. Năm ${namSinh}, mùng 1 Tết rơi vào ${ngayTet}.`}
    >
      <div
        ref={ref}
        className="ct-tl"
        role="img"
        aria-label={`Năm ${namSinh}: trước mùng 1 Tết (${ngayTet}) là năm ${vd.namTruoc.canChi}, từ mùng 1 Tết là năm ${vd.namSauTet.canChi}`}
      >
        <div className="ct-tl-dau">
          <div className="ct-tl-nam">
            <Anh id={vd.namTruoc.rigId} size={56} />
            <p className="ct-dong">{vd.namTruoc.canChi}</p>
            <p className="ct-ghi">Trước mùng 1 Tết</p>
          </div>
          <div className="ct-tl-nam ct-tl-nam-sau">
            <Anh id={vd.namSauTet.rigId} size={56} />
            <p className="ct-dong">{vd.namSauTet.canChi}</p>
            <p className="ct-ghi">Từ mùng 1 Tết</p>
          </div>
        </div>
        <div className="ct-dai" data-tet={tiLeTet.toFixed(1)}>
          <span className="ct-dai-truoc" style={{ width: `${hienTet}%` }} />
          <span className="ct-co" style={{ left: `${hienTet}%` }}>
            <Star size={20} aria-hidden="true" />
          </span>
          {tiLeBan != null ? (
            <span className="ct-ban-cham" style={{ left: `${tiLeBan}%` }}>
              <span className="ct-ban-nhan">Bạn</span>
            </span>
          ) : null}
        </div>
        <div className="ct-dai-chu">
          <span>1/1</span>
          <span className="ct-tet-chu">
            <Star size={16} aria-hidden="true" /> Mùng 1 Tết: {ngayTet}
          </span>
          <span>31/12</span>
        </div>
      </div>
      <p className="ct-ghi">
        {caNhan
          ? vd.amLich
            ? `Bạn chọn năm âm lịch ${namSinh}: tuổi ${CON_GIAP_TEN[vd.rigId]}.`
            : vd.khongNho
            ? `Bạn chưa nhớ tháng sinh, nên tính theo năm dương lịch ${namSinh}: tuổi ${CON_GIAP_TEN[vd.rigId]}.`
            : `Bạn sinh năm ${namSinh}, ${vd.truocTet ? 'trước' : 'từ'} mùng 1 Tết: tuổi ${CON_GIAP_TEN[vd.rigId]}.`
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
type NhomTamTaiData = (typeof tuoiData.tam_tai.nhom)[number]

function NhomTamTai({ g, laBan, vd }: { g: NhomTamTaiData; laBan: boolean; vd: ViDuCachTinh }) {
  return (
    <div className={`ct-nhom-tt${laBan ? ' ct-o-ban' : ''}`}>
      <p className="ct-dong">
        Tam Tai {g.nam[0]}–{g.nam[2]}
        {laBan ? (vd.caNhan ? ' (nhóm của bạn)' : ` (ví dụ tuổi ${CON_GIAP_TEN[vd.rigId]})`) : ''}
      </p>
      <p className="ct-ba-anh" aria-label="Ba con giáp của nhóm">
        {g.members.map((m) => (
          <span key={m} className="ct-tt-con">
            <Anh id={m} size={52} />
            <span className="ct-ghi">{CON_GIAP_TEN[m]}</span>
          </span>
        ))}
      </p>
      <div className="ct-thanh" role="list" aria-label={`Ba năm Tam Tai ${g.nam[0]} đến ${g.nam[2]}`}>
        {g.nam.map((n, i) => (
          <span
            key={n}
            role="listitem"
            className={`ct-nam ct-nam-tt${n === 2027 ? ' ct-nam-xem' : ''}`}
            aria-label={`Năm ${g.nam_chi[i]} ${n}${n === 2027 ? ', năm xem' : ''}`}
          >
            {n === 2027 ? <Star size={16} aria-hidden="true" /> : null}
            <span className="ct-nam-chi">{g.nam_chi[i]}</span>
            {n}
          </span>
        ))}
      </div>
      <p className="ct-ghi" style={{ marginBottom: 0 }}>
        {(g.nam as number[]).includes(2027) ? 'Năm 2027 nằm trong 3 năm này.' : 'Năm 2027 không nằm trong 3 năm này.'}
      </p>
    </div>
  )
}

export function TheTamTai({ vd }: { vd: ViDuCachTinh }) {
  const [xemKhac, setXemKhac] = useState(false)
  const nhom = tuoiData.tam_tai.nhom
  const nhomBan = nhom.find((g) => (g.members as string[]).includes(vd.rigId))!
  const khac = nhom.filter((g) => g !== nhomBan)
  return (
    <The
      id="tam-tai"
      tieuDe="Tam Tai"
      dan="Mỗi nhóm ba con giáp gặp Tam Tai ba năm liền, 12 năm lặp lại một lần."
    >
      <NhomTamTai g={nhomBan} laBan vd={vd} />
      <button
        type="button"
        className="link-nho ct-xem-khac"
        aria-expanded={xemKhac}
        aria-controls="tam-tai-khac"
        onClick={() => setXemKhac((v) => !v)}
      >
        {xemKhac ? 'Ẩn các nhóm khác' : 'Xem các nhóm khác'}
        <ChevronDown size={18} aria-hidden="true" className={xemKhac ? 'acc-mo' : undefined} />
      </button>
      {xemKhac ? (
        <div id="tam-tai-khac" className="ct-nhom-khac">
          {khac.map((g) => (
            <NhomTamTai key={g.members.join('-')} g={g} laBan={false} vd={vd} />
          ))}
        </div>
      ) : null}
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
