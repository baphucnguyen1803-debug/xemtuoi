import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Clock, Compass, Heart, MinusCircle } from 'lucide-react'
import { ChonConGiap } from '../components/ChonConGiap'
import { GuiLink } from '../components/GuiLink'
import { HanhTrinh } from '../components/HanhTrinh'
import { NutQuayLai } from '../components/NutQuayLai'
import { TheoDoiKenh } from '../components/TheoDoiKenh'
import { linkChiaSe } from '../lib/chia-se'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { parseGiap, urlVuiTet } from '../lib/dieu-huong'
import { guiSuKien } from '../lib/ga'
import { nhoGiap } from '../lib/hanh-trinh'
import { CON_GIAP_TEN, type RigId } from '../lib/rig'
import { gioBanNgay, lichTheoTuoi, ngayDep, tenNgayAm, tenNgayDuong, type NgayTheoTuoi } from '../vui-tet/lich-tet'

/** Lịch Tết theo tuổi — pattern: list with highlighted summary (page-patterns). */
export function ManLichTet() {
  const [params] = useSearchParams()
  const giap = parseGiap(params.get('giap'))
  if (giap) return <Lich key={giap} giap={giap} />
  return (
    <main>
      <NutQuayLai />
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Bạn tuổi gì?</h1>
        <p className="muted">Xem ngày Tết nào hợp tuổi, giờ và hướng xuất hành.</p>
        <ChonConGiap den={(id) => urlVuiTet('lich-tet', id)} />
      </div>
      <HanhTrinh dangO="lich-tet" />
    </main>
  )
}

function Lich({ giap }: { giap: RigId }) {
  const [het, setHet] = useState(false)
  const ten = CON_GIAP_TEN[giap]
  const ds = lichTheoTuoi(giap)
  const dep = ngayDep(ds)
  useEffect(() => nhoGiap(giap), [giap])
  useEffect(() => guiSuKien('xem_lich_tet'), [])
  return (
    <main>
      <NutQuayLai />
      <div className="card" style={{ marginTop: 16 }}>
        <div className="vt-dau">
          <h1>Lịch Tết tuổi {ten}</h1>
          <Link className="btn-secondary" to="/lich-tet">
            Đổi tuổi
          </Link>
        </div>
        <h2>Ngày đẹp để xuất hành</h2>
        <ul className="lc-dep">
          {dep.map((n) => (
            <li key={n.am}>
              <img src={urlConGiapAnh(n.chi, 'nhay_cang')} alt="" width={72} height={72} />
              <strong>{tenNgayAm(n.am)}</strong>
              <span>{tenNgayDuong(n.duong)}</span>
              {n.hop ? <span className="lc-dep-hop">Hợp tuổi</span> : null}
            </li>
          ))}
        </ul>
        <p className="muted" style={{ margin: '12px 0 0' }}>Ngày hoàng đạo, không xung tuổi {ten}, tránh Tam Nương và Nguyệt Kỵ.</p>
      </div>

      <GuiLink
        className="btn-primary"
        chu="Gửi cho người thân"
        link={linkChiaSe('lich_tet', 'lich-tet', giap)}
        tieuDe="Lịch Tết 2027 theo tuổi"
        suKien="gui_lich_tet"
      />

      <ul className="lc-ds">
        {ds.filter((n) => het || n.am <= 10).map((n) => (
          <Ngay key={n.am} n={n} tuoi={ten} />
        ))}
      </ul>
      {het ? null : (
        <button type="button" className="btn-secondary vt-rong" onClick={() => setHet(true)}>
          Xem tiếp tới Rằm tháng Giêng
        </button>
      )}
      <p className="disclaimer card" style={{ marginTop: 16 }}>
        Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên. Tổng hợp
        từ các trang lịch âm và báo điện tử.
      </p>
      <TheoDoiKenh />
      <HanhTrinh vua="lich-tet" />
    </main>
  )
}

function Ngay({ n, tuoi }: { n: NgayTheoTuoi; tuoi: string }) {
  const [Icon, chu, kieu] = n.hoang_dao
    ? ([CheckCircle2, 'Ngày hoàng đạo', 'tot'] as const)
    : ([MinusCircle, 'Ngày hắc đạo', 'vua'] as const)
  return (
    <li className="card lc-ngay">
      <div className="lc-ngay-dau">
        <div>
          <strong className="lc-ngay-ten">{tenNgayAm(n.am)}</strong>
          <span>
            {tenNgayDuong(n.duong)} · {n.can_chi}
          </span>
        </div>
        <img src={urlConGiapAnh(n.chi, 'nhun_mung')} alt="" width={64} height={64} loading="lazy" />
      </div>
      <ul className="lc-nhan">
        <li className={`lc-${kieu}`}>
          <Icon size={18} aria-hidden="true" /> {chu}
        </li>
        {n.hop ? (
          <li className="lc-tot">
            <Heart size={18} aria-hidden="true" /> Hợp tuổi {tuoi}
          </li>
        ) : null}
        {n.xung ? (
          <li className="lc-tranh">
            <AlertCircle size={18} aria-hidden="true" /> Xung tuổi {tuoi}
          </li>
        ) : null}
        {n.kieng ? (
          <li className="lc-vua">
            <MinusCircle size={18} aria-hidden="true" /> {n.kieng}
          </li>
        ) : null}
      </ul>
      <p className="lc-dong">
        <Clock size={20} aria-hidden="true" />
        <span>
          <strong>Giờ đẹp:</strong>{' '}
          {gioBanNgay(n.gio).map((g, i, a) => (
            <span key={g}>
              <span className="lc-gio">{g}</span>
              {i < a.length - 1 ? ', ' : ''}
            </span>
          ))}
        </span>
      </p>
      <p className="lc-dong">
        <Compass size={20} aria-hidden="true" />
        <span>
          <strong>Hướng:</strong> cầu tài đi {n.tai_than}, cầu vui đi {n.hy_than}
        </span>
      </p>
    </li>
  )
}
