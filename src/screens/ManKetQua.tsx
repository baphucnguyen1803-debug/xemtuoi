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
import { MucDoBadge } from '../components/MucDoBadge'
import { ConGiapView } from '../components/ConGiapView'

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
        <ConGiapView id={rigId} size={180} />
        <h1 style={{ marginTop: 12 }}>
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

      <Link className="btn-primary" to="/lam-thiep" style={{ textDecoration: 'none' }}>
        Làm thiệp Tết
      </Link>
      <Link
        className="btn-secondary"
        to={`/xem-them?${params.toString()}`}
        style={{ width: '100%', marginTop: 8, display: 'flex', justifyContent: 'center' }}
      >
        Xem thêm về tuổi của bạn
      </Link>
      <Link
        className="btn-secondary"
        to="/cach-tinh"
        style={{ width: '100%', marginTop: 8, display: 'flex', justifyContent: 'center' }}
      >
        Cách tính và nguồn
      </Link>
    </main>
  )
}
