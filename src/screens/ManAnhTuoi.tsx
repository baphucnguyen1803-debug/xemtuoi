import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LIEN_KET, laUrlHttps } from '../config/lien-ket'
import { HanhTrinh } from '../components/HanhTrinh'
import { ChonGioi } from '../components/ChonGioi'
import { LinkKetQuaSai } from '../components/LinkKetQuaSai'
import { NhuAnh } from '../components/NhuAnh'
import { ThuLai } from '../components/ThuLai'
import { duLieuAnhTuoi } from '../anh-tuoi/du-lieu-anh-tuoi'
import { ANH_TUOI_H, ANH_TUOI_W, TEN_TOI_DA, veAnhTuoi } from '../anh-tuoi/veAnhTuoi'
import { textChiaSeAnhTuoi } from '../lib/chia-se'
import { guiSuKien } from '../lib/ga'
import { docThamSoKetQua } from '../lib/tham-so-ket-qua'
import type { GioiTinh } from '../lib/sao-chieu-menh'
import { useDoiGioi } from '../lib/use-doi-gioi'
import { useTaiAnhVe } from '../lib/use-tai-anh-ve'
import { canvasToJpegBlob, canvasToJpegDataUrl } from '../thiep/veThiep'

const TEN_FILE = 'ho-so-tuoi-2027.jpg'
const CHO_GO_MS = 300

/**
 * Ảnh hồ sơ tuổi 2027 — pattern: share / download result (page-patterns).
 * Tên chỉ nằm trong state của trang và đi thẳng vào canvas: không lên URL, storage hay analytics.
 */
export function ManAnhTuoi() {
  const [params] = useSearchParams()
  const tham = docThamSoKetQua(params)
  if (!tham) return <LinkKetQuaSai />
  return <NoiDungAnhTuoi namAm={tham.namAm} gioi={tham.gioi} search={params.toString()} />
}

function NoiDungAnhTuoi({ namAm, gioi, search }: { namAm: number; gioi: GioiTinh | null; search: string }) {
  const doiGioi = useDoiGioi()
  /** Đã chọn Nam | Nữ ở trang kết quả thì không hỏi lại; chưa chọn thì giữ công tắc suốt lúc ở trang này. */
  const [hoiGioi] = useState(gioi === null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ten, setTen] = useState('')
  const [tenVe, setTenVe] = useState('')
  /** Vẽ hỏng (thường do rớt mạng); lanVe tăng lên để vẽ lại. */
  const [veHong, setVeHong] = useState(false)
  const [lanVe, setLanVe] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  /** Tên mà ảnh đang hiển thị / sẵn sàng tải được vẽ bằng. null = đang vẽ. */
  const [anhSanCho, setAnhSanCho] = useState<string | null>(null)
  const { taiRef, loi, setLoi, toast, huongDanLuu, inApp, iosSafari, datAnh, taiAnhVe } = useTaiAnhVe({
    tenFile: TEN_FILE,
    tieuDe: 'Hồ sơ tuổi 2027',
    vanBan: textChiaSeAnhTuoi(),
  })

  // Chỉ tải được khi ảnh đã vẽ đúng tên đang gõ: khoá ngay từ phím đầu tiên, mở lại khi ảnh mới xong.
  const sanSang = anhSanCho !== null && anhSanCho === ten

  // Ngừng gõ 300ms mới vẽ lại.
  useEffect(() => {
    const t = window.setTimeout(() => setTenVe(ten), CHO_GO_MS)
    return () => window.clearTimeout(t)
  }, [ten])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let huy = false
    let objectUrl: string | null = null
    datAnh(null, null)
    setAnhSanCho(null)
    setVeHong(false)
    ;(async () => {
      try {
        await veAnhTuoi(canvas, duLieuAnhTuoi({ ten: tenVe, namAm, gioi }))
        if (huy) return
        setLoi('')
        try {
          const blob = await canvasToJpegBlob(canvas, 0.92)
          if (huy) return
          objectUrl = URL.createObjectURL(blob)
          datAnh(blob, objectUrl)
          setPreviewUrl(objectUrl)
          setAnhSanCho(tenVe)
        } catch {
          setPreviewUrl(canvasToJpegDataUrl(canvas, 0.92))
        }
      } catch (e) {
        if (huy) return
        setLoi(e instanceof Error ? e.message : 'Không vẽ được ảnh.')
        setVeHong(true)
      }
    })()
    return () => {
      huy = true
      datAnh(null, null)
      // Giữ ảnh cũ trên màn hình tới khi ảnh mới vẽ xong; thu hồi URL cũ sau đó.
      const cu = objectUrl
      if (cu) window.setTimeout(() => URL.revokeObjectURL(cu), 1000)
    }
  }, [tenVe, namAm, gioi, datAnh, setLoi, lanVe])

  function bamTaiAnh() {
    taiAnhVe()
    guiSuKien('tai_anh_tuoi')
  }

  return (
    <main>
      <Link className="btn-secondary" to={`/ket-qua?${search}`}>
        Quay lại
      </Link>
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Ảnh tuổi của bạn</h1>
        <label htmlFor="ten-anh-tuoi" style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
          Tên của bạn
        </label>
        <input
          id="ten-anh-tuoi"
          type="text"
          value={ten}
          maxLength={TEN_TOI_DA}
          autoComplete="off"
          spellCheck={false}
          aria-describedby="goi-y-ten"
          onChange={(e) => setTen(e.target.value.slice(0, TEN_TOI_DA))}
          style={{
            width: '100%',
            minHeight: 56,
            fontSize: 20,
            padding: '8px 12px',
            borderRadius: 12,
            border: '2px solid var(--teal)',
            color: 'var(--navy)',
          }}
        />
        <p id="goi-y-ten" className="muted" style={{ margin: '8px 0 16px' }}>
          Để trống thì ảnh ghi “Bạn”. Tên chỉ nằm trên máy của bạn.
        </p>
        {hoiGioi ? <ChonGioi gioi={gioi} onChon={doiGioi} /> : null}
        {loi ? <p role="alert">{loi}</p> : null}
        {veHong && !previewUrl ? null : (
          <div className="anh-tuoi-khung">
            {previewUrl ? (
              <NhuAnh tiLe={`${ANH_TUOI_W} / ${ANH_TUOI_H}`}>
                <img
                  src={previewUrl}
                  alt="Ảnh hồ sơ tuổi 2027 xem trước"
                  width={ANH_TUOI_W}
                  height={ANH_TUOI_H}
                  style={{ width: '100%', height: '100%', borderRadius: 12, display: 'block' }}
                />
              </NhuAnh>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                Đang vẽ ảnh…
              </p>
            )}
          </div>
        )}
        <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />
        <a ref={taiRef} href={previewUrl ?? undefined} download={TEN_FILE} hidden>
          Tải ảnh hồ sơ tuổi
        </a>
      </div>

      {veHong ? (
        <ThuLai
          onThu={() => {
            setLoi('')
            setLanVe((n) => n + 1)
          }}
        />
      ) : (
        <button type="button" className="btn-primary" onClick={bamTaiAnh} disabled={!sanSang}>
          {sanSang ? 'Tải ảnh về' : 'Đang chuẩn bị ảnh…'}
        </button>
      )}
      {inApp ? (
        <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
          Nếu không tải được: nhấn giữ ảnh → Lưu ảnh
        </p>
      ) : iosSafari && !huongDanLuu ? (
        <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
          Mẹo: trong bảng chia sẻ, chọn Lưu hình ảnh.
        </p>
      ) : null}
      {toast ? (
        <p role="status" style={{ marginTop: 12, fontWeight: 700 }}>
          {toast}
        </p>
      ) : null}

      <Link
        className="btn-secondary"
        to="/lam-thiep"
        style={{ width: '100%', marginTop: 8, minHeight: 56, display: 'flex' }}
      >
        Làm thiệp Tết
      </Link>
      {laUrlHttps(LIEN_KET.fanpage) ? (
        <a
          className="btn-secondary"
          href={LIEN_KET.fanpage}
          onClick={() => guiSuKien('mo_fanpage')}
          target="_blank"
          rel="noopener noreferrer"
          style={{ width: '100%', marginTop: 8, minHeight: 48, display: 'flex' }}
        >
          Theo dõi kênh &quot;Lều báo Happy&quot;
        </a>
      ) : null}
      <HanhTrinh vua="xem-tuoi" />
    </main>
  )
}
