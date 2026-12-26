import { Mars, Venus } from 'lucide-react'
import type { GioiTinh } from '../lib/sao-chieu-menh'

/** Công tắc Nam | Nữ. gioi = null: chưa chọn, cả hai nút đều chưa sáng. */
export function ChonGioi({ gioi, onChon }: { gioi: GioiTinh | null; onChon: (g: GioiTinh) => void }) {
  return (
    <div className={`kq-gioi${gioi ? '' : ' kq-gioi-cho'}`} role="group" aria-label="Giới tính">
      {(
        [
          ['nam', 'Nam', Mars],
          ['nu', 'Nữ', Venus],
        ] as const
      ).map(([id, ten, Icon]) => (
        <button key={id} type="button" aria-pressed={gioi === id} onClick={() => onChon(id)}>
          <Icon size={20} strokeWidth={2.4} aria-hidden="true" />
          {ten}
        </button>
      ))}
    </div>
  )
}
