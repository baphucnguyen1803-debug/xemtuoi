import { Link, useSearchParams } from 'react-router-dom'
import {
  canChiNam,
  lunarYearFromBirth,
  rigIdFromLunarYear,
  tenConGiap,
  tuoiMu,
} from '../lib/amlich'
import { saoChieuMenh, type GioiTinh } from '../lib/sao-chieu-menh'
import { danhGiaThaiTue2027 } from '../lib/thai-tue'
import { danhGiaTamTai } from '../lib/tam-tai'
import { CON_GIAP_TEN } from '../lib/rig'
import { MucDoBadge } from '../components/MucDoBadge'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

/** M2 lớp 1 — pattern: result summary (page-patterns). */
export function ManKetQua() {
  const [params] = useSearchParams()
  const nam = Number(params.get('nam'))
  const gioi = (params.get('gioi') as GioiTinh) || 'nam'
  const truocTet = params.get('truocTet')
  const boQua = params.get('boQuaRanh') === '1'

  if (!Number.isInteger(nam) || nam < 1930 || nam > 2026) {
    return (
      <main className="card">
        <p>Thiếu năm sinh hợp lệ.</p>
        <Link className="btn-primary" to="/nam-sinh" style={{ textDecoration: 'none' }}>
          Nhập lại năm sinh
        </Link>
      </main>
    )
  }

  const lunarYear = lunarYearFromBirth({
    solarYear: nam,
    beforeTet: boQua ? false : truocTet === '1',
  })
  const rigId = rigIdFromLunarYear(lunarYear)
  const { canChi } = canChiNam(lunarYear)
  const tMu = tuoiMu(lunarYear, 2027)
  const sao = saoChieuMenh(tMu, gioi)
  const thaiTue = danhGiaThaiTue2027(rigId)
  const tamTai = danhGiaTamTai(rigId, 2027)

  return (
    <main>
      <Link className="btn-secondary" to="/nam-sinh">
        Quay lại
      </Link>
      <div className="card" style={{ marginTop: 16, textAlign: 'center' }}>
        <div className="zodiac-placeholder" style={{ width: 120, margin: '0 auto 12px' }}>
          {CON_GIAP_TEN[rigId]}
        </div>
        <h1>
          Tuổi {tenConGiap(lunarYear)} · {canChi} {lunarYear}
        </h1>
        <p className="muted">Năm dương lịch khai báo: {nam}</p>
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0', display: 'grid', gap: 8 }}>
        <li className="card">
          <strong>Sao chiếu mệnh 2027</strong>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 8 }}>
            <span>{sao.ten}</span>
            <MucDoBadge nhan={sao.nhan} mucDo={sao.mucDo} />
          </div>
        </li>
        <li className="card">
          <strong>Thái Tuế 2027</strong>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 8 }}>
            <span>{thaiTue.phamTheoVtc ? 'Có nguồn ghi phạm' : 'Không phạm'}</span>
            <MucDoBadge nhan={thaiTue.nhan} mucDo={thaiTue.mucDo} />
          </div>
        </li>
        <li className="card">
          <strong>Tam Tai</strong>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 8 }}>
            <span>{tamTai.gapTamTai ? 'Đang trong chu kỳ' : 'Không gặp năm này'}</span>
            <MucDoBadge nhan={tamTai.nhan} mucDo={tamTai.mucDo} />
          </div>
        </li>
      </ul>

      <p className="disclaimer card">{DISCLAIMER}</p>

      <Link className="btn-primary" to="/cach-tinh" style={{ textDecoration: 'none' }}>
        Cách tính và nguồn
      </Link>
      <p className="muted" style={{ marginTop: 12, textAlign: 'center' }}>
        Thiệp Tết và lớp 2 đang dựng tiếp (bước 5–7).
      </p>
    </main>
  )
}
