import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LIEN_KET, laUrlHttps } from '../config/lien-ket'
import { cauChucData } from '../lib/cau-chuc'
import { textChiaSeThiep, urlChiaSeThiep } from '../lib/chia-se'
import { guiSuKien } from '../lib/ga'
import { useTaiAnhVe } from '../lib/use-tai-anh-ve'
import { canvasToJpegBlob, canvasToJpegDataUrl, veThiep } from '../thiep/veThiep'
import { guiTrenThiep, loadThiepDraft, saveThiepDraft } from '../thiep/thiep-state'
import { MoThiep } from '../components/MoThiep'
import { HanhTrinh } from '../components/HanhTrinh'
import { NhuAnh } from '../components/NhuAnh'
import { ThuLai } from '../components/ThuLai'
import { dichQuayLai } from '../lib/dieu-huong'
import { khoPhien } from '../lib/kho-phien'
import { ghiNhoDaMo, nenMoThiep } from '../thiep/mo-thiep'

const TEN_FILE = 'thiep-tet-2027.jpg'
const KEY_LAM_THEM = 'xemtuoi-lam-them'

function loiTuViet(loi: string): boolean {
  if (!loi) return false
  const trongKho = cauChucData.cau_chuc.some((c) => c.noi_dung === loi)
  const theoGiap = cauChucData.theo_con_giap.some((c) => c.noi_dung === loi)
  return !trongKho && !theoGiap
}

/** M5 — pattern: share / download result (page-patterns). */
export function ManGuiThiep() {
  const navigate = useNavigate()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [sanSang, setSanSang] = useState(false)
  const { taiRef, loi, setLoi, toast, setToast, huongDanLuu, inApp, iosSafari, datAnh, chiaSe, taiAnhVe } =
    useTaiAnhVe({ tenFile: TEN_FILE, tieuDe: 'Thiệp Tết Đinh Mùi 2027', vanBan: textChiaSeThiep() })
  const [lanVe, setLanVe] = useState(0)
  const [draft] = useState(() => loadThiepDraft())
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
    datAnh(null, null)
    setSanSang(false)
    setLoi('')
    ;(async () => {
      try {
        await veThiep(canvas, {
          mau: draft.mau,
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
          objectUrl = URL.createObjectURL(blob)
          datAnh(blob, objectUrl)
          setPreviewUrl(objectUrl)
          setSanSang(true)
        } catch {
          setPreviewUrl(canvasToJpegDataUrl(canvas, 0.9))
          setSanSang(false)
        }
      } catch (e) {
        if (!cancelled) setLoi(e instanceof Error ? e.message : 'Không vẽ được thiệp.')
      }
    })()
    return () => {
      cancelled = true
      datAnh(null, null)
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [draft, datAnh, setLoi, lanVe])

  async function saoChepLink() {
    try {
      await navigator.clipboard.writeText(urlChiaSeThiep())
      setToast('Đã sao chép')
      guiSuKien('sao_chep_link')
    } catch {
      setLoi('Không sao chép được link.')
    }
  }

  function bamGuiThiep() {
    chiaSe()
    guiSuKien('gui_thiep')
  }

  function bamTaiThiep() {
    taiAnhVe()
    guiSuKien('tai_thiep')
  }

  /**
   * Về trang làm thiệp. Lùi một bước chứ không mở trang mới: mở mới thì nút "Quay lại" bên đó
   * lại đưa về đây, khách đi vòng mãi giữa hai trang.
   */
  function veLamThiep() {
    if (dichQuayLai() === 'back') navigate(-1)
    else navigate('/lam-thiep')
  }

  function lamThemThiep() {
    if (!draft) return
    saveThiepDraft({
      mau: draft.mau,
      rigId: 'mui',
      gui: '',
      tu: draft.tu,
      loiChuc: loiTuViet(draft.loiChuc) ? '' : draft.loiChuc,
      ve1: draft.ve1,
      ve2: draft.ve2,
      mau_nhan: draft.mau_nhan ? { loai: draft.mau_nhan.loai } : undefined,
    })
    khoPhien.setItem(KEY_LAM_THEM, '1')
    veLamThiep()
  }

  if (!draft) {
    return (
      <main className="card main-duoi-logo">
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
          dich={khungXemTruocRef}
          onXong={() => setDangMo(false)}
        />
      ) : null}
      <Link
        className="btn-secondary"
        to="/lam-thiep"
        onClick={(e) => {
          e.preventDefault()
          veLamThiep()
        }}
      >
        Quay lại
      </Link>
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Gửi thiệp</h1>
        {loi ? <p role="alert">{loi}</p> : null}

        <div ref={khungXemTruocRef}>
          {previewUrl ? (
            <NhuAnh rong>
              <img
                src={previewUrl}
                alt="Ảnh thiệp Tết xem trước"
                style={{ width: '100%', borderRadius: 12, display: 'block' }}
              />
            </NhuAnh>
          ) : loi ? null : (
            <p className="muted">Đang vẽ thiệp…</p>
          )}
        </div>
        <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />
        <a ref={taiRef} href={previewUrl ?? undefined} download={TEN_FILE} hidden>
          Tải ảnh thiệp
        </a>
      </div>

      {loi && !previewUrl ? (
        <ThuLai onThu={() => setLanVe((n) => n + 1)} />
      ) : inApp ? (
        <>
          <button type="button" className="btn-primary" onClick={bamTaiThiep} disabled={!sanSang}>
            {sanSang ? 'Tải ảnh về' : 'Đang chuẩn bị ảnh…'}
          </button>
          <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
            Nếu không tải được: nhấn giữ ảnh → Lưu ảnh
          </p>
        </>
      ) : (
        <>
          <button type="button" className="btn-primary" onClick={bamGuiThiep} disabled={!sanSang}>
            {sanSang ? 'Gửi thiệp' : 'Đang chuẩn bị ảnh…'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', marginTop: 8, minHeight: 56 }}
            onClick={bamTaiThiep}
            disabled={!sanSang}
          >
            {sanSang ? 'Tải ảnh về' : 'Đang chuẩn bị ảnh…'}
          </button>
          {iosSafari && !huongDanLuu ? (
            <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
              Mẹo: trong bảng chia sẻ, chọn Lưu hình ảnh.
            </p>
          ) : null}
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', marginTop: 8, minHeight: 48 }}
            onClick={() => void saoChepLink()}
          >
            Sao chép link mời làm thiệp
          </button>
        </>
      )}

      {toast ? (
        <p role="status" style={{ marginTop: 12, fontWeight: 700 }}>
          {toast}
        </p>
      ) : null}

      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>Theo dõi kênh &quot;Lều báo Happy&quot;</h2>
        {laUrlHttps(LIEN_KET.fanpage) ? (
          <a
            className="btn-secondary"
            href={LIEN_KET.fanpage}
            onClick={() => guiSuKien('mo_fanpage')}
            target="_blank"
            rel="noopener noreferrer"
            style={{ width: '100%', minHeight: 48 }}
          >
            Mở fanpage Facebook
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
      <HanhTrinh vua="lam-thiep" />
    </main>
  )
}
