import { useId, useState } from 'react'
import {
  dinhDangNgayTruyCap,
  layNguonGoi,
  type MucNguon,
  type NguonMot,
} from '../lib/nguon-tuoi'

type Props = { muc: MucNguon }

function NguonDong({ n }: { n: NguonMot }) {
  const ngay = dinhDangNgayTruyCap(n.ngay_truy_cap)
  return (
    <li style={{ marginBottom: 8 }}>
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
      {ngay ? (
        <div className="muted" style={{ marginTop: 2 }}>
          Truy cập {ngay}
        </div>
      ) : null}
    </li>
  )
}

/** Nút "Nguồn" — tên bài + link tab mới + ngày; kèm đối chiếu / khác biệt. */
export function NguonButton({ muc }: Props) {
  const [mo, setMo] = useState(false)
  const panelId = useId()
  const { chinh, doiChieu, khacBiet } = layNguonGoi(muc)

  return (
    <div>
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
        <div id={panelId} style={{ marginTop: 8 }}>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none' }}>
            {chinh.map((n) => (
              <NguonDong key={n.link + n.ten} n={n} />
            ))}
          </ul>
          {doiChieu.length > 0 ? (
            <>
              <p className="muted" style={{ margin: '8px 0 4px', fontWeight: 600 }}>
                Đối chiếu
              </p>
              <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none' }}>
                {doiChieu.map((n) => (
                  <NguonDong key={n.link + n.ten} n={n} />
                ))}
              </ul>
            </>
          ) : null}
          {khacBiet ? (
            <p className="muted" style={{ marginTop: 8 }} role="note">
              {khacBiet}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
