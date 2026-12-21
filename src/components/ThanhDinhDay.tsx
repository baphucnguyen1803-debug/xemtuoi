import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Thanh nút dính đáy (cố định). Tự đo chiều cao và đặt biến CSS --cta-bar lên phần tử cha,
 * để nội dung chừa chỗ (chiều cao + 16px) và không bị che.
 */
export function ThanhDinhDay({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    const cha = el?.parentElement
    if (!el || !cha) return
    const do_ = () => cha.style.setProperty('--cta-bar', `${Math.ceil(el.getBoundingClientRect().height)}px`)
    do_()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(do_)
    ro.observe(el)
    return () => {
      ro.disconnect()
      cha.style.removeProperty('--cta-bar')
    }
  }, [])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
