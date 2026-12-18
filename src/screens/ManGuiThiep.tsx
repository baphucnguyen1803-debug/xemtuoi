import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LIEN_KET } from '../config/lien-ket'
import { canvasToJpegBlob, canvasToJpegDataUrl, veThiep } from '../thiep/veThiep'
import { loadThiepDraft } from '../thiep/thiep-state'

function isInAppBrowser(): boolean {
  const ua = navigator.userAgent || ''
  return /FBAN|FBAV|Zalo|ZALO|Line\//i.test(ua)
}

function isAbortError(e: unknown): boolean {
  return (
    (e instanceof DOMException && e.name === 'AbortError') ||
    (typeof e === 'object' &&
      e !== null &&
      'name' in e &&
      (e as { name: string }).name === 'AbortError')
  )
}

/** Hình hướng dẫn: Bấm ⋯ góc trên phải → Mở bằng trình duyệt (không lẹm ở 360 px). */
function HuongDanMoTrinhDuyet() {
  return (
    <svg
      viewBox="0 0 340 200"
      width="100%"
      role="img"
      aria-label="Bấm ba chấm góc trên phải, rồi chọn Mở bằng trình duyệt"
      style={{ display: 'block', borderRadius: 12, background: 'var(--cream)', maxWidth: '100%' }}
    >
      <rect x="8" y="8" width="324" height="184" rx="12" fill="#FFF8EE" stroke="#1F3A68" strokeWidth="3" />
      {/* thanh app */}
      <rect x="24" y="24" width="292" height="40" rx="8" fill="#1F3A68" />
      <text x="40" y="50" fill="#FFF8EE" fontSize="16" fontFamily="system-ui,sans-serif" fontWeight="700">
        Zalo / Facebook
      </text>
      {/* nút ⋯ — chừa lề phải */}
      <circle cx="288" cy="44" r="14" fill="#F5A332" />
      <text x="288" y="50" textAnchor="middle" fill="#1F3A68" fontSize="18" fontWeight="700">
        ⋯
      </text>
      {/* nhãn căn giữa dưới nút, không sát mép */}
      <text
        x="170"
        y="88"
        textAnchor="middle"
        fill="#1F3A68"
        fontSize="16"
        fontFamily="system-ui,sans-serif"
        fontWeight="600"
      >
        Bấm ⋯ góc trên phải
      </text>
      {/* mũi tên */}
      <path d="M170 96 L158 118 L182 118 Z" fill="#2EC4B6" />
      {/* menu */}
      <rect x="50" y="128" width="240" height="44" rx="8" fill="#FFFFFF" stroke="#2EC4B6" strokeWidth="3" />
      <text
        x="170"
        y="156"
        textAnchor="middle"
        fill="#1F3A68"
        fontSize="16"
        fontFamily="system-ui,sans-serif"
        fontWeight="700"
      >
        Mở bằng trình duyệt
      </text>
    </svg>
  )
}

/** M5 — pattern: share / download result (page-patterns). */
export function ManGuiThiep() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [loi, setLoi] = useState('')
  const inApp = isInAppBrowser()
  const [draft] = useState(() => loadThiepDraft())

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !draft) return
    let cancelled = false
    ;(async () => {
      try {
        await veThiep(canvas, {
          mau: draft.mau,
          kho: draft.kho,
          rigId: draft.rigId,
          gui: draft.gui,
          tu: draft.tu,
          loiChuc: draft.loiChuc,
          ve1: draft.ve1,
          ve2: draft.ve2,
        })
        if (cancelled) return
        setPreviewUrl(canvasToJpegDataUrl(canvas, 0.9))
      } catch (e) {
        setLoi(e instanceof Error ? e.message : 'Không vẽ được thiệp.')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [draft])

  async function chiaSe() {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      const blob = await canvasToJpegBlob(canvas, 0.9)
      const file = new File([blob], 'thiep-tet-2027.jpg', { type: 'image/jpeg' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Thiệp Tết Đinh Mùi 2027',
          text: 'Thiệp từ Lều báo Happy',
        })
        return
      }
      await taiVe(blob)
    } catch (e) {
      if (isAbortError(e)) return
      await taiVe()
    }
  }

  async function taiVe(blob?: Blob) {
    const canvas = canvasRef.current
    const b = blob ?? (canvas ? await canvasToJpegBlob(canvas) : null)
    if (!b) return
    const url = URL.createObjectURL(b)
    const a = document.createElement('a')
    a.href = url
    a.download = 'thiep-tet-2027.jpg'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  if (!draft) {
    return (
      <main className="card">
        <p>Chưa có thiệp. Bạn làm thiệp trước nhé.</p>
        <Link className="btn-primary" to="/lam-thiep" style={{ textDecoration: 'none' }}>
          Làm thiệp Tết
        </Link>
      </main>
    )
  }

  return (
    <main>
      <Link className="btn-secondary" to="/lam-thiep">
        Quay lại
      </Link>
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Gửi thiệp</h1>
        {loi ? <p role="alert">{loi}</p> : null}
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Ảnh thiệp Tết xem trước"
            style={{ width: '100%', borderRadius: 12, display: 'block' }}
          />
        ) : (
          <p className="muted">Đang vẽ thiệp…</p>
        )}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>

      {inApp ? (
        <div className="card" style={{ marginTop: 12 }}>
          <p style={{ fontSize: 18, fontWeight: 700 }}>
            Nhấn giữ vào ảnh thiệp, rồi chọn &quot;Lưu ảnh&quot;.
          </p>
          <p className="muted">Hoặc mở trang này bằng trình duyệt để tải ảnh dễ hơn:</p>
          <HuongDanMoTrinhDuyet />
          <p className="muted" style={{ marginTop: 8 }}>
            Bấm ⋯ góc trên phải → Mở bằng trình duyệt
          </p>
        </div>
      ) : null}

      {!inApp ? (
        <button type="button" className="btn-primary" onClick={() => void chiaSe()}>
          Gửi thiệp
        </button>
      ) : null}
      <button
        type="button"
        className={inApp ? 'btn-primary' : 'btn-secondary'}
        style={{ width: '100%', marginTop: inApp ? 16 : 8, minHeight: 56 }}
        onClick={() => void taiVe()}
      >
        Tải ảnh về
      </button>

      <div className="card" style={{ marginTop: 16 }}>
        <p>Follow để xem tử vi tháng của tuổi bạn</p>
        <a className="btn-secondary" href={LIEN_KET.fanpage} style={{ width: '100%', minHeight: 48 }}>
          Follow fanpage Lều báo Happy
        </a>
        <Link
          className="btn-secondary"
          to="/lam-thiep"
          style={{ width: '100%', marginTop: 8, display: 'flex', minHeight: 48 }}
        >
          Làm thêm thiệp cho người khác
        </Link>
      </div>
    </main>
  )
}
