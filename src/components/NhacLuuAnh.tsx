/**
 * Lời nhắc dưới nút tải, nằm trong hộp kem cho dễ đọc.
 * Trong Zalo/Facebook: cách lưu khi nút tải bị chặn. Safari iPhone: chọn mục nào trong bảng chia sẻ.
 */
export function NhacLuuAnh({ inApp, iosSafari }: { inApp: boolean; iosSafari: boolean }) {
  if (!inApp && !iosSafari) return null
  return (
    <p className="nhac-luu">
      {inApp ? 'Nếu không tải được: nhấn giữ ảnh → Lưu ảnh' : 'Mẹo: trong bảng chia sẻ, chọn Lưu hình ảnh.'}
    </p>
  )
}
