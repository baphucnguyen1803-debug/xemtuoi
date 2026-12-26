import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { dichQuayLai } from '../lib/dieu-huong'

type Props = {
  /** Fallback khi không có trang trước trong web. Mặc định "/". */
  fallback?: string
  label?: string
}

/** Quay lại: history back nếu có trang trước trong web, không thì về fallback. */
export function NutQuayLai({ fallback = '/', label = 'Quay lại' }: Props) {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      className="btn-secondary nut-lui"
      onClick={() => {
        if (dichQuayLai() === 'back') navigate(-1)
        else navigate(fallback)
      }}
    >
      <ArrowLeft size={20} strokeWidth={2.4} aria-hidden="true" />
      {label}
    </button>
  )
}
