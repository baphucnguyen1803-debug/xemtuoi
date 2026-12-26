import { Link } from 'react-router-dom'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { urlVuiTet } from '../lib/dieu-huong'
import type { RigId } from '../lib/rig'
import { urlSticker } from '../vui-tet/ve'

type Trang = 'sticker' | 'xong-dat' | 'lich-tet' | 'rut-loc' | 'lam-thiep'

/** Lưới ô mở các trang vui Tết. bo: trang đang đứng, thay bằng ô Làm thiệp Tết. */
export function VuiTet({ tieuDe, giap, bo }: { tieuDe: string; giap?: RigId | null; bo?: Trang }) {
  const o: Array<{ trang: Trang; ten: string; den: string; anh: string }> = [
    { trang: 'sticker', ten: 'Sticker Tết', den: urlVuiTet('sticker', giap), anh: urlSticker(giap ?? 'mao', 'nhun_mung') },
    { trang: 'xong-dat', ten: 'Tuổi xông đất', den: urlVuiTet('xong-dat', giap), anh: urlConGiapAnh('ngo', 'cui_chao') },
    { trang: 'lich-tet', ten: 'Lịch Tết', den: urlVuiTet('lich-tet', giap), anh: urlConGiapAnh('tuat', 'ngang_dau') },
    { trang: 'rut-loc', ten: 'Rút lộc Tết', den: '/rut-loc', anh: urlSticker('mui', 'li_xi') },
    { trang: 'lam-thiep', ten: 'Làm thiệp Tết', den: '/lam-thiep', anh: urlConGiapAnh('thin', 'nhun_mung') },
  ]
  return (
    <section className="vt-luoi-khung">
      <h2>{tieuDe}</h2>
      <div className="vt-luoi">
        {o
          .filter((x) => x.trang !== (bo ?? 'lam-thiep'))
          .map((x) => (
            <Link key={x.trang} to={x.den} className="vt-o">
              <img src={x.anh} alt="" width={120} height={108} loading="lazy" draggable={false} />
              <span>{x.ten}</span>
            </Link>
          ))}
      </div>
    </section>
  )
}
