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
        // data URL để nhấn giữ lưu trong Zalo/FB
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
          <p>Nhấn giữ vào ảnh thiệp, rồi chọn &quot;Lưu ảnh&quot;.</p>
          <a className="btn-secondary" href={window.location.href} target="_blank" rel="noreferrer">
            Mở bằng trình duyệt
          </a>
        </div>
      ) : null}

      <button type="button" className="btn-primary" onClick={() => void chiaSe()}>
        Gửi thiệp
      </button>
      <button
        type="button"
        className="btn-secondary"
        style={{ width: '100%', marginTop: 8 }}
        onClick={() => void taiVe()}
      >
        Tải ảnh về
      </button>

      <div className="card" style={{ marginTop: 16 }}>
        <p>Follow để xem tử vi tháng của tuổi bạn</p>
        <a className="btn-secondary" href={LIEN_KET.fanpage} style={{ width: '100%' }}>
          Follow fanpage Lều báo Happy
        </a>
        <Link
          className="btn-secondary"
          to="/lam-thiep"
          style={{ width: '100%', marginTop: 8, display: 'flex' }}
        >
          Làm thêm thiệp cho người khác
        </Link>
      </div>
    </main>
  )
}
