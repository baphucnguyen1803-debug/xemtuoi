import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  mo: boolean
  onDong: () => void
  tieuDe: string
  /** id gắn cho tiêu đề (aria-labelledby). */
  idTieuDe: string
  /** Nút đã mở hộp: trả focus về đây khi đóng (Safari không focus nút khi chạm). */
  nutMo?: RefObject<HTMLElement | null>
  children: ReactNode
}

/**
 * Hộp giải thích trượt từ đáy lên (bottom sheet). Chỉ mở khi người dùng bấm, không bao giờ tự bật.
 * Esc, chạm nền mờ hoặc nút "Đóng" đều đóng; focus vào nút Đóng khi mở và trả về nút đã mở khi đóng.
 */
export function HopGiaiThich({ mo, onDong, tieuDe, idTieuDe, nutMo, children }: Props) {
  const nutDong = useRef<HTMLButtonElement>(null)
  const truoc = useRef<Element | null>(null)

  useEffect(() => {
    if (!mo) return
    truoc.current = document.activeElement
    nutDong.current?.focus()
    const khiBam = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDong()
      // Trong hộp chỉ có một nút: giữ focus ở đó
      if (e.key === 'Tab') {
        e.preventDefault()
        nutDong.current?.focus()
      }
    }
    document.addEventListener('keydown', khiBam)
    return () => {
      document.removeEventListener('keydown', khiBam)
      const ve = nutMo?.current ?? truoc.current
      if (ve instanceof HTMLElement) ve.focus()
    }
  }, [mo, onDong])

  if (!mo || typeof document === 'undefined') return null
  return createPortal(
    <div className="hop-lop" onClick={onDong}>
      <div
        className="hop-giai-thich"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTieuDe}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={idTieuDe} className="hop-tieu-de">
          {tieuDe}
        </h2>
        <div className="hop-noi-dung">{children}</div>
        <button ref={nutDong} type="button" className="btn-secondary hop-dong" onClick={onDong}>
          Đóng
        </button>
      </div>
    </div>,
    document.body,
  )
}
