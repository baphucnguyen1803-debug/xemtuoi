import { useId, useState } from 'react'
import { layLaGi, type MucLaGi } from '../lib/nguon-tuoi'

type Props = {
  muc: MucLaGi
}

/** "Sao chiếu mệnh là gì?" → "Sao chiếu mệnh". */
export function tenMucLaGi(tieuDe: string): string {
  return tieuDe.replace(/\s*là gì\??\s*$/iu, '').trim()
}

/** Nút "Định nghĩa" — đọc tieu_de / noi_dung từ la_gi trong data. */
export function LaGiButton({ muc }: Props) {
  const [mo, setMo] = useState(false)
  const panelId = useId()
  const { tieu_de, noi_dung } = layLaGi(muc)
  return (
    <div>
      <button
        type="button"
        className="btn-secondary"
        style={{ minHeight: 48, fontSize: 16 }}
        aria-expanded={mo}
        aria-controls={panelId}
        aria-label={`Định nghĩa: ${tenMucLaGi(tieu_de)}`}
        onClick={() => setMo((v) => !v)}
      >
        Định nghĩa
      </button>
      {mo ? (
        <p id={panelId} className="muted" style={{ marginTop: 8 }} role="note">
          <strong>{tieu_de}</strong> {noi_dung}
        </p>
      ) : null}
    </div>
  )
}
