import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Calculator, ChevronDown } from 'lucide-react'
import { canChiNam, rigIdFromLunarYear } from '../lib/amlich'
import { daiSao, TEN_GIOI, type GioiTinh } from '../lib/sao-chieu-menh'
import {
  mauHopTheoNamAm,
  napAmTuNamAm,
  NAM_2027_MENH,
  cauQuanHeNamThuong,
} from '../lib/menh-mau'
import { useDoiGioi } from '../lib/use-doi-gioi'
import { docThamSoKetQua } from '../lib/tham-so-ket-qua'
import { danhGiaThaiTue2027 } from '../lib/thai-tue'
import { danhGiaTamTai } from '../lib/tam-tai'
import { CON_GIAP_TEN } from '../lib/rig'
import { MucDoBadge } from '../components/MucDoBadge'
import { HanhTrinh } from '../components/HanhTrinh'
import { ChonGioi } from '../components/ChonGioi'
import { BanDungODau } from '../components/BanDungODau'
import { LinkKetQuaSai } from '../components/LinkKetQuaSai'
import { VongNguHanh } from '../components/VongNguHanh'
import { MauSwatch } from '../components/MauSwatch'
import { DongNguonTongHop } from '../components/DongNguonTongHop'
import { urlCachTinh } from '../lib/dieu-huong'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

/** M3 lớp 2 — pattern: accordion detail cards (surfaces/page-patterns). */
export function ManXemThem() {
  const [params] = useSearchParams()
  const [mo, setMo] = useState<'vong' | 'sao' | 'tam' | 'menh' | null>('vong')

  const doiGioi = useDoiGioi()
  const tham = docThamSoKetQua(params)
  if (!tham) return <LinkKetQuaSai />
  const { gioi, namAm: lunarYear } = tham

  const rigId = rigIdFromLunarYear(lunarYear)
  const { canChi } = canChiNam(lunarYear)
  const dsGioi: GioiTinh[] = gioi ? [gioi] : ['nam', 'nu']
  const saoDai = dsGioi.map((g) => ({ g, dong: daiSao(lunarYear, g, 2027, 2034) }))
  const nap = napAmTuNamAm(lunarYear)
  const mau = mauHopTheoNamAm(lunarYear)
  const thaiTue = danhGiaThaiTue2027(rigId)
  const tamTai = danhGiaTamTai(rigId, 2027)

  /** "Thuỷ khắc Hoả" + "Theo dân gian, …" */
  const [quanHe, conLai] = cauQuanHeNamThuong(nap.hanh).split(': ')
  const giaiThichQuanHe = conLai.charAt(0).toUpperCase() + conLai.slice(1)

  function toggle(id: 'vong' | 'sao' | 'tam' | 'menh') {
    setMo((cur) => (cur === id ? null : id))
    // cuộn tới thẻ
    requestAnimationFrame(() => {
      document.getElementById(`the-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <main>
      <Link className="btn-secondary nut-lui" to={`/ket-qua?${params.toString()}`}>
        <ArrowLeft size={20} strokeWidth={2.4} aria-hidden="true" />
        Quay lại
      </Link>
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Xem thêm về tuổi của bạn</h1>
        <p className="muted">
          Tuổi {CON_GIAP_TEN[rigId]} · {canChi} {lunarYear}
        </p>
      </div>

      {/* Thẻ 1: Vòng 12 con giáp */}
      <section id="the-vong" className="card" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="acc-nut"
          aria-expanded={mo === 'vong'}
          onClick={() => toggle('vong')}
        >
          Bạn đứng ở đâu năm 2027
          <ChevronDown size={22} aria-hidden="true" className={mo === 'vong' ? 'acc-mo' : undefined} />
        </button>
        {mo === 'vong' ? (
          <div style={{ marginTop: 16 }}>
            <BanDungODau rigId={rigId} />
            <p className="muted" style={{ marginTop: 12 }}>
              {thaiTue.giaiThich}
            </p>
            <p className="disclaimer">{DISCLAIMER}</p>
            <Link className="link-cach-tinh" to={urlCachTinh('thai-tue', params.toString())}>
              <Calculator size={20} aria-hidden="true" />
              Cách tính
            </Link>
          </div>
        ) : null}
      </section>

      {/* Thẻ 2: Dải sao */}
      <section id="the-sao" className="card" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="acc-nut"
          aria-expanded={mo === 'sao'}
          onClick={() => toggle('sao')}
        >
          Sao của bạn các năm tới
          <ChevronDown size={22} aria-hidden="true" className={mo === 'sao' ? 'acc-mo' : undefined} />
        </button>
        {mo === 'sao' ? (
          <div style={{ marginTop: 16, display: 'grid', gap: 8 }}>
            <ChonGioi gioi={gioi} onChon={doiGioi} />
            {saoDai[0].dong.map((row, i) => (
              <div
                key={row.nam}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--cream)',
                  border: row.nam === 2027 ? '3px solid var(--navy)' : '2px solid var(--teal)',
                }}
              >
                <strong>{row.nam}</strong>
                {saoDai.map(({ g, dong }) => (
                  <div key={g} className="kq-dong">
                    <span>
                      {gioi ? null : `${TEN_GIOI[g]}: `}
                      {dong[i].sao.ten}
                    </span>
                    <MucDoBadge nhan={dong[i].sao.nhan} mucDo={dong[i].sao.mucDo} />
                  </div>
                ))}
              </div>
            ))}
            <p className="disclaimer">{DISCLAIMER}</p>
            <Link className="link-cach-tinh" to={urlCachTinh('sao', params.toString())}>
              <Calculator size={20} aria-hidden="true" />
              Cách tính
            </Link>
          </div>
        ) : null}
      </section>

      {/* Thẻ 3: Tam Tai */}
      <section id="the-tam" className="card" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="acc-nut"
          aria-expanded={mo === 'tam'}
          onClick={() => toggle('tam')}
        >
          Tam Tai
          <ChevronDown size={22} aria-hidden="true" className={mo === 'tam' ? 'acc-mo' : undefined} />
        </button>
        {mo === 'tam' ? (
          <div style={{ marginTop: 16 }}>
            <p>{tamTai.giaiThich}</p>
            <p className="disclaimer">{DISCLAIMER}</p>
            <Link className="link-cach-tinh" to={urlCachTinh('tam-tai', params.toString())}>
              <Calculator size={20} aria-hidden="true" />
              Cách tính
            </Link>
          </div>
        ) : null}
      </section>

      {/* Thẻ 4: Mệnh / ngũ hành */}
      <section id="the-menh" className="card" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="acc-nut"
          aria-expanded={mo === 'menh'}
          onClick={() => toggle('menh')}
        >
          Mệnh, ngũ hành và màu hợp
          <ChevronDown size={22} aria-hidden="true" className={mo === 'menh' ? 'acc-mo' : undefined} />
        </button>
        {mo === 'menh' ? (
          <div style={{ marginTop: 16 }}>
            <p>
              Con giáp tính theo năm sinh ({CON_GIAP_TEN[rigId]}), mệnh tính theo can chi năm sinh (
              {canChi} → {nap.ten}
              {nap.nghia ? `, ${nap.nghia.toLowerCase()}` : ''}). Hai người cùng tuổi{' '}
              {CON_GIAP_TEN[rigId]} có thể khác mệnh.
            </p>
            <VongNguHanh hanhBan={nap.hanh} hanhNam={NAM_2027_MENH.hanh} />
            <p className="nh-cau">
              <strong>{quanHe}</strong>
              {giaiThichQuanHe}
            </p>
            <MauHang tieuDe="Màu bản mệnh" mau={mau.banMenh} lyDo="Cùng hành với mệnh của bạn." />
            <MauHang
              tieuDe="Màu tương sinh"
              mau={mau.tuongSinh}
              lyDo="Hành sinh ra mệnh của bạn."
            />
            <MauHang
              tieuDe="Màu nên hạn chế"
              mau={mau.hanChe}
              lyDo="Hành khắc mệnh của bạn."
            />
            <p className="disclaimer" style={{ marginTop: 16 }}>{DISCLAIMER}</p>
            <Link className="link-cach-tinh" to={urlCachTinh('menh', params.toString())}>
              <Calculator size={20} aria-hidden="true" />
              Cách tính
            </Link>
          </div>
        ) : null}
      </section>

      <div style={{ marginTop: 8 }}>
        <DongNguonTongHop search={params.toString()} />
      </div>

      <HanhTrinh vua="xem-tuoi" />
    </main>
  )
}

function MauHang({
  tieuDe,
  mau,
  lyDo,
}: {
  tieuDe: string
  mau: string[]
  lyDo: string
}) {
  return (
    <div style={{ marginTop: 12 }}>
      <strong>{tieuDe}</strong>
      <p className="muted">{lyDo}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {mau.map((m) => (
          <MauSwatch key={m} ten={m} size={32} />
        ))}
      </div>
    </div>
  )
}
