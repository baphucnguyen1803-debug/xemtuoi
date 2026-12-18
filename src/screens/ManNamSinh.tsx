import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mars, Venus } from 'lucide-react'
import { tetSolarDate } from '../lib/amlich'
import type { GioiTinh } from '../lib/sao-chieu-menh'

/** M1 / M1b — pattern: form wizard step (forms). */
export function ManNamSinh() {
  const navigate = useNavigate()
  const [namSinh, setNamSinh] = useState('')
  const [gioiTinh, setGioiTinh] = useState<GioiTinh | null>(null)
  const [loi, setLoi] = useState('')
  const [buocTet, setBuocTet] = useState(false)

  const nam = Number(namSinh)
  const tet = useMemo(() => {
    if (!Number.isInteger(nam) || nam < 1930 || nam > 2026) return null
    try {
      return tetSolarDate(nam)
    } catch {
      return null
    }
  }, [nam])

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
    if (!validateNam()) return
    setBuocTet(true)
  }

  function goKetQua(opts: {
    beforeTet?: boolean
    /** Sinh từ tháng 3 → lấy theo năm dương */
    thang3TroDi?: boolean
    khongNho?: boolean
  }) {
    if (!gioiTinh) return
    const params = new URLSearchParams({
      nam: String(nam),
      gioi: gioiTinh,
    })
    if (opts.thang3TroDi) {
      params.set('thang3', '1')
    } else if (opts.khongNho) {
      params.set('khongNho', '1')
    } else if (opts.beforeTet != null) {
      params.set('truocTet', opts.beforeTet ? '1' : '0')
    }
    navigate(`/ket-qua?${params.toString()}`)
  }

  if (buocTet && tet) {
    return (
      <main>
        <Link
          className="btn-secondary"
          to="/nam-sinh"
          onClick={(e) => {
            e.preventDefault()
            setBuocTet(false)
          }}
        >
          Quay lại
        </Link>
        <div className="card" style={{ marginTop: 16 }}>
          <h1>Bạn sinh tháng nào năm {nam}?</h1>
          <p className="muted">
            Chỉ người sinh tháng 1–2 cần chọn trước hay sau Tết ({tet.day}/{tet.month}/{tet.year}).
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => goKetQua({ thang3TroDi: true })}
          >
            Tôi sinh từ tháng 3 trở đi
          </button>
        </div>

        <div className="card" style={{ marginTop: 12 }}>
          <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>Sinh tháng 1 hoặc tháng 2</h2>
          <p className="muted">
            Mùng 1 Tết năm {nam} là {tet.day}/{tet.month}/{tet.year}. Sinh trước ngày này vẫn thuộc
            con giáp năm trước.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => goKetQua({ beforeTet: true })}
          >
            Sinh trước Tết
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ background: 'var(--teal)', color: 'var(--navy)' }}
            onClick={() => goKetQua({ beforeTet: false })}
          >
            Sinh từ mùng 1 Tết trở đi
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', marginTop: 12 }}
            onClick={() => goKetQua({ khongNho: true })}
          >
            Tôi không nhớ
          </button>
        </div>
      </main>
    )
  }

  return (
    <main>
      <Link className="btn-secondary" to="/">
        Quay lại
      </Link>
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Năm sinh của bạn</h1>
        <label htmlFor="nam-sinh" style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
          Năm sinh
        </label>
        <input
          id="nam-sinh"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          value={namSinh}
          onChange={(e) => setNamSinh(e.target.value.replace(/\D/g, '').slice(0, 4))}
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
        Xem tuổi của tôi
      </button>
    </main>
  )
}
