import { Link } from 'react-router-dom'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { CON_GIAP_TEN, RIG_IDS, type RigId } from '../lib/rig'

/** Lưới 12 con giáp để chọn tuổi. den: đường dẫn khi chạm một con. */
export function ChonConGiap({ den }: { den: (id: RigId) => string }) {
  return (
    <div className="zodiac-grid" aria-label="Chọn con giáp">
      {RIG_IDS.map((id) => (
        <Link key={id} to={den(id)} className="zodiac-tile zodiac-tile--link">
          <img src={urlConGiapAnh(id)} alt="" width={160} height={160} draggable={false} />
          <span className="zodiac-tile__ten">{CON_GIAP_TEN[id]}</span>
        </Link>
      ))}
    </div>
  )
}
