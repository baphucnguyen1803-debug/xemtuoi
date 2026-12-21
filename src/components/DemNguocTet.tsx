import { CalendarDays } from 'lucide-react'
import { demNguocTet } from '../lib/dem-nguoc-tet'

/** Dòng đếm ngược đặt trên tiêu đề trang đầu: chữ vàng (cam kênh) trên nền navy, bo tròn. */
export function DemNguocTetChip({ now }: { now?: Date }) {
  const { chu } = demNguocTet(now)
  return (
    <p className="dem-nguoc" data-vung="dem-nguoc">
      <CalendarDays size={22} strokeWidth={2.4} aria-hidden="true" />
      <span>{chu}</span>
    </p>
  )
}
