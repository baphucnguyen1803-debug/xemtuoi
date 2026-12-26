import { useEffect, useRef } from 'react'
import { RotateCw } from 'lucide-react'

/** Hình tải hỏng (thường do rớt mạng): nút vẽ lại; có mạng lại thì tự vẽ, khách không phải bấm. */
export function ThuLai({ onThu }: { onThu: () => void }) {
  const thuRef = useRef(onThu)
  thuRef.current = onThu
  useEffect(() => {
    const thu = () => thuRef.current()
    window.addEventListener('online', thu)
    return () => window.removeEventListener('online', thu)
  }, [])
  return (
    <button type="button" className="btn-primary" onClick={onThu}>
      <RotateCw size={20} aria-hidden="true" style={{ marginRight: 8 }} />
      Thử lại
    </button>
  )
}
