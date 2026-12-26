import { useCallback, useEffect, useRef, useState } from 'react'
import { isAbortError, isInAppBrowser, isIosSafari, isNotAllowedError } from './chia-se'

type Opts = {
  /** Tên file tải về, ví dụ "thiep-tet-2027.jpg". */
  tenFile: string
  /** Tiêu đề khi mở bảng chia sẻ của điện thoại. */
  tieuDe: string
  /** Lời kèm khi chia sẻ. */
  vanBan: string
  /** Kiểu ảnh; sticker nền trong dùng PNG. */
  kieu?: 'image/jpeg' | 'image/png'
}

/**
 * Tải / chia sẻ một ảnh đã vẽ sẵn. Dùng chung cho Gửi thiệp, Ảnh hồ sơ tuổi, Sticker và Rút lộc:
 * iPhone/iPad Safari mở bảng chia sẻ (có "Lưu hình ảnh"); Android và máy tính tải file;
 * trình duyệt trong Zalo/Facebook không tải được nên nhắc nhấn giữ ảnh → Lưu ảnh.
 */
export function useTaiAnhVe({ tenFile, tieuDe, vanBan, kieu = 'image/jpeg' }: Opts) {
  const fileRef = useRef<File | null>(null)
  const blobUrlRef = useRef<string | null>(null)
  const taiRef = useRef<HTMLAnchorElement>(null)
  const [loi, setLoi] = useState('')
  const [toast, setToast] = useState('')
  const [huongDanLuu, setHuongDanLuu] = useState(false)
  const inApp = isInAppBrowser()
  const iosSafari = isIosSafari()

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(t)
  }, [toast])

  /** Gọi khi ảnh vẽ xong (blob + object URL) hoặc null khi bắt đầu vẽ lại. */
  const datAnh = useCallback((blob: Blob | null, url: string | null) => {
    fileRef.current = blob ? new File([blob], tenFile, { type: kieu }) : null
    blobUrlRef.current = url
  }, [tenFile, kieu])

  function taiFileSan() {
    const a = taiRef.current
    const url = blobUrlRef.current
    if (!a || !url) return
    a.href = url
    a.download = tenFile
    a.click()
  }

  function taiKhiKhongShareDuoc() {
    taiFileSan()
    setToast('Đã tải ảnh, gửi qua Zalo/Messenger nhé')
  }

  function baoKhongShareDuoc(e: unknown) {
    if (isAbortError(e)) return
    if (isNotAllowedError(e)) {
      setHuongDanLuu(true)
      setLoi('Nhấn giữ ảnh → Lưu ảnh')
      return
    }
    // Không hiện message gốc của trình duyệt (thường tiếng Anh).
    taiKhiKhongShareDuoc()
  }

  function coTheShareFile(file: File): boolean {
    return typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }) === true
  }

  function moShare(file: File) {
    const dangShare = navigator.share({ files: [file], title: tieuDe, text: vanBan })
    void dangShare.catch(baoKhongShareDuoc)
  }

  /** Chia sẻ: navigator.share là lệnh async đầu tiên khi máy share được file. */
  function chiaSe() {
    const file = fileRef.current
    if (!file) return
    if (!coTheShareFile(file)) {
      taiKhiKhongShareDuoc()
      return
    }
    moShare(file)
  }

  /** Tải ảnh: Android/desktop tải file; chỉ iPhone/iPad Safari mở share sheet. */
  function taiAnhVe() {
    const file = fileRef.current
    if (!file) return
    if (iosSafari && coTheShareFile(file)) {
      moShare(file)
      return
    }
    if (iosSafari) {
      setHuongDanLuu(true)
      setLoi('Nhấn giữ ảnh → Lưu ảnh')
      return
    }
    taiFileSan()
  }

  return { taiRef, loi, setLoi, toast, setToast, huongDanLuu, inApp, iosSafari, datAnh, chiaSe, taiAnhVe }
}
