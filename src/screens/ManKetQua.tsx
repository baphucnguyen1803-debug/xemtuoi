import { Link, useSearchParams } from 'react-router-dom'
import { Pencil } from 'lucide-react'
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
import { mauHopTheoNamAm } from '../lib/menh-mau'
import { urlSuaNamSinh } from '../lib/dieu-huong'
import { MucDoBadge } from '../components/MucDoBadge'
import { ConGiapView } from '../components/ConGiapView'
import { LinkKetQuaSai } from '../components/LinkKetQuaSai'
import { LaGiButton } from '../components/LaGiButton'
import { MauSwatch } from '../components/MauSwatch'
import { DongNguonTongHop } from '../components/DongNguonTongHop'
import { ThanhDinhDay } from '../components/ThanhDinhDay'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

function parseGioi(raw: string | null): GioiTinh | null {
  if (raw === 'nam' || raw === 'nu') return raw
  return null
}

/** M2 lớp 1 — pattern: result summary (page-patterns). */
export function ManKetQua() {
  const [params] = useSearchParams()
  const nam = Number(params.get('nam'))
  const gioi = parseGioi(params.get('gioi'))
  const truocTet = params.get('truocTet')
  const thang3 = params.get('thang3') === '1'
  const khongNho = params.get('khongNho') === '1'

  if (!gioi || !Number.isInteger(nam) || nam < 1930 || nam > 2026) {
    return <LinkKetQuaSai />
  }

  const lunarYear = lunarYearFromBirth({
    solarYear: nam,
    beforeTet: thang3 || khongNho ? false : truocTet === '1',
  })
  const rigId = rigIdFromLunarYear(lunarYear)
  const { canChi } = canChiNam(lunarYear)
  const tMu = tuoiMu(lunarYear, 2027)
  const sao = saoChieuMenh(tMu, gioi)
  const thaiTue = danhGiaThaiTue2027(rigId)
  const tamTai = danhGiaTamTai(rigId, 2027)
  const mau = mauHopTheoNamAm(lunarYear)

  return (
    <main className="page-with-sticky">
      <div className="card" style={{ textAlign: 'center' }}>
        <ConGiapView id={rigId} size={180} />
        <h1 style={{ marginTop: 12 }}>
          Tuổi {tenConGiap(lunarYear)} · {canChi} {lunarYear}
        </h1>
        <p className="muted" style={{ marginBottom: 0 }}>
          Sinh năm {nam} (dương lịch)
        </p>
        <Link className="link-nho" to={urlSuaNamSinh(nam, gioi)}>
          <Pencil size={18} aria-hidden="true" />
          Sửa năm sinh
        </Link>
        {khongNho ? (
          <p className="muted" role="note">
            Bạn chọn &quot;Tôi không nhớ&quot; ngày Tết — kết quả lấy theo năm dương lịch {nam}. Nếu
            bạn sinh tháng 1–2, có thể thuộc năm âm trước.
          </p>
        ) : null}
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0', display: 'grid', gap: 8 }}>
        <li className="card">
          <div className="muc-tieu-de">
            <strong>Sao chiếu mệnh 2027</strong>
            <LaGiButton muc="sao_chieu_menh" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
            <span>{sao.ten}</span>
            <MucDoBadge nhan={sao.nhan} mucDo={sao.mucDo} />
          </div>
        </li>
        <li className="card">
          <div className="muc-tieu-de">
            <strong>Thái Tuế 2027</strong>
            <LaGiButton muc="thai_tue" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
            <span>{thaiTue.tomTat}</span>
            <MucDoBadge nhan={thaiTue.nhan} mucDo={thaiTue.mucDo} />
          </div>
          <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
            {thaiTue.giaiThich}
          </p>
        </li>
        <li className="card">
          <div className="muc-tieu-de">
            <strong>Tam Tai</strong>
            <LaGiButton muc="tam_tai" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
            <span>{tamTai.gapTamTai ? 'Đang trong chu kỳ' : 'Không gặp năm này'}</span>
            <MucDoBadge nhan={tamTai.nhan} mucDo={tamTai.mucDo} />
          </div>
          {!tamTai.gapTamTai && tamTai.namTamTai ? (
            <p className="muted" style={{ marginTop: 8 }}>
              Tam Tai tiếp theo: {tamTai.namTamTai[0]}–{tamTai.namTamTai[2]}
            </p>
          ) : null}
        </li>
        <li className="card">
          <strong>Màu hợp mệnh</strong>
          <p className="muted" style={{ marginTop: 4 }}>
            Theo mệnh {mau.menhTen}
            {mau.menhNghia ? `, ${mau.menhNghia.toLowerCase()}` : ''}
          </p>
          <p style={{ margin: '12px 0 4px', fontWeight: 700 }}>Bản mệnh</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {mau.banMenh.map((m) => (
              <MauSwatch key={`bm-${m}`} ten={m} size={32} />
            ))}
          </div>
          <p style={{ margin: '12px 0 4px', fontWeight: 700 }}>Tương sinh</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {mau.tuongSinh.map((m) => (
              <MauSwatch key={`ts-${m}`} ten={m} size={32} />
            ))}
          </div>
        </li>
      </ul>

      <p className="disclaimer card">{DISCLAIMER}</p>

      <Link
        className="btn-secondary"
        to={`/xem-them?${params.toString()}`}
        style={{ width: '100%', marginTop: 8, display: 'flex', justifyContent: 'center' }}
      >
        Xem thêm về tuổi của bạn
      </Link>

      <DongNguonTongHop search={params.toString()} />

      <ThanhDinhDay className="sticky-cta">
        <Link className="btn-primary" to="/lam-thiep" style={{ textDecoration: 'none', marginTop: 0 }}>
          Làm thiệp Tết
        </Link>
      </ThanhDinhDay>
    </main>
  )
}
