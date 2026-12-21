import { useEffect, useRef, useState, type RefObject } from 'react'

/** true khi người dùng chọn giảm chuyển động trong hệ điều hành. */
export function giamChuyenDong(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** true khi phần tử đã hiện trong màn hình (chỉ báo 1 lần). Không có IntersectionObserver → true ngay. */
export function useDaThay<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null)
  const [thay, setThay] = useState(() => typeof IntersectionObserver === 'undefined' || giamChuyenDong())
  useEffect(() => {
    const el = ref.current
    if (thay || !el) return
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setThay(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [thay])
  return [ref, thay]
}

/** Đếm từ 0 tới đích trong tối đa 600 ms; giảm chuyển động hoặc chưa chạy → hiện thẳng số cuối/0. */
export function useDemSo(dich: number, chay: boolean, ms = 600): number {
  const [so, setSo] = useState(() => (giamChuyenDong() ? dich : 0))
  useEffect(() => {
    if (!chay) return
    if (giamChuyenDong() || typeof requestAnimationFrame === 'undefined') {
      setSo(dich)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const buoc = (t: number) => {
      const k = Math.min(1, (t - t0) / Math.min(ms, 600))
      setSo(Math.round(dich * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(buoc)
    }
    raf = requestAnimationFrame(buoc)
    return () => cancelAnimationFrame(raf)
  }, [dich, chay, ms])
  return chay || giamChuyenDong() ? so : 0
}
