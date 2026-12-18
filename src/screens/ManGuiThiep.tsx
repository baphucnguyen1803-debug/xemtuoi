import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LIEN_KET } from '../config/lien-ket'
import {
  isAbortError,
  isInAppBrowser,
  isIosSafari,
  shareThiepFile,
  textChiaSeThiep,
} from '../lib/chia-se'
import { canvasToJpegBlob, canvasToJpegDataUrl, veThiep } from '../thiep/veThiep'
import { loadThiepDraft } from '../thiep/thiep-state'

/** Hình hướng dẫn: Bấm ⋯ góc trên phải → Mở bằng trình duyệt. */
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
      <rect x="24" y="24" width="292" height="40" rx="8" fill="#1F3A68" />
      <text x="40" y="50" fill="#FFF8EE" fontSize="16" fontFamily="system-ui,sans-serif" fontWeight="700">
        Zalo / Facebook
      </text>
      <circle cx="288" cy="44" r="14" fill="#F5A332" />
      <text x="288" y="50" textAnchor="middle" fill="#1F3A68" fontSize="18" fontWeight="700">
        ⋯
      </text>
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
      <path d="M170 96 L158 118 L182 118 Z" fill="#2EC4B6" />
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

/** Hình hướng dẫn: Chọn Lưu hình ảnh trong sheet chia sẻ iPhone. */
function HuongDanLuuHinhAnh() {
  return (
    <svg
      viewBox="0 0 340 120"
      width="100%"
      role="img"
      aria-label="Chọn Lưu hình ảnh để lưu vào album Ảnh"
      style={{ display: 'block', borderRadius: 12, background: 'var(--cream)', maxWidth: '100%' }}
    >
      <rect x="8" y="8" width="324" height="104" rx="12" fill="#FFF8EE" stroke="#1F3A68" strokeWidth="3" />
      <rect x="28" y="28" width="284" height="56" rx="12" fill="#FFFFFF" stroke="#2EC4B6" strokeWidth="3" />
      <circle cx="64" cy="56" r="16" fill="#2EC4B6" />
      <path
        d="M64 48 v16 M56 56 h16"
        stroke="#1F3A68"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text
        x="92"
        y="52"
        fill="#1F3A68"
        fontSize="16"
        fontFamily="system-ui,sans-serif"
        fontWeight="700"
      >
        Lưu hình ảnh
      </text>
      <text x="92" y="72" fill="#1F3A68" fontSize="14" fontFamily="system-ui,sans-serif">
        vào album Ảnh
      </text>
    </svg>
  )
}

/** M5 — pattern: share / download result (page-patterns). */
export function ManGuiThiep() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewIsBlob, setPreviewIsBlob] = useState(false)
  const [loi, setLoi] = useState('')
  const inApp = isInAppBrowser()
  const iosSafari = isIosSafari()
  const [draft] = useState(() => loadThiepDraft())

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !draft) return
    let cancelled = false
    let objectUrl: string | null = null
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
        try {
          const blob = await canvasToJpegBlob(canvas, 0.9)
          objectUrl = URL.createObjectURL(blob)
          setPreviewUrl(objectUrl)
          setPreviewIsBlob(true)
        } catch {
          setPreviewUrl(canvasToJpegDataUrl(canvas, 0.9))
          setPreviewIsBlob(false)
        }
      } catch (e) {
        setLoi(e instanceof Error ? e.message : 'Không vẽ được thiệp.')
      }
    })()
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [draft])

  async function chiaSe() {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      const blob = await canvasToJpegBlob(canvas, 0.9)
      const file = new File([blob], 'thiep-tet-2027.jpg', { type: 'image/jpeg' })
      const ket = await shareThiepFile(file)
      if (ket === 'shared') return
      await taiVeFile(blob)
    } catch (e) {
      if (isAbortError(e)) return
      await taiVeFile()
    }
  }

  /** Tải ảnh: trên iPhone ưu tiên share → Lưu hình ảnh; không hỗ trợ thì tải file. */
  async function taiAnhVe() {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      const blob = await canvasToJpegBlob(canvas, 0.9)
      const file = new File([blob], 'thiep-tet-2027.jpg', { type: 'image/jpeg' })
      if (iosSafari || navigator.canShare?.({ files: [file] })) {
        try {
          const ket = await shareThiepFile(file)
          if (ket === 'shared') return
        } catch (e) {
          if (isAbortError(e)) return
        }
      }
      await taiVeFile(blob)
    } catch (e) {
      if (isAbortError(e)) return
      setLoi(e instanceof Error ? e.message : 'Không tải được ảnh.')
    }
  }

  async function taiVeFile(blob?: Blob) {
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

        {inApp ? (
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, fontWeight: 700, margin: '0 0 8px' }}>
              Nhấn giữ ảnh → Lưu ảnh
            </p>
            <p className="muted" style={{ margin: '0 0 8px' }}>
              ⋯ → Mở bằng trình duyệt
            </p>
            <HuongDanMoTrinhDuyet />
          </div>
        ) : null}

        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Ảnh thiệp Tết xem trước"
            style={{ width: '100%', borderRadius: 12, display: 'block' }}
          />
        ) : (
          <p className="muted">Đang vẽ thiệp…</p>
        )}
        <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden={!previewIsBlob} />
      </div>

      {!inApp ? (
        <>
          <button type="button" className="btn-primary" onClick={() => void chiaSe()}>
            Gửi thiệp
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', marginTop: 8, minHeight: 56 }}
            onClick={() => void taiAnhVe()}
          >
            Tải ảnh về
          </button>
          {iosSafari ? (
            <div className="card" style={{ marginTop: 12 }}>
              <p style={{ fontSize: 16, fontWeight: 600, marginTop: 0 }}>
                Chọn &quot;Lưu hình ảnh&quot; để lưu vào album Ảnh
              </p>
              <HuongDanLuuHinhAnh />
            </div>
          ) : null}
          <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>
            {textChiaSeThiep()}
          </p>
        </>
      ) : null}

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
