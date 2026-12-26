import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { parseGiap, parseNamSinh, urlKetQuaAmLich, urlNamSinh, urlNamSinhThang } from '../lib/dieu-huong'
import { namTheoConGiap } from '../lib/nam-theo-con-giap'
import { CON_GIAP_TEN } from '../lib/rig'
import { duongDanTrongApp } from '../lib/duong-dan'

/** M1 — pattern: form wizard step (forms). Query ?nam= điền sẵn; ?giap= hiện các năm của con giáp.
 * Không hỏi giới tính ở đây: chọn Nam | Nữ ngay trên trang kết quả. */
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
  const [loi, setLoi] = useState('')

  useEffect(() => {
    const n = parseNamSinh(params.get('nam'))
    if (n != null) setNamSinh(String(n))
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
    setLoi('')
    return true
  }

  function onXemTuoi() {
    if (!validateNam()) return
    // Gắn năm lên URL M1 trước khi sang bước sau,
    // để nút Back của điện thoại quay về form còn nguyên dữ liệu.
    const m1 = urlNamSinh(nam, giap, tuChip)
    window.history.replaceState(window.history.state, '', duongDanTrongApp(m1))
    navigate(tuChip ? urlKetQuaAmLich(nam) : urlNamSinhThang(nam))
  }

  return (
    <main>
      <Link className="btn-secondary nut-lui" to="/">
        <ArrowLeft size={20} strokeWidth={2.4} aria-hidden="true" />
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
          aria-describedby={loi ? 'loi-nam' : 'goi-y-nam'}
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
        {loi ? null : (
          <p id="goi-y-nam" className="muted" style={{ margin: '8px 0 0' }}>
            {giap ? 'Hoặc gõ năm sinh trên giấy tờ.' : 'Ví dụ: 1987. Không cần ngày giờ sinh.'}
          </p>
        )}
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
