import { Link, useSearchParams } from 'react-router-dom'
import { ChonConGiap } from '../components/ChonConGiap'
import { NutQuayLai } from '../components/NutQuayLai'
import { VuiTet } from '../components/VuiTet'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { parseGiap, urlVuiTet } from '../lib/dieu-huong'
import { CON_GIAP_TEN, type RigId } from '../lib/rig'
import { tet2027 } from '../vui-tet/du-lieu'
import { tuoiXongDat, type NguoiXongDat } from '../vui-tet/xong-dat'

/** Tuổi xông đất 2027 — pattern: lookup + grouped result (page-patterns). */
export function ManXongDat() {
  const [params] = useSearchParams()
  const giap = parseGiap(params.get('giap'))
  if (giap) return <KetQuaXongDat giap={giap} />
  return (
    <main>
      <NutQuayLai />
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Chủ nhà tuổi gì?</h1>
        <p className="muted">Xem nên mời ai xông đất sáng mùng 1 Tết, thứ Bảy 6/2/2027.</p>
        <ChonConGiap den={(id) => urlVuiTet('xong-dat', id)} />
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <VuiTet tieuDe="Vui Tết tiếp" bo="xong-dat" />
      </div>
    </main>
  )
}

function KetQuaXongDat({ giap }: { giap: RigId }) {
  const ten = CON_GIAP_TEN[giap]
  const { nenMoi, canNhac, nenTranh } = tuoiXongDat(giap)
  const coThin = [...nenMoi, ...canNhac].some((n) => n.id === 'thin')
  return (
    <main>
      <NutQuayLai />
      <div className="card" style={{ marginTop: 16 }}>
        <div className="vt-dau">
          <h1>Chủ nhà tuổi {ten}</h1>
          <Link className="btn-secondary" to="/xong-dat">
            Đổi tuổi
          </Link>
        </div>
        <p className="muted">Mời ai xông đất sáng mùng 1, thứ Bảy 6/2/2027?</p>
        {nenMoi.length ? (
          <Nhom ten="Nên mời" kieu="tot" ds={nenMoi} />
        ) : (
          <p className="nh-cau">
            <strong>Năm nay chưa có tuổi thật hợp</strong>
            Các tuổi hợp với tuổi {ten} đều đang vướng hạn 2027. Nhà bạn có thể chọn trong nhóm dưới, hoặc
            mời người vui vẻ, dễ mến.
          </p>
        )}
        {canNhac.length ? <Nhom ten="Hợp chủ nhà, nên cân nhắc" kieu="vua" ds={canNhac} /> : null}
        <Nhom ten="Nên tránh" kieu="tranh" ds={nenTranh} />
        {coThin ? (
          <p className="muted" role="note" style={{ marginTop: 16 }}>
            {tet2027.xong_dat.khac_biet_nguon}
          </p>
        ) : null}
        <p className="disclaimer" style={{ marginTop: 16 }}>
          Năm sinh tính theo âm lịch. Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin,
          không phải lời khuyên.
        </p>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <VuiTet tieuDe="Vui Tết tiếp" giap={giap} bo="xong-dat" />
      </div>
      <p className="muted vt-nguon">Nội dung tổng hợp từ các trang lịch âm và báo điện tử.</p>
    </main>
  )
}

function Nhom({ ten, kieu, ds }: { ten: string; kieu: 'tot' | 'vua' | 'tranh'; ds: NguoiXongDat[] }) {
  return (
    <section>
      <h2 className={`xd-nhom xd-${kieu}`}>{ten}</h2>
      <ul className="xd-ds">
        {ds.map((n) => (
          <li key={n.id} className={`xd-o xd-${kieu}`}>
            <img src={urlConGiapAnh(n.id, kieu === 'tot' ? 'li_xi' : 'cui_chao')} alt="" width={76} height={76} />
            <div>
              <strong>Tuổi {n.ten}</strong>
              <span>{n.lyDo}</span>
              {kieu === 'tranh' ? null : <span className="xd-nam">Sinh {n.nam.join(', ')}</span>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
