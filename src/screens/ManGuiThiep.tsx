import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LIEN_KET, laUrlHttps } from '../config/lien-ket'
import { cauChucData } from '../lib/cau-chuc'
import {
  isAbortError,
  isInAppBrowser,
  isIosSafari,
  isNotAllowedError,
  textChiaSeHienThi,
  textChiaSeThiep,
  urlChiaSeThiep,
} from '../lib/chia-se'
import { canvasToJpegBlob, canvasToJpegDataUrl, veThiep } from '../thiep/veThiep'
import { guiTrenThiep, loadThiepDraft, saveThiepDraft } from '../thiep/thiep-state'
import type { KhoThiep } from '../thiep/types'
import { MoThiep } from '../components/MoThiep'
import { NhuAnh } from '../components/NhuAnh'
import { ghiNhoDaMo, nenMoThiep } from '../thiep/mo-thiep'

const TEN_FILE = 'thiep-tet-2027.jpg'
const KEY_LAM_THEM = 'xemtuoi-lam-them'

function loiTuViet(loi: string): boolean {
  if (!loi) return false
  const trongKho = cauChucData.cau_chuc.some((c) => c.noi_dung === loi)
  const theoGiap = cauChucData.theo_con_giap.some((c) => c.noi_dung === loi)
  return !trongKho && !theoGiap
}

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

/** M5 — pattern: share / download result (page-patterns). */
export function ManGuiThiep() {
  const navigate = useNavigate()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileRef = useRef<File | null>(null)
  const blobUrlRef = useRef<string | null>(null)
  const taiRef = useRef<HTMLAnchorElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [sanSang, setSanSang] = useState(false)
  const [loi, setLoi] = useState('')
  const [toast, setToast] = useState('')
  const [huongDanLuu, setHuongDanLuu] = useState(false)
  const inApp = isInAppBrowser()
  const iosSafari = isIosSafari()
  const [draft, setDraft] = useState(() => loadThiepDraft())
  // Hiệu ứng mở thiệp: quyết định một lần lúc vào trang (không đọc lại khi đổi khổ/màu).
  const [dangMo, setDangMo] = useState(() => nenMoThiep(loadThiepDraft()))
  const khungXemTruocRef = useRef<HTMLDivElement>(null)
  const daMoRef = useRef(dangMo)

  useEffect(() => {
    ghiNhoDaMo(draft, daMoRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !draft) return
    let cancelled = false
    let objectUrl: string | null = null
    fileRef.current = null
    setSanSang(false)
    ;(async () => {
      try {
        await veThiep(canvas, {
          mau: draft.mau,
          kho: draft.kho,
          rigId: draft.rigId,
          dang: draft.dang,
          gui: guiTrenThiep(draft.gui),
          tu: draft.tu,
          loiChuc: draft.loiChuc,
          ve1: draft.ve1,
          ve2: draft.ve2,
          mauNhan: draft.mau_nhan?.mau,
        })
        if (cancelled) return
        try {
          const blob = await canvasToJpegBlob(canvas, 0.9)
          const file = new File([blob], TEN_FILE, { type: 'image/jpeg' })
          objectUrl = URL.createObjectURL(blob)
          fileRef.current = file
          blobUrlRef.current = objectUrl
          setPreviewUrl(objectUrl)
          setSanSang(true)
        } catch {
          setPreviewUrl(canvasToJpegDataUrl(canvas, 0.9))
          setSanSang(false)
        }
      } catch (e) {
        setLoi(e instanceof Error ? e.message : 'Không vẽ được thiệp.')
      }
    })()
    return () => {
      cancelled = true
      fileRef.current = null
      blobUrlRef.current = null
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [draft])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(t)
  }, [toast])

  function taiFileSan() {
    const a = taiRef.current
    const url = blobUrlRef.current
    if (!a || !url) return
    a.href = url
    a.download = TEN_FILE
    a.click()
  }

  function taiKhiKhongShareDuoc() {
    taiFileSan()
    setToast('Đã tải ảnh, gửi qua Zalo/Messenger nhé')
  }

  function baoKhongShareDuoc(e: unknown) {
    if (isAbortError(e)) return
    if (isNotAllowedError(e)) {
      setHuongDanLuu(true)
      setLoi('Nhấn giữ ảnh → Lưu ảnh')
      return
    }
    // Không hiện message gốc của trình duyệt (thường tiếng Anh).
    taiKhiKhongShareDuoc()
  }

  function coTheShareFile(file: File): boolean {
    return typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }) === true
  }

  /** Gửi thiệp: navigator.share là lệnh async đầu tiên khi máy share được file. */
  function chiaSe() {
    const file = fileRef.current
    if (!file) return
    if (!coTheShareFile(file)) {
      taiKhiKhongShareDuoc()
      return
    }
    const dangShare = navigator.share({
      files: [file],
      title: 'Thiệp Tết Đinh Mùi 2027',
      text: textChiaSeThiep(),
    })
    void dangShare.catch(baoKhongShareDuoc)
  }

  /** Tải ảnh: Android/desktop tải file; chỉ iPhone/iPad Safari mở share sheet. */
  function taiAnhVe() {
    const file = fileRef.current
    if (!file) return
    if (iosSafari && coTheShareFile(file)) {
      const dangShare = navigator.share({
        files: [file],
        title: 'Thiệp Tết Đinh Mùi 2027',
        text: textChiaSeThiep(),
      })
      void dangShare.catch(baoKhongShareDuoc)
      return
    }
    if (iosSafari) {
      setHuongDanLuu(true)
      setLoi('Nhấn giữ ảnh → Lưu ảnh')
      return
    }
    taiFileSan()
  }

  async function saoChepLink() {
    try {
      await navigator.clipboard.writeText(urlChiaSeThiep())
      setToast('Đã sao chép')
    } catch {
      setLoi('Không sao chép được link.')
    }
  }

  function doiKho(kho: KhoThiep) {
    if (!draft || draft.kho === kho) return
    const moi = { ...draft, kho }
    saveThiepDraft(moi)
    setDraft(moi)
  }

  function lamThemThiep() {
    if (!draft) return
    saveThiepDraft({
      mau: draft.mau,
      kho: draft.kho,
      rigId: 'mui',
      gui: '',
      tu: draft.tu,
      loiChuc: loiTuViet(draft.loiChuc) ? '' : draft.loiChuc,
      ve1: draft.ve1,
      ve2: draft.ve2,
      mau_nhan: draft.mau_nhan ? { loai: draft.mau_nhan.loai } : undefined,
    })
    sessionStorage.setItem(KEY_LAM_THEM, '1')
    navigate('/lam-thiep')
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
      {dangMo ? (
        <MoThiep
          anhUrl={previewUrl}
          kho={draft.kho}
          dich={khungXemTruocRef}
          onXong={() => setDangMo(false)}
        />
      ) : null}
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
          <button
            type="button"
            className="btn-secondary"
            aria-pressed={draft.kho === 'story'}
            style={{
              minHeight: 48,
              fontSize: 16,
              background: draft.kho === 'story' ? 'var(--cream)' : 'var(--white)',
              borderColor: draft.kho === 'story' ? 'var(--navy)' : 'var(--teal)',
            }}
            onClick={() => doiKho('story')}
          >
            Dọc (Zalo, story)
          </button>
          <button
            type="button"
            className="btn-secondary"
            aria-pressed={draft.kho === 'feed'}
            style={{
              minHeight: 48,
              fontSize: 16,
              background: draft.kho === 'feed' ? 'var(--cream)' : 'var(--white)',
              borderColor: draft.kho === 'feed' ? 'var(--navy)' : 'var(--teal)',
            }}
            onClick={() => doiKho('feed')}
          >
            Vuông (Facebook)
          </button>
        </div>
        <div ref={khungXemTruocRef}>
          {previewUrl ? (
            <NhuAnh rong>
              <img
                src={previewUrl}
                alt="Ảnh thiệp Tết xem trước"
                style={{ width: '100%', borderRadius: 12, display: 'block' }}
              />
            </NhuAnh>
          ) : (
            <p className="muted">Đang vẽ thiệp…</p>
          )}
        </div>
        <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />
        <a ref={taiRef} href={previewUrl ?? undefined} download={TEN_FILE} hidden>
          Tải ảnh thiệp
        </a>
      </div>

      {!inApp ? (
        <>
          <button type="button" className="btn-primary" onClick={chiaSe} disabled={!sanSang}>
            {sanSang ? 'Gửi thiệp' : 'Đang chuẩn bị ảnh…'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', marginTop: 8, minHeight: 56 }}
            onClick={taiAnhVe}
            disabled={!sanSang}
          >
            {sanSang ? 'Tải ảnh về' : 'Đang chuẩn bị ảnh…'}
          </button>
          {iosSafari && !huongDanLuu ? (
            <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
              Mẹo: trong bảng chia sẻ, chọn Lưu hình ảnh.
            </p>
          ) : null}
          <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>
            {textChiaSeHienThi()}
          </p>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', marginTop: 8, minHeight: 48 }}
            onClick={() => void saoChepLink()}
          >
            Sao chép link mời làm thiệp
          </button>
        </>
      ) : null}

      {toast ? (
        <p role="status" style={{ marginTop: 12, fontWeight: 700 }}>
          {toast}
        </p>
      ) : null}

      <div className="card" style={{ marginTop: 16 }}>
        <p>Follow để xem tử vi tháng của tuổi bạn</p>
        {laUrlHttps(LIEN_KET.fanpage) ? (
          <a
            className="btn-secondary"
            href={LIEN_KET.fanpage}
            target="_blank"
            rel="noopener noreferrer"
            style={{ width: '100%', minHeight: 48 }}
          >
            Follow fanpage Lều báo Happy
          </a>
        ) : null}
        {laUrlHttps(LIEN_KET.playlist12ConGiap) ? (
          <a
            className="btn-secondary"
            href={LIEN_KET.playlist12ConGiap}
            target="_blank"
            rel="noopener noreferrer"
            style={{ width: '100%', marginTop: 8, minHeight: 48 }}
          >
            Xem clip 12 con giáp
          </a>
        ) : null}
        <button
          type="button"
          className="btn-secondary"
          style={{ width: '100%', marginTop: 8, minHeight: 48 }}
          onClick={lamThemThiep}
        >
          Làm thêm thiệp cho người khác
        </button>
      </div>
    </main>
  )
}
