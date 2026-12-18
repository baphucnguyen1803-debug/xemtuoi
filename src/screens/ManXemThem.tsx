import { useMemo, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { canChiNam, lunarYearFromBirth, rigIdFromLunarYear } from '../lib/amlich'
import { daiSao, type GioiTinh } from '../lib/sao-chieu-menh'
import {
  mauHopTheoNamAm,
  napAmTuNamAm,
  NAM_2027_MENH,
  NGU_HANH_TEN,
  quanHeVoiNam2027,
  nhanQuanHeNam,
  type NguHanh,
} from '../lib/menh-mau'
import { danhGiaThaiTue2027 } from '../lib/thai-tue'
import { CON_GIAP_TEN, RIG_IDS } from '../lib/rig'
import {
  gocTrenVong,
  nhanQuanHe,
  giaiThichQuanHe,
  NHI_HOP_MUI,
  TAM_HOP_MUI,
  XUNG_MUI,
} from '../lib/quan-he-mui'
import { MucDoBadge } from '../components/MucDoBadge'
import { ConGiapView } from '../components/ConGiapView'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

const HANH_NHAN: Record<NguHanh, string> = {
  kim: 'Đồng xu',
  moc: 'Cây',
  thuy: 'Nước',
  hoa: 'Lửa',
  tho: 'Đất',
}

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
  const [mo, setMo] = useState<'vong' | 'sao' | 'menh' | null>('vong')
  const [giaiThich, setGiaiThich] = useState('')

  const lunarYear = useMemo(() => {
    if (!Number.isInteger(nam)) return null
    return lunarYearFromBirth({
      solarYear: nam,
      beforeTet: thang3 || khongNho ? false : truocTet === '1',
    })
  }, [nam, truocTet, thang3, khongNho])

  if (!gioi) {
    return <Navigate to="/nam-sinh" replace />
  }

  if (lunarYear == null || !Number.isInteger(nam)) {
    return (
      <main className="card">
        <p>Thiếu năm sinh hợp lệ.</p>
        <Link className="btn-primary" to="/nam-sinh" style={{ textDecoration: 'none' }}>
          Nhập lại năm sinh
        </Link>
      </main>
    )
  }

  const rigId = rigIdFromLunarYear(lunarYear)
  const { canChi } = canChiNam(lunarYear)
  const saoDai = daiSao(lunarYear, gioi, 2027, 2034)
  const nap = napAmTuNamAm(lunarYear)
  const mau = mauHopTheoNamAm(lunarYear)
  const qhNam = quanHeVoiNam2027(nap.hanh)
  const thaiTue = danhGiaThaiTue2027(rigId)
  const q = 140
  const cx = q
  const cy = q

  function toggle(id: 'vong' | 'sao' | 'menh') {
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
          className="btn-secondary"
          style={{ width: '100%', justifyContent: 'space-between' }}
          aria-expanded={mo === 'vong'}
          onClick={() => toggle('vong')}
        >
          Bạn đứng ở đâu năm 2027
          <span aria-hidden="true">{mo === 'vong' ? '−' : '+'}</span>
        </button>
        {mo === 'vong' ? (
          <div style={{ marginTop: 16 }}>
            <svg viewBox={`0 0 ${q * 2} ${q * 2}`} width="100%" role="img" aria-label="Vòng 12 con giáp">
              <circle cx={cx} cy={cy} r={q - 28} fill="none" stroke="#2EC4B6" strokeWidth="2" />
              {/* tam hợp */}
              <polygon
                points={TAM_HOP_MUI.map((id) => {
                  const a = gocTrenVong(id)
                  return `${cx + Math.cos(a) * (q - 28)},${cy + Math.sin(a) * (q - 28)}`
                }).join(' ')}
                fill="rgba(46,158,91,0.12)"
                stroke="#2E9E5B"
                strokeWidth="2"
              />
              {/* nhị hợp */}
              {NHI_HOP_MUI.map((id) => {
                const a0 = gocTrenVong('mui')
                const a1 = gocTrenVong(id)
                return (
                  <line
                    key={id}
                    x1={cx + Math.cos(a0) * (q - 28)}
                    y1={cy + Math.sin(a0) * (q - 28)}
                    x2={cx + Math.cos(a1) * (q - 28)}
                    y2={cy + Math.sin(a1) * (q - 28)}
                    stroke="#2F6FD6"
                    strokeWidth="3"
                  />
                )
              })}
              {/* xung */}
              {XUNG_MUI.map((id) => {
                const a0 = gocTrenVong('mui')
                const a1 = gocTrenVong(id)
                return (
                  <line
                    key={id}
                    x1={cx + Math.cos(a0) * (q - 28)}
                    y1={cy + Math.sin(a0) * (q - 28)}
                    x2={cx + Math.cos(a1) * (q - 28)}
                    y2={cy + Math.sin(a1) * (q - 28)}
                    stroke="#E5483B"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                )
              })}
              {RIG_IDS.map((id) => {
                const a = gocTrenVong(id)
                const x = cx + Math.cos(a) * (q - 28)
                const y = cy + Math.sin(a) * (q - 28)
                const active = id === rigId
                const pham = danhGiaThaiTue2027(id).phamTheoVtc
                return (
                  <g key={id} style={{ cursor: 'pointer' }} onClick={() => setGiaiThich(giaiThichQuanHe(id))}>
                    <circle
                      cx={x}
                      cy={y}
                      r={active ? 18 : 14}
                      fill={active ? '#F5A332' : '#FFF8EE'}
                      stroke={pham ? '#E5483B' : '#1F3A68'}
                      strokeWidth={pham ? 3 : 2}
                      strokeDasharray={pham ? '4 3' : undefined}
                    />
                    <text
                      x={x}
                      y={y + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#1F3A68"
                    >
                      {CON_GIAP_TEN[id]}
                    </text>
                  </g>
                )
              })}
            </svg>
            <p className="muted" style={{ marginTop: 8 }}>
              Năm Mùi ở đỉnh. Chạm vào tuổi trên vòng để xem giải thích. Viền nét đứt đỏ: tuổi có nguồn ghi
              phạm Thái Tuế.
            </p>
            {giaiThich ? <p className="card" style={{ marginTop: 8 }}>{giaiThich}</p> : null}
            <p className="muted">
              Quan hệ của bạn: <strong>{nhanQuanHe(rigId)}</strong> — {giaiThichQuanHe(rigId)}
            </p>
            <p className="muted">{thaiTue.giaiThich}</p>
            <p className="disclaimer">{DISCLAIMER}</p>
            <Link className="btn-secondary" to="/cach-tinh">
              Cách tính
            </Link>
          </div>
        ) : null}
      </section>

      {/* Thẻ 2: Dải sao */}
      <section id="the-sao" className="card" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="btn-secondary"
          style={{ width: '100%', justifyContent: 'space-between' }}
          aria-expanded={mo === 'sao'}
          onClick={() => toggle('sao')}
        >
          Sao của bạn các năm tới
          <span aria-hidden="true">{mo === 'sao' ? '−' : '+'}</span>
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
            <Link className="btn-secondary" to="/cach-tinh">
              Cách tính
            </Link>
          </div>
        ) : null}
      </section>

      {/* Thẻ 3: Mệnh / ngũ hành */}
      <section id="the-menh" className="card" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="btn-secondary"
          style={{ width: '100%', justifyContent: 'space-between' }}
          aria-expanded={mo === 'menh'}
          onClick={() => toggle('menh')}
        >
          Mệnh, ngũ hành và màu hợp
          <span aria-hidden="true">{mo === 'menh' ? '−' : '+'}</span>
        </button>
        {mo === 'menh' ? (
          <div style={{ marginTop: 16 }}>
            <p>
              Con giáp tính theo năm sinh ({CON_GIAP_TEN[rigId]}), mệnh tính theo can chi năm sinh (
              {canChi} → {nap.ten}). Hai người cùng tuổi {CON_GIAP_TEN[rigId]} có thể khác mệnh.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '12px 0' }}>
              {(['kim', 'moc', 'thuy', 'hoa', 'tho'] as NguHanh[]).map((h) => (
                <div
                  key={h}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 12,
                    background: h === nap.hanh || h === NAM_2027_MENH.hanh ? 'var(--cream)' : 'var(--white)',
                    border:
                      h === nap.hanh
                        ? '3px solid var(--orange)'
                        : h === NAM_2027_MENH.hanh
                          ? '3px solid var(--blue)'
                          : '2px solid var(--teal)',
                    minWidth: 72,
                    textAlign: 'center',
                  }}
                >
                  <div className="muted" aria-hidden="true">
                    {HANH_NHAN[h]}
                  </div>
                  <strong>{NGU_HANH_TEN[h]}</strong>
                  {h === nap.hanh ? <div className="muted">Bạn</div> : null}
                  {h === NAM_2027_MENH.hanh ? <div className="muted">2027</div> : null}
                </div>
              ))}
            </div>
            <p className="muted">
              Mệnh của bạn ({NGU_HANH_TEN[nap.hanh]}) và năm 2027 ({NAM_2027_MENH.ten}): quan hệ{' '}
              <strong>{nhanQuanHeNam(qhNam)}</strong> (theo vòng ngũ hành dân gian).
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
            <div style={{ marginTop: 12 }}>
              <ConGiapView id={rigId} size={180} />
            </div>
            <p className="disclaimer">{DISCLAIMER}</p>
            <Link className="btn-secondary" to="/cach-tinh">
              Cách tính
            </Link>
          </div>
        ) : null}
      </section>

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
          <span
            key={m}
            style={{
              padding: '8px 12px',
              borderRadius: 12,
              background: 'var(--white)',
              border: '2px solid var(--teal)',
              color: 'var(--navy)',
            }}
          >
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}
