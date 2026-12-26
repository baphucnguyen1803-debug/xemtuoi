import { useEffect, useRef, useState } from 'react'
import { Download, Send } from 'lucide-react'
import { NhacLuuAnh } from './NhacLuuAnh'
import { ThuLai } from './ThuLai'
import { guiSuKien, type SuKienGa } from '../lib/ga'
import { useTaiAnhVe } from '../lib/use-tai-anh-ve'

type Props = {
  /** Hàm vẽ lên canvas; chạy lại mỗi khi `khoa` đổi. */
  ve: (canvas: HTMLCanvasElement) => Promise<void>
  khoa: string
  tenFile: string
  tieuDe: string
  vanBan: string
  kieu: 'image/jpeg' | 'image/png'
  alt: string
  rong: number
  cao: number
  nutGui: string
  /** Đếm riêng gửi và tải: trong Zalo/Facebook chỉ có nút tải. */
  suKienGui: SuKienGa
  suKienTai: SuKienGa
  khungClass: string
}

/** Ảnh vẽ sẵn + nút gửi và tải. Trong Zalo/Facebook chỉ có nút tải kèm lời nhắc nhấn giữ ảnh. */
export function useAnhDeGui(p: Props) {
  const [url, setUrl] = useState<string | null>(null)
  /** Khoá của ảnh đang hiện; khác `khoa` nghĩa là ảnh mới chưa xong, chưa cho gửi. */
  const [xong, setXong] = useState<string | null>(null)
  /** Vẽ hỏng (thường do rớt mạng); lanVe tăng lên để vẽ lại. */
  const [veHong, setVeHong] = useState(false)
  const [lanVe, setLanVe] = useState(0)
  const { taiRef, loi, setLoi, toast, huongDanLuu, inApp, iosSafari, datAnh, chiaSe, taiAnhVe } = useTaiAnhVe(p)
  const veRef = useRef(p.ve)
  veRef.current = p.ve
  const { khoa, kieu } = p
  const sanSang = xong === khoa

  useEffect(() => {
    let huy = false
    let anh: string | null = null
    datAnh(null, null)
    setLoi('')
    setVeHong(false)
    ;(async () => {
      try {
        const canvas = document.createElement('canvas')
        await veRef.current(canvas)
        const blob = await new Promise<Blob>((ok, hong) =>
          canvas.toBlob((b) => (b ? ok(b) : hong(new Error('Không tạo được ảnh. Bạn thử lại nhé.'))), kieu, 0.92),
        )
        if (huy) return
        anh = URL.createObjectURL(blob)
        datAnh(blob, anh)
        setUrl(anh)
        setXong(khoa)
      } catch (e) {
        if (huy) return
        setVeHong(true)
        setLoi(e instanceof Error ? e.message : 'Không tạo được ảnh. Bạn thử lại nhé.')
      }
    })()
    return () => {
      huy = true
      const cu = anh
      // Ảnh cũ còn hiện tới khi ảnh mới xong
      if (cu) window.setTimeout(() => URL.revokeObjectURL(cu), 2000)
    }
  }, [khoa, kieu, datAnh, setLoi, lanVe])

  const bam = (viec: () => void, suKien: SuKienGa) => () => {
    viec()
    guiSuKien(suKien)
  }

  const anh = (
    <>
      {loi ? <p role="alert">{loi}</p> : null}
      <div className={p.khungClass}>
        {url ? (
          <img src={url} alt={p.alt} width={p.rong} height={p.cao} />
        ) : veHong ? null : (
          <p className="muted">Đang vẽ ảnh…</p>
        )}
      </div>
      <a ref={taiRef} href={url ?? undefined} download={p.tenFile} hidden>
        Tải ảnh
      </a>
    </>
  )

  const cho = 'Đang chuẩn bị ảnh…'
  const nut = veHong ? (
    <ThuLai onThu={() => setLanVe((n) => n + 1)} />
  ) : (
    <>
      <div className="vt-nut">
        {inApp ? null : (
          <button type="button" className="btn-primary" onClick={bam(chiaSe, p.suKienGui)} disabled={!sanSang}>
            <Send size={20} aria-hidden="true" />
            {sanSang ? p.nutGui : cho}
          </button>
        )}
        <button
          type="button"
          className={inApp ? 'btn-primary' : 'btn-secondary'}
          onClick={bam(taiAnhVe, p.suKienTai)}
          disabled={!sanSang}
        >
          <Download size={20} aria-hidden="true" />
          {inApp && !sanSang ? cho : 'Tải ảnh về'}
        </button>
      </div>
      <NhacLuuAnh inApp={inApp} iosSafari={iosSafari && !huongDanLuu} />
      {toast ? (
        <p role="status" className="vt-nhac">
          <strong>{toast}</strong>
        </p>
      ) : null}
    </>
  )
  return { anh, nut }
}
