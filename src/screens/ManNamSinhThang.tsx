import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { tetSolarDate } from '../lib/amlich'
import { parseNamSinh, urlNamSinh } from '../lib/dieu-huong'
import { LinkKetQuaSai } from '../components/LinkKetQuaSai'

/** M1b — hỏi tháng / trước sau Tết. Route riêng để Back về M1 còn năm. */
export function ManNamSinhThang() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const nam = parseNamSinh(params.get('nam'))

  if (nam == null) {
    return <LinkKetQuaSai />
  }

  let tet: { day: number; month: number; year: number }
  try {
    tet = tetSolarDate(nam)
  } catch {
    return <LinkKetQuaSai />
  }

  function goKetQua(opts: {
    beforeTet?: boolean
    thang3TroDi?: boolean
    khongNho?: boolean
  }) {
    const q = new URLSearchParams({ nam: String(nam) })
    if (opts.thang3TroDi) q.set('thang3', '1')
    else if (opts.khongNho) q.set('khongNho', '1')
    else if (opts.beforeTet != null) q.set('truocTet', opts.beforeTet ? '1' : '0')
    navigate(`/ket-qua?${q.toString()}`)
  }

  const nutVien = { width: '100%', minHeight: 56, fontSize: 18, fontFamily: 'inherit', marginTop: 8 } as const

  return (
    <main>
      <Link className="btn-secondary nut-lui" to={urlNamSinh(nam)}>
        <ArrowLeft size={20} strokeWidth={2.4} aria-hidden="true" />
        Quay lại
      </Link>
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Bạn sinh tháng nào năm {nam}?</h1>
        <p className="muted">
          Chỉ người sinh tháng 1–2 cần chọn trước hay sau Tết ({tet.day}/{tet.month}/{tet.year}).
        </p>
        <button
          type="button"
          className="btn-secondary"
          style={{ ...nutVien, marginTop: 0 }}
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
          className="btn-secondary"
          style={{ ...nutVien, marginTop: 0 }}
          onClick={() => goKetQua({ beforeTet: true })}
        >
          Sinh trước Tết
        </button>
        <button
          type="button"
          className="btn-secondary"
          style={nutVien}
          onClick={() => goKetQua({ beforeTet: false })}
        >
          Sinh từ mùng 1 Tết trở đi
        </button>
      </div>

      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <button
          type="button"
          className="link-nho"
          style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit', fontWeight: 700 }}
          onClick={() => goKetQua({ khongNho: true })}
        >
          Tôi không nhớ
        </button>
      </div>
    </main>
  )
}
