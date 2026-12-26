import { BadgeCheck } from 'lucide-react'
import { urlNamSinh } from '../lib/dieu-huong'
import { coGa } from '../lib/ga'
import { useHomNay } from '../lib/use-hom-nay'
import { ChonConGiap } from '../components/ChonConGiap'
import { LogoPlaceholder } from '../components/LogoPlaceholder'
import { KhoeThiepMau } from '../components/KhoeThiepMau'
import { DemNguocTetChip } from '../components/DemNguocTet'
import { GuiLinkWeb } from '../components/GuiLinkWeb'
import { VuiTet } from '../components/VuiTet'

/** M0 — pattern: marketing route "home", bảng chọn 6 mục (page-patterns). */
export function ManChao() {
  // Để web mở qua đêm: đếm ngược và nhãn "Có lộc mới" tính lại theo ngày mới.
  const homNay = useHomNay()
  return (
    <main>
      <LogoPlaceholder width={132} />
      <div className="card" style={{ marginTop: 12 }}>
        <DemNguocTetChip key={`dem-${homNay}`} />
        <h1 className="td-h1">Tết này bạn muốn làm gì?</h1>
        <VuiTet key={homNay} />
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 className="tieu-de-muc">Bạn tuổi con gì?</h2>
        <p style={{ margin: 0 }}>Chạm con giáp của bạn để xem tuổi 2027.</p>
        <ChonConGiap den={(id) => urlNamSinh(null, id)} />
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 className="tieu-de-muc">Thiệp có tên người nhận</h2>
        <p style={{ margin: 0 }}>Chạm một thiệp để tự làm thiệp của bạn.</p>
        <KhoeThiepMau />
      </div>

      <GuiLinkWeb />

      <div className="card td-cam-ket">
        <BadgeCheck size={22} strokeWidth={2.4} aria-hidden="true" />
        <p>
          Miễn phí, không cần đăng ký, không lưu tên và năm sinh của bạn.
          {coGa() ? <span>Web dùng Google Analytics để đếm lượt xem.</span> : null}
        </p>
      </div>
    </main>
  )
}
