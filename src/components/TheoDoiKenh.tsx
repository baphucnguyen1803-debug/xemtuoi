import { ThumbsUp } from 'lucide-react'
import { laUrlHttps, LIEN_KET } from '../config/lien-ket'
import { guiSuKien } from '../lib/ga'

/**
 * Lời mời theo dõi kênh, đặt ngay sau khi khách vừa nhận được thiệp, ảnh, sticker, lộc hay kết quả.
 * Nút màu cam, chỉ dùng cho việc này: khác nút chính (navy) và nút phụ (trắng) nên không bị lẫn.
 */
export function TheoDoiKenh() {
  if (!laUrlHttps(LIEN_KET.fanpage)) return null
  return (
    <section className="card tdk">
      <h2>Theo dõi kênh &quot;Lều báo Happy&quot;</h2>
      <p>Bạn thấy vui thì ghé kênh ủng hộ nhé.</p>
      <a
        className="btn-kenh"
        href={LIEN_KET.fanpage}
        onClick={() => guiSuKien('mo_fanpage')}
        target="_blank"
        rel="noopener noreferrer"
      >
        <ThumbsUp size={22} strokeWidth={2.4} aria-hidden="true" />
        Mở fanpage Facebook
      </a>
    </section>
  )
}
