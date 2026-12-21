import { useEffect, useRef, type KeyboardEvent, type RefObject } from 'react'
import type { KhoThiep } from '../thiep/types'

/** Tổng thời gian hiệu ứng (ms) và số hạt pháo hoa tối đa. */
export const THOI_GIAN_MO_THIEP_MS = 1200
export const SO_HAT_TOI_DA = 40

const MAU_HAT = ['#F5A332', '#F2C230', '#FFF8EE'] as const

export type Hat = { x: number; y: number; vx: number; vy: number; r: number; mau: string }

/** Vài chùm tia nhỏ quanh một điểm; tổng số hạt không quá SO_HAT_TOI_DA. */
export function taoHatPhaoHoa(
  tam: Array<{ x: number; y: number }>,
  tong = SO_HAT_TOI_DA,
  rand: () => number = Math.random,
): Hat[] {
  const n = Math.min(tong, SO_HAT_TOI_DA)
  const hat: Hat[] = []
  for (let i = 0; i < n; i++) {
    const c = tam[i % tam.length]
    const goc = rand() * Math.PI * 2
    const toc = 60 + rand() * 120 // px / giây
    hat.push({
      x: c.x,
      y: c.y,
      vx: Math.cos(goc) * toc,
      vy: Math.sin(goc) * toc,
      r: 1.6 + rand() * 1.8,
      mau: MAU_HAT[i % MAU_HAT.length],
    })
  }
  return hat
}

type Props = {
  /** Ảnh thiệp thật khi đã vẽ xong; chưa có thì dùng thẻ kem. */
  anhUrl: string | null
  kho: KhoThiep
  /** Khung xem trước thật ở trang gửi: thiệp bay tới đó. */
  dich: RefObject<HTMLElement | null>
  onXong: () => void
}

/**
 * Hiệu ứng mở thiệp ~1,2 giây: bao lì xì đỏ viền vàng → nắp mở → thiệp trượt lên, phóng to vào
 * vị trí → vài tia pháo hoa vàng (canvas, ≤ 40 hạt). Chạm (hoặc Enter/Esc) để bỏ qua.
 * Chỉ dựng khi người dùng không chọn giảm chuyển động (nơi gọi quyết định).
 */
export function MoThiep({ anhUrl, kho, dich, onXong }: Props) {
  const goc = useRef<HTMLDivElement>(null)
  const nap = useRef<SVGSVGElement>(null)
  const the = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const xong = useRef(onXong)
  xong.current = onXong

  useEffect(() => {
    const timers: number[] = []
    let raf = 0
    let daXong = false
    const anims: Animation[] = []
    const chay = (el: Element | null, kf: Keyframe[], opt: KeyframeAnimationOptions) => {
      if (el && typeof (el as HTMLElement).animate === 'function') anims.push(el.animate(kf, opt))
    }

    goc.current?.focus({ preventScroll: true })

    // 0–150ms bao hiện; 150–450 nắp mở; 400–680 thiệp trượt lên
    chay(goc.current?.querySelector('.mt-bao') ?? null, [{ transform: 'scale(0.86)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], {
      duration: 180,
      easing: 'ease-out',
      fill: 'both',
    })
    chay(nap.current, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], {
      duration: 300,
      delay: 160,
      easing: 'ease-in-out',
      fill: 'forwards',
    })
    chay(the.current, [{ transform: 'translateY(0)' }, { transform: 'translateY(-96px)' }], {
      duration: 280,
      delay: 420,
      easing: 'ease-out',
      fill: 'forwards',
    })

    // 700–1050ms thiệp bay tới khung xem trước và phóng to
    timers.push(
      window.setTimeout(() => {
        const t = the.current
        if (!t) return
        t.style.zIndex = '5'
        const c = t.getBoundingClientRect()
        const d = dich.current?.getBoundingClientRect()
        const cx = d ? d.left + d.width / 2 : window.innerWidth / 2
        const cy = d ? d.top + Math.min(d.height, window.innerHeight * 0.5) / 2 : window.innerHeight * 0.4
        const s = d && c.width > 0 ? Math.min(4.5, Math.max(0.6, d.width / c.width)) : 1.6
        const dx = cx - (c.left + c.width / 2)
        const dy = cy - (c.top + c.height / 2)
        chay(
          t,
          [
            { transform: 'translateY(-96px) scale(1)' },
            { transform: `translate(0px,-96px) translate(${dx}px,${dy}px) scale(${s})` },
          ],
          { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
        )
      }, 700),
    )

    // 800–1200ms pháo hoa nhỏ quanh thiệp
    timers.push(
      window.setTimeout(() => {
        const cv = canvas.current
        const ctx = cv?.getContext?.('2d')
        if (!cv || !ctx) return
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        cv.width = Math.round(window.innerWidth * dpr)
        cv.height = Math.round(window.innerHeight * dpr)
        const d = dich.current?.getBoundingClientRect()
        const cx = d ? d.left + d.width / 2 : window.innerWidth / 2
        const cy = d ? d.top + Math.min(d.height, window.innerHeight * 0.5) / 2 : window.innerHeight * 0.4
        const w = d ? Math.min(d.width, window.innerWidth) / 2 : 120
        const hat = taoHatPhaoHoa([
          { x: cx - w * 0.9, y: cy - 40 },
          { x: cx + w * 0.9, y: cy - 70 },
          { x: cx, y: cy - 110 },
        ])
        const t0 = performance.now()
        const khung = (now: number) => {
          const t = (now - t0) / 1000
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
          const alpha = Math.max(0, 1 - t / 0.4)
          for (const h of hat) {
            const k = Math.exp(-t * 3)
            ctx.globalAlpha = alpha
            ctx.fillStyle = h.mau
            ctx.beginPath()
            ctx.arc(h.x + h.vx * (1 - k) / 3, h.y + h.vy * (1 - k) / 3 + 18 * t * t, h.r, 0, Math.PI * 2)
            ctx.fill()
          }
          if (alpha > 0) raf = requestAnimationFrame(khung)
        }
        raf = requestAnimationFrame(khung)
      }, 800),
    )

    // 1050ms mờ dần, 1200ms gỡ
    timers.push(
      window.setTimeout(() => {
        chay(goc.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' })
      }, THOI_GIAN_MO_THIEP_MS - 150),
    )
    timers.push(
      window.setTimeout(() => {
        daXong = true
        xong.current()
      }, THOI_GIAN_MO_THIEP_MS),
    )

    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      cancelAnimationFrame(raf)
      anims.forEach((a) => a.cancel())
      void daXong
    }
  }, [dich])

  function boQua() {
    xong.current()
  }
  function phim(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      e.preventDefault()
      boQua()
    }
  }

  const doc = kho === 'story'
  return (
    <div
      ref={goc}
      className="mt-lop"
      role="button"
      tabIndex={0}
      aria-label="Bỏ qua hiệu ứng mở thiệp"
      data-vung="mo-thiep"
      onClick={boQua}
      onKeyDown={phim}
    >
      <canvas ref={canvas} className="mt-phao" aria-hidden="true" />
      <div className="mt-bao" aria-hidden="true">
        <svg className="mt-lop-sau" viewBox="0 0 240 160" width="240" height="160">
          <rect x="3" y="20" width="234" height="137" rx="12" fill="#B8352A" stroke="#F5A332" strokeWidth="4" />
        </svg>
        <svg ref={nap} className="mt-nap" viewBox="0 0 240 160" width="240" height="160">
          <polygon
            points="3,20 237,20 120,100"
            fill="#E5483B"
            stroke="#F5A332"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="120" cy="82" r="11" fill="#F5A332" />
        </svg>
        <div ref={the} className={`mt-the${doc ? ' mt-the-doc' : ''}`}>
          {anhUrl ? <img src={anhUrl} alt="" draggable={false} /> : <span className="mt-the-trong" />}
        </div>
        <svg className="mt-truoc" viewBox="0 0 240 160" width="240" height="160">
          <polygon
            points="3,157 3,24 120,102 237,24 237,157"
            fill="#E5483B"
            stroke="#F5A332"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <p className="mt-bo-qua">Chạm để bỏ qua</p>
    </div>
  )
}
