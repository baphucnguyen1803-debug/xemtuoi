import { useId, useState } from 'react'
import { layNguon, type MucNguon } from '../lib/nguon-tuoi'

type Props = { muc: MucNguon }

/** Nút "Nguồn" mở tên trang + link (SPEC mục 4). */
export function NguonButton({ muc }: Props) {
  const [mo, setMo] = useState(false)
  const panelId = useId()
  const list = layNguon(muc)

  return (
    <div style={{ marginTop: 8 }}>
      <button
        type="button"
        className="btn-secondary"
        style={{ minHeight: 40, fontSize: 16 }}
        aria-expanded={mo}
        aria-controls={panelId}
        onClick={() => setMo((v) => !v)}
      >
        Nguồn
      </button>
      {mo ? (
        <ul id={panelId} style={{ margin: '8px 0 0', paddingLeft: 18 }}>
          {list.map((n) => (
            <li key={n.link} style={{ marginBottom: 4 }}>
              <a href={n.link} rel="noreferrer" target="_blank">
                {n.ten}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
