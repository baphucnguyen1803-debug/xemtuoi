import type { ReactNode } from 'react'

/**
 * Khung ánh nhũ vàng chạy chéo qua ảnh xem trước. Chỉ là lớp CSS phủ lên ảnh trên màn hình;
 * ảnh tải về vẽ riêng bằng canvas nên không có lớp này.
 */
export function NhuAnh({
  children,
  rong,
  tiLe,
}: {
  children: ReactNode
  rong?: boolean
  /** Tỉ lệ khung hình (CSS aspect-ratio), ví dụ "1080 / 1920"; dùng khi khung có chiều cao cố định. */
  tiLe?: string
}) {
  return (
    <span className={`nhu${rong ? ' nhu-rong' : ''}`} style={tiLe ? { aspectRatio: tiLe } : undefined}>
      {children}
    </span>
  )
}
