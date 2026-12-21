import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Calculator, ChevronDown } from 'lucide-react'
import { canChiNam, lunarYearFromBirth, rigIdFromLunarYear } from '../lib/amlich'
import { daiSao, type GioiTinh } from '../lib/sao-chieu-menh'
import {
  mauHopTheoNamAm,
  napAmTuNamAm,
  NAM_2027_MENH,
  NGU_HANH_TEN,
  cauQuanHeNamThuong,
} from '../lib/menh-mau'
import { danhGiaThaiTue2027 } from '../lib/thai-tue'
import { danhGiaTamTai } from '../lib/tam-tai'
import { CON_GIAP_TEN } from '../lib/rig'
import { MucDoBadge } from '../components/MucDoBadge'
import { BanDungODau } from '../components/BanDungODau'
import { LinkKetQuaSai } from '../components/LinkKetQuaSai'
import { VongNguHanh } from '../components/VongNguHanh'
import { MauSwatch } from '../components/MauSwatch'
import { DongNguonTongHop } from '../components/DongNguonTongHop'
import { urlCachTinh } from '../lib/dieu-huong'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

function parseGioi(raw: string | null): GioiTinh | null {
  if (raw === 'nam' || raw === 'nu') return raw
  return null
}

/** M3 lớp 2 — pattern: accordion detail cards (surfaces/page-patterns). */
export function ManXemThem() {
  const [params] = useSearchParams()
  const nam = Number(params.get('nam'))
  const gioi = parseGioi(params.get('gioi'))
  const truocTet = params.get('truocTet')
  const thang3 = params.get('thang3') === '1'
  const khongNho = params.get('khongNho') === '1'
  const [mo, setMo] = useState<'vong' | 'sao' | 'tam' | 'menh' | null>('vong')

  const lunarYear = useMemo(() => {
    if (!Number.isInteger(nam)) return null
    return lunarYearFromBirth({
      solarYear: nam,
      beforeTet: thang3 || khongNho ? false : truocTet === '1',
    })
  }, [nam, truocTet, thang3, khongNho])

  if (!gioi || lunarYear == null || !Number.isInteger(nam) || nam < 1930 || nam > 2026) {
    return <LinkKetQuaSai />
  }

  const rigId = rigIdFromLunarYear(lunarYear)
  const { canChi } = canChiNam(lunarYear)
  const saoDai = daiSao(lunarYear, gioi, 2027, 2034)
  const nap = napAmTuNamAm(lunarYear)
  const mau = mauHopTheoNamAm(lunarYear)
  const thaiTue = danhGiaThaiTue2027(rigId)
  const tamTai = danhGiaTamTai(rigId, 2027)

  function toggle(id: 'vong' | 'sao' | 'tam' | 'menh') {
    setMo((cur) => (cur === id ? null : id))
    // cuộn tới thẻ
    requestAnimationFrame(() => {
      document.getElementById(`the-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <main>
      <Link className="btn-secondary" to={`/ket-qua?${params.toString()}`}>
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
            {saoDai.map((row) => (
              <div
                key={row.nam}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--cream)',
                  border: row.nam === 2027 ? '3px solid var(--navy)' : '2px solid var(--teal)',
                }}
              >
                <div>
                  <strong>{row.nam}</strong>
                  <div className="muted">{row.sao.ten}</div>
                </div>
                <MucDoBadge nhan={row.sao.nhan} mucDo={row.sao.mucDo} />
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
            <p className="muted" style={{ marginTop: 8 }}>
              Cam = mệnh của bạn ({NGU_HANH_TEN[nap.hanh]}). Xanh dương = năm 2027 (
              {NAM_2027_MENH.ten}).
            </p>
            <div style={{ margin: '12px 0' }}>
              <VongNguHanh hanhBan={nap.hanh} hanhNam={NAM_2027_MENH.hanh} />
            </div>
            <p style={{ fontSize: 18 }}>
              {cauQuanHeNamThuong(nap.hanh)}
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
            <p className="disclaimer">{DISCLAIMER}</p>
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

      <Link
        className="btn-primary"
        to="/lam-thiep"
        style={{ textDecoration: 'none', marginTop: 16 }}
      >
        Làm thiệp Tết
      </Link>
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
