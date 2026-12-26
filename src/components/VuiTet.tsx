import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Check, DoorOpen, Gift, Mail, Smile, Sparkles, type LucideIcon } from 'lucide-react'
import { CAC_MUC, giapDangXem, mucDaThu, mucTiepTheo, type MucId } from '../lib/hanh-trinh'
import { locHomNay } from '../vui-tet/loc'

const ICON: Record<MucId, LucideIcon> = {
  'xem-tuoi': Sparkles,
  'lam-thiep': Mail,
  sticker: Smile,
  'rut-loc': Gift,
  'xong-dat': DoorOpen,
  'lich-tet': CalendarDays,
}

/** Trang đầu: bảng chọn 6 mục. Mục nên mở tiếp có nhãn; mục đã mở có dấu "Đã thử". */
export function VuiTet() {
  const [daThu] = useState(mucDaThu)
  const [giap] = useState(giapDangXem)
  const [coLocMoi] = useState(() => daThu.includes('rut-loc') && locHomNay() === null)
  const tiep = mucTiepTheo(daThu)
  return (
    <>
      <p className="vt-dan">
        {daThu.length === 0
          ? 'Có 6 mục, chạm vào hình để mở.'
          : tiep
            ? `Bạn đã thử ${daThu.length} trong 6 mục. Chạm hình để mở tiếp.`
            : 'Bạn đã thử hết 6 mục. Chạm hình để mở lại.'}
      </p>
      <div className="vt-luoi">
        {CAC_MUC.map((m) => {
          const Icon = ICON[m.id]
          const xong = daThu.includes(m.id)
          const nhan =
            m.id === tiep?.id ? (daThu.length ? 'Thử tiếp' : 'Bắt đầu ở đây') : m.id === 'rut-loc' && coLocMoi ? 'Có lộc mới' : null
          return (
            <Link key={m.id} to={m.den(giap)} className={`vt-o${nhan ? ' vt-o-noi' : ''}`} data-muc={m.id}>
              {nhan ? <span className="vt-nhan">{nhan}</span> : null}
              <span className="vt-hinh">
                <img src={m.anh} alt="" width={120} height={76} draggable={false} />
                <span className="vt-icon">
                  <Icon size={20} strokeWidth={2.4} aria-hidden="true" />
                </span>
              </span>
              <strong>{m.ten}</strong>
              {xong && !nhan ? (
                <span className="vt-xong">
                  <Check size={18} strokeWidth={3} aria-hidden="true" /> Đã thử
                </span>
              ) : (
                <span>{m.moTa}</span>
              )}
            </Link>
          )
        })}
      </div>
    </>
  )
}
