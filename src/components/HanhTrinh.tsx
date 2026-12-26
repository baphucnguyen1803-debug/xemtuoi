import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, LayoutGrid } from 'lucide-react'
import { guiSuKien } from '../lib/ga'
import { CAC_MUC, ghiDaThu, giapDangXem, mucDaThu, mucTiepTheo, type MucId } from '../lib/hanh-trinh'

/**
 * Cuối mỗi trang: đã thử mấy mục, nên mở mục nào tiếp, và đường về bảng chọn 6 mục.
 * vua: mục vừa thử xong ở trang này (bỏ trống nếu chưa làm gì). dangO: mục đang đứng, không gợi ý lại chính nó.
 */
export function HanhTrinh({ vua, dangO = vua }: { vua?: MucId; dangO?: MucId }) {
  const [{ daThu, vuaHet }] = useState(() => {
    const cu = mucDaThu()
    const daThu = vua ? ghiDaThu(vua) : cu
    return { daThu, vuaHet: cu.length < CAC_MUC.length && daThu.length === CAC_MUC.length }
  })
  // Chỉ đếm đúng lúc khách vừa thử xong mục cuối, không đếm lại ở các lần mở sau.
  useEffect(() => {
    if (vuaHet) guiSuKien('thu_het_6_muc')
  }, [vuaHet])
  const tiep = mucTiepTheo(dangO && !daThu.includes(dangO) ? [...daThu, dangO] : daThu)
  const het = daThu.length === CAC_MUC.length
  return (
    <nav className="card ht" aria-label="Các mục khác">
      <h2>{het ? 'Bạn đã thử hết 6 mục' : daThu.length ? `Bạn đã thử ${daThu.length} trong 6 mục` : 'Web có 6 mục để thử'}</h2>
      <div className="ht-vach" aria-hidden="true">
        {CAC_MUC.map((m, i) => (
          <span key={m.id} className={i < daThu.length ? 'ht-day' : undefined} />
        ))}
      </div>
      {tiep ? (
        <Link className="ht-tiep" to={tiep.den(giapDangXem())} onClick={() => guiSuKien('thu_tiep')}>
          <img src={tiep.anh} alt="" width={76} height={76} loading="lazy" />
          <span>
            <span>Thử tiếp</span>
            <strong>{tiep.ten}</strong>
            <span>{tiep.moTa}</span>
          </span>
          <ChevronRight size={26} aria-hidden="true" />
        </Link>
      ) : (
        <p>Mai bạn quay lại rút lộc mới nhé.</p>
      )}
      <Link className="btn-secondary vt-rong" to="/">
        <LayoutGrid size={20} aria-hidden="true" />
        Xem cả 6 mục
      </Link>
    </nav>
  )
}
