import { type ReactNode } from 'react'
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
import { mauHopTheoNamAm } from '../lib/menh-mau'
import { MucDoBadge } from '../components/MucDoBadge'
import { ConGiapView } from '../components/ConGiapView'
import { NguonButton } from '../components/NguonButton'
import { LinkKetQuaSai } from '../components/LinkKetQuaSai'
import { LaGiButton } from '../components/LaGiButton'
import { MauSwatch } from '../components/MauSwatch'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

function parseGioi(raw: string | null): GioiTinh | null {
  if (raw === 'nam' || raw === 'nu') return raw
  return null
}

function HangLaGiNguon({
  laGi,
  nguon,
}: {
  laGi: ReactNode
  nguon: ReactNode
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 8,
        alignItems: 'flex-start',
      }}
    >
      {laGi}
      {nguon}
    </div>
  )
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
  const mauHien = [...mau.banMenh, ...mau.tuongSinh].slice(0, 4)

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
        <p className="muted">Sinh năm {nam} (dương lịch)</p>
        {khongNho ? (
          <p className="muted" role="note">
            Bạn chọn &quot;Tôi không nhớ&quot; ngày Tết — kết quả lấy theo năm dương lịch {nam}. Nếu
            bạn sinh tháng 1–2, có thể thuộc năm âm trước.
          </p>
        ) : null}
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0', display: 'grid', gap: 8 }}>
        <li className="card">
          <strong>Sao chiếu mệnh 2027</strong>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 8 }}>
            <span>{sao.ten}</span>
            <MucDoBadge nhan={sao.nhan} mucDo={sao.mucDo} />
          </div>
          <HangLaGiNguon
            laGi={<LaGiButton muc="sao_chieu_menh" />}
            nguon={<NguonButton muc="sao_chieu_menh" />}
          />
        </li>
        <li className="card">
          <strong>Thái Tuế 2027</strong>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 8 }}>
            <span>{thaiTue.tomTat}</span>
            <MucDoBadge nhan={thaiTue.nhan} mucDo={thaiTue.mucDo} />
          </div>
          <p className="muted" style={{ marginTop: 8 }}>
            {thaiTue.giaiThich}
          </p>
          <HangLaGiNguon
            laGi={<LaGiButton muc="thai_tue" />}
            nguon={<NguonButton muc="thai_tue" />}
          />
        </li>
        <li className="card">
          <strong>Tam Tai</strong>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 8 }}>
            <span>{tamTai.gapTamTai ? 'Đang trong chu kỳ' : 'Không gặp năm này'}</span>
            <MucDoBadge nhan={tamTai.nhan} mucDo={tamTai.mucDo} />
          </div>
          {!tamTai.gapTamTai && tamTai.namTamTai ? (
            <p className="muted" style={{ marginTop: 8 }}>
              Tam Tai tiếp theo: {tamTai.namTamTai[0]}–{tamTai.namTamTai[2]}
            </p>
          ) : null}
          <HangLaGiNguon
            laGi={<LaGiButton muc="tam_tai" />}
            nguon={<NguonButton muc="tam_tai" />}
          />
        </li>
        <li className="card">
          <strong>Màu hợp mệnh</strong>
          <p className="muted" style={{ marginTop: 4 }}>
            Theo mệnh {mau.menhTen}
            {mau.menhNghia ? `, ${mau.menhNghia.toLowerCase()}` : ''}
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              marginTop: 8,
              justifyContent: 'flex-start',
            }}
          >
            {mauHien.map((m) => (
              <MauSwatch key={m} ten={m} size={32} />
            ))}
          </div>
          <div style={{ marginTop: 8 }}>
            <NguonButton muc="mau_hop" />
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
