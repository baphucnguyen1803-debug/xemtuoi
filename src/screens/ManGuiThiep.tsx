import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { isRigId, type RigId } from '../lib/rig'
import { LIEN_KET } from '../config/lien-ket'
import { canvasToJpegBlob, veThiep } from '../thiep/veThiep'
import type { MauThiepId } from '../thiep/types'

function isInAppBrowser(): boolean {
  const ua = navigator.userAgent || ''
  return /FBAN|FBAV|Zalo|ZALO|Line\//i.test(ua)
}

/** M5 — pattern: share / download result (page-patterns). */
export function ManGuiThiep() {
  const [params] = useSearchParams()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [loi, setLoi] = useState('')
  const inApp = isInAppBrowser()

  const mau = (params.get('mau') || 'troi-xanh-mai-vang') as MauThiepId
  const rig = params.get('rig') || 'mui'
  const gui = params.get('gui') || ''
  const tu = params.get('tu') || ''
  const loiChuc = params.get('loi') || ''
  const ve1 = params.get('ve1') || undefined
  const ve2 = params.get('ve2') || undefined

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !isRigId(rig)) return
    let cancelled = false
    ;(async () => {
      try {
        await veThiep(canvas, {
          mau,
          kho: 'story',
          rigId: rig as RigId,
          gui,
          tu,
          loiChuc,
          ve1,
          ve2,
        })
        if (cancelled) return
        const blob = await canvasToJpegBlob(canvas, 0.9)
        const url = URL.createObjectURL(blob)
        setPreviewUrl((old) => {
          if (old) URL.revokeObjectURL(old)
          return url
        })
      } catch (e) {
        setLoi(e instanceof Error ? e.message : 'Không vẽ được thiệp.')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [mau, rig, gui, tu, loiChuc, ve1, ve2])

  async function chiaSe() {
    const canvas = canvasRef.current
    if (!canvas) return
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
    taiVe(blob)
  }

  function taiVe(blob?: Blob) {
    const run = async () => {
      const b = blob ?? (canvasRef.current ? await canvasToJpegBlob(canvasRef.current) : null)
      if (!b) return
      const url = URL.createObjectURL(b)
      const a = document.createElement('a')
      a.href = url
      a.download = 'thiep-tet-2027.jpg'
      a.click()
      URL.revokeObjectURL(url)
    }
    void run()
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
          <p>
            Nhấn giữ vào ảnh thiệp, rồi chọn &quot;Lưu ảnh&quot;.
          </p>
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
        onClick={() => taiVe()}
      >
        Tải ảnh về
      </button>

      <div className="card" style={{ marginTop: 16 }}>
        <p>Follow để xem tử vi tháng của tuổi bạn</p>
        <a
          className="btn-secondary"
          href={LIEN_KET.fanpage}
          style={{ width: '100%' }}
        >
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
