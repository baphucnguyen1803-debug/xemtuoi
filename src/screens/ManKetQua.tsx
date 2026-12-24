import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeftRight, Mars, Venus } from 'lucide-react'
import { canChiNam, rigIdFromLunarYear, tenConGiap, tuoiMu } from '../lib/amlich'
import { docThamSoKetQua } from '../lib/tham-so-ket-qua'
import { saoChieuMenh } from '../lib/sao-chieu-menh'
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

/** M2 lớp 1 — pattern: result summary (page-patterns). */
export function ManKetQua() {
  const [params, setParams] = useSearchParams()
  const khongNho = params.get('khongNho') === '1'
  const tham = docThamSoKetQua(params)

  if (!tham) {
    return <LinkKetQuaSai />
  }

  const { nam, gioi, namAm: lunarYear } = tham
  const rigId = rigIdFromLunarYear(lunarYear)
  const { canChi } = canChiNam(lunarYear)
  const tMu = tuoiMu(lunarYear, 2027)
  const sao = saoChieuMenh(tMu, gioi)
  const thaiTue = danhGiaThaiTue2027(rigId)
  const tamTai = danhGiaTamTai(rigId, 2027)
  const mau = mauHopTheoNamAm(lunarYear)

  /** Chỉ đổi gioi trên URL, giữ nam, truocTet, thang3, khongNho; thay mục lịch sử và không cuộn trang. */
  function doiGioi(moi: 'nam' | 'nu') {
    if (moi === gioi) return
    const tiep = new URLSearchParams(params)
    tiep.set('gioi', moi)
    setParams(tiep, { replace: true, preventScrollReset: true })
  }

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
        <div className="kq-gioi" role="group" aria-label="Giới tính">
          {(
            [
              ['nam', 'Nam', Mars],
              ['nu', 'Nữ', Venus],
            ] as const
          ).map(([id, ten, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={gioi === id}
              onClick={() => doiGioi(id)}
            >
              <Icon size={20} strokeWidth={2.4} aria-hidden="true" />
              {ten}
            </button>
          ))}
        </div>
        <Link
          className="btn-secondary kq-xem-nguoi-khac"
          to={urlSuaNamSinh(nam, gioi)}
        >
          <ArrowLeftRight size={20} aria-hidden="true" />
          Xem tuổi người khác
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
        <Link
          className="btn-primary"
          to={`/anh-tuoi?${params.toString()}`}
          style={{ textDecoration: 'none', marginTop: 0 }}
        >
          Tải ảnh tuổi của tôi
        </Link>
        <Link
          className="btn-secondary"
          to="/lam-thiep"
          style={{ width: '100%', marginTop: 8, display: 'flex' }}
        >
          Làm thiệp Tết
        </Link>
      </ThanhDinhDay>
    </main>
  )
}
