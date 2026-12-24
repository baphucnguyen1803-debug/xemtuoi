import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Mars, Venus } from 'lucide-react'
import { parseGiap, parseGioi, parseNamSinh, urlKetQuaAmLich, urlNamSinh, urlNamSinhThang } from '../lib/dieu-huong'
import { namTheoConGiap } from '../lib/nam-theo-con-giap'
import { CON_GIAP_TEN } from '../lib/rig'
import { duongDanTrongApp } from '../lib/duong-dan'
import type { GioiTinh } from '../lib/sao-chieu-menh'

/** M1 — pattern: form wizard step (forms). Query ?nam=&gioi= điền sẵn; ?giap= hiện các năm của con giáp. */
export function ManNamSinh() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const giap = parseGiap(params.get('giap'))
  const [namSinh, setNamSinh] = useState(() => {
    const n = parseNamSinh(params.get('nam'))
    return n != null ? String(n) : (params.get('nam') ?? '')
  })
  /** Năm trong ô lấy từ chip (năm âm lịch). Gõ tay thì là năm dương, vẫn hỏi tháng. */
  const [tuChip, setTuChip] = useState(() => {
    const n = parseNamSinh(params.get('nam'))
    return params.get('amLich') === '1' && giap != null && n != null && namTheoConGiap(giap).includes(n)
  })
  const [gioiTinh, setGioiTinh] = useState<GioiTinh | null>(() => parseGioi(params.get('gioi')))
  const [loi, setLoi] = useState('')

  useEffect(() => {
    const n = parseNamSinh(params.get('nam'))
    const g = parseGioi(params.get('gioi'))
    if (n != null) setNamSinh(String(n))
    if (g) setGioiTinh(g)
  }, [params])

  const nam = Number(namSinh)

  function validateNam(): boolean {
    if (!/^\d{4}$/.test(namSinh)) {
      setLoi('Bạn nhập năm sinh 4 chữ số, ví dụ 1990.')
      return false
    }
    if (nam < 1930 || nam > 2026) {
      setLoi('Web đang hỗ trợ năm sinh từ 1930 đến 2026.')
      return false
    }
    if (!gioiTinh) {
      setLoi('Bạn chọn Nam hoặc Nữ để xem sao chiếu mệnh.')
      return false
    }
    setLoi('')
    return true
  }

  function onXemTuoi() {
    if (!validateNam() || !gioiTinh) return
    // Gắn năm + giới tính lên URL M1 trước khi sang bước sau,
    // để nút Back của điện thoại quay về form còn nguyên dữ liệu.
    const m1 = urlNamSinh(nam, gioiTinh, giap, tuChip)
    window.history.replaceState(window.history.state, '', duongDanTrongApp(m1))
    navigate(tuChip ? urlKetQuaAmLich(nam, gioiTinh) : urlNamSinhThang(nam, gioiTinh))
  }

  return (
    <main>
      <Link className="btn-secondary" to="/">
        Quay lại
      </Link>
      <div className="card" style={{ marginTop: 16 }}>
        <h1>{giap ? `Tuổi ${CON_GIAP_TEN[giap]} sinh năm nào?` : 'Nhập năm sinh'}</h1>
        {giap ? (
          <>
            <div className="ns-chip-nam" role="group" aria-label={`Các năm sinh tuổi ${CON_GIAP_TEN[giap]}`}>
              {namTheoConGiap(giap).map((n) => (
                <button
                  key={n}
                  type="button"
                  className="lt-loc-nut"
                  aria-pressed={tuChip && namSinh === String(n)}
                  onClick={() => {
                    setNamSinh(String(n))
                    setTuChip(true)
                    setLoi('')
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <p className="muted">Năm tính theo âm lịch.</p>
          </>
        ) : null}
        <label htmlFor="nam-sinh" style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
          Năm sinh
        </label>
        <input
          id="nam-sinh"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          value={namSinh}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setNamSinh(e.target.value.replace(/\D/g, '').slice(0, 4))
            setTuChip(false)
          }}
          aria-describedby={loi ? 'loi-nam' : undefined}
          style={{
            width: '100%',
            minHeight: 56,
            fontSize: 24,
            padding: '8px 12px',
            borderRadius: 12,
            border: '2px solid var(--teal)',
            color: 'var(--navy)',
          }}
        />
        <p className="muted" style={{ marginTop: 12 }}>
          Cần giới tính vì sao chiếu mệnh tính khác nhau cho nam và nữ.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            className="btn-secondary"
            aria-pressed={gioiTinh === 'nam'}
            style={{
              minHeight: 56,
              fontSize: 18,
              gap: 8,
              background: gioiTinh === 'nam' ? 'var(--cream)' : 'var(--white)',
              borderColor: gioiTinh === 'nam' ? 'var(--navy)' : 'var(--teal)',
            }}
            onClick={() => setGioiTinh('nam')}
          >
            <Mars size={24} strokeWidth={2.4} aria-hidden="true" />
            Nam
          </button>
          <button
            type="button"
            className="btn-secondary"
            aria-pressed={gioiTinh === 'nu'}
            style={{
              minHeight: 56,
              fontSize: 18,
              gap: 8,
              background: gioiTinh === 'nu' ? 'var(--cream)' : 'var(--white)',
              borderColor: gioiTinh === 'nu' ? 'var(--navy)' : 'var(--teal)',
            }}
            onClick={() => setGioiTinh('nu')}
          >
            <Venus size={24} strokeWidth={2.4} aria-hidden="true" />
            Nữ
          </button>
        </div>
        {loi ? (
          <p id="loi-nam" role="alert" style={{ color: 'var(--navy)', marginTop: 12 }}>
            {loi}
          </p>
        ) : null}
      </div>
      <button type="button" className="btn-primary" onClick={onXemTuoi}>
        Xem tuổi
      </button>
    </main>
  )
}
