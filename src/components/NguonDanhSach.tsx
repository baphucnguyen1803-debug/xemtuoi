import {
  dinhDangNgayTruyCap,
  layNguonGoi,
  type MucNguon,
  type NguonMot,
} from '../lib/nguon-tuoi'

function NguonDong({ n }: { n: NguonMot }) {
  const ngay = dinhDangNgayTruyCap(n.ngay_truy_cap)
  return (
    <li style={{ marginBottom: 4 }}>
      <a
        href={n.link}
        rel="noreferrer"
        target="_blank"
        className="nguon-link"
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

/** Danh sách nguồn hiện thẳng (không giấu sau nút). */
export function NguonDanhSach({ muc }: { muc: MucNguon }) {
  const { chinh, doiChieu, khacBiet } = layNguonGoi(muc)
  return (
    <div style={{ marginTop: 8 }}>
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
  )
}
