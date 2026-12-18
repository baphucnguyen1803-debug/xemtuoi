import { useId, useState } from 'react'

type Props = {
  tieuDe: string
  giaiThich: string
}

/** Nút "Là gì?" mở 1–2 câu giải nghĩa (SPEC mục UX). */
export function LaGiButton({ tieuDe, giaiThich }: Props) {
  const [mo, setMo] = useState(false)
  const panelId = useId()
  return (
    <div style={{ marginTop: 8 }}>
      <button
        type="button"
        className="btn-secondary"
        style={{ minHeight: 48, fontSize: 16 }}
        aria-expanded={mo}
        aria-controls={panelId}
        onClick={() => setMo((v) => !v)}
      >
        Là gì?
      </button>
      {mo ? (
        <p id={panelId} className="muted" style={{ marginTop: 8 }} role="note">
          <strong>{tieuDe}:</strong> {giaiThich}
        </p>
      ) : null}
    </div>
  )
}
