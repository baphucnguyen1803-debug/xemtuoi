import { useCallback, useId, useRef, useState } from 'react'
import { Info } from 'lucide-react'
import { layLaGi, type MucLaGi } from '../lib/nguon-tuoi'
import { HopGiaiThich } from './HopGiaiThich'

type Props = {
  muc: MucLaGi
}

/** "Sao chiếu mệnh là gì?" → "Sao chiếu mệnh". */
export function tenMucLaGi(tieuDe: string): string {
  return tieuDe.replace(/\s*là gì\??\s*$/iu, '').trim()
}

/**
 * Nút tròn nhỏ (icon Info) đặt cạnh tiêu đề mục; bấm mở hộp giải thích dưới đáy.
 * Đọc tieu_de / noi_dung từ la_gi trong data. Vòng nhìn thấy 32px, vùng chạm 48px, nhãn đọc: "Định nghĩa: <mục>".
 */
export function LaGiButton({ muc }: Props) {
  const [mo, setMo] = useState(false)
  const id = useId()
  const nut = useRef<HTMLButtonElement>(null)
  const { tieu_de, noi_dung } = layLaGi(muc)
  const dong = useCallback(() => setMo(false), [])
  return (
    <>
      <button
        ref={nut}
        type="button"
        className="la-gi-nut"
        aria-haspopup="dialog"
        aria-expanded={mo}
        aria-label={`Định nghĩa: ${tenMucLaGi(tieu_de)}`}
        onClick={() => setMo(true)}
      >
        <span className="la-gi-vong">
          <Info size={18} aria-hidden="true" />
        </span>
      </button>
      <HopGiaiThich mo={mo} onDong={dong} tieuDe={tieu_de} idTieuDe={`${id}-tieu-de`} nutMo={nut}>
        <p>{noi_dung}</p>
      </HopGiaiThich>
    </>
  )
}
