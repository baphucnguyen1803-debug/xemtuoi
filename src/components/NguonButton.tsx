import { useId, useState } from 'react'
import { layNguon, type MucNguon } from '../lib/nguon-tuoi'

type Props = { muc: MucNguon }

/** Nút "Nguồn" mở tên trang + link + ngày truy cập (SPEC mục 4). */
export function NguonButton({ muc }: Props) {
  const [mo, setMo] = useState(false)
  const panelId = useId()
  const list = layNguon(muc)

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
        Nguồn
      </button>
      {mo ? (
        <ul id={panelId} style={{ margin: '8px 0 0', paddingLeft: 0, listStyle: 'none' }}>
          {list.map((n) => (
            <li key={n.link} style={{ marginBottom: 8 }}>
              <a
                href={n.link}
                rel="noreferrer"
                target="_blank"
                style={{
                  color: 'var(--navy)',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  textDecorationColor: 'var(--teal)',
                  textUnderlineOffset: 3,
                  fontSize: 16,
                }}
              >
                {n.ten}
              </a>
              {n.ngay_truy_cap ? (
                <div className="muted" style={{ marginTop: 2 }}>
                  Truy cập: {n.ngay_truy_cap}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
