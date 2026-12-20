import { useEffect, useRef, useState } from 'react'
import { urlThiepMau } from '../lib/con-giap-anh'

export const THIEP_MAU_TRANG_DAU = [
  { src: 'bao-li-xi-dan.jpg', alt: 'Thiệp mẫu Bao lì xì, tuổi Dần, gửi Bố mẹ' },
  { src: 'troi-xanh-mai-vang-mui.jpg', alt: 'Thiệp mẫu Trời xanh mai vàng, tuổi Mùi, gửi Bố mẹ' },
  { src: 'tem-thu-hoi.jpg', alt: 'Thiệp mẫu Tem thư, tuổi Hợi, gửi Bố mẹ' },
] as const

function giamChuyenDong(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Ba thiệp mẫu: tự chuyển 4 giây, vuốt được, có chấm vị trí. */
export function KhoeThiepMau() {
  const [viTri, setViTri] = useState(0)
  const chamX = useRef<number | null>(null)
  const tong = THIEP_MAU_TRANG_DAU.length

  useEffect(() => {
    if (giamChuyenDong()) return
    const id = window.setInterval(() => {
      setViTri((i) => (i + 1) % tong)
    }, 4000)
    return () => window.clearInterval(id)
  }, [tong])

  function ketThucVuot(x: number) {
    const batDau = chamX.current
    chamX.current = null
    if (batDau == null) return
    const lech = x - batDau
    if (lech <= -40) setViTri((i) => (i + 1) % tong)
    else if (lech >= 40) setViTri((i) => (i - 1 + tong) % tong)
  }

  return (
    <div style={{ marginTop: 12 }}>
      <div
        aria-roledescription="carousel"
        aria-label="Thiệp mẫu"
        onTouchStart={(e) => {
          chamX.current = e.changedTouches[0]?.clientX ?? null
        }}
        onTouchEnd={(e) => ketThucVuot(e.changedTouches[0]?.clientX ?? 0)}
        style={{ overflow: 'hidden', borderRadius: 12 }}
      >
        <div
          style={{
            display: 'flex',
            transform: `translateX(-${viTri * 100}%)`,
            transition: giamChuyenDong() ? 'none' : 'transform 240ms ease',
          }}
        >
          {THIEP_MAU_TRANG_DAU.map((anh) => (
            <img
              key={anh.src}
              src={urlThiepMau(anh.src)}
              alt={anh.alt}
              width={1080}
              height={1920}
              draggable={false}
              style={{
                width: '100%',
                flex: '0 0 100%',
                height: 'auto',
                maxHeight: '48vh',
                objectFit: 'contain',
                display: 'block',
                background: 'var(--cream)',
              }}
            />
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 8 }}>
        {THIEP_MAU_TRANG_DAU.map((anh, i) => (
          <button
            key={anh.src}
            type="button"
            aria-label={`Xem thiệp mẫu ${i + 1}`}
            aria-current={i === viTri ? 'true' : undefined}
            onClick={() => setViTri(i)}
            style={{
              width: 12,
              height: 12,
              minWidth: 12,
              minHeight: 12,
              padding: 0,
              borderRadius: 99,
              border: '2px solid var(--navy)',
              background: i === viTri ? 'var(--navy)' : 'var(--white)',
              cursor: 'pointer',
            }}
          />
        ))}
      </div>
    </div>
  )
}
