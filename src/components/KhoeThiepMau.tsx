import { Link } from 'react-router-dom'
import { urlThiepMau } from '../lib/con-giap-anh'

export const THIEP_MAU_TRANG_DAU = [
  { src: 'bao-li-xi-dan.jpg', alt: 'Thiệp mẫu Bao lì xì, tuổi Dần, gửi Bố mẹ' },
  { src: 'troi-xanh-mai-vang-mui.jpg', alt: 'Thiệp mẫu Trời xanh, tuổi Mùi, gửi Bố mẹ' },
  { src: 'tem-thu-hoi.jpg', alt: 'Thiệp mẫu Tem thư, tuổi Hợi, gửi Bố mẹ' },
] as const

/** Ba thiệp mẫu xếp cạnh nhau, thấy hết một lượt; chạm thiệp nào cũng mở trang làm thiệp. */
export function KhoeThiepMau() {
  return (
    <div className="ktm">
      {THIEP_MAU_TRANG_DAU.map((anh) => (
        <Link key={anh.src} to="/lam-thiep">
          <img src={urlThiepMau(anh.src)} alt={anh.alt} width={1080} height={1920} loading="lazy" draggable={false} />
        </Link>
      ))}
    </div>
  )
}
