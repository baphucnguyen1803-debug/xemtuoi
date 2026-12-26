import { siteUrl } from './duong-dan'

/** Link chia sẻ thiệp có UTM (SPEC mục 9). */
export function urlChiaSeThiep(): string {
  return `${siteUrl()}/?utm_source=thiep&utm_medium=share`
}

export function textChiaSeThiep(): string {
  return `Làm thiệp Tết con giáp tặng người thân: ${urlChiaSeThiep()}`
}

/** Lời kèm khi chia sẻ ảnh hồ sơ tuổi. */
export function textChiaSeAnhTuoi(): string {
  return `Hồ sơ tuổi 2027 của tôi. Xem tuổi của bạn tại: ${siteUrl()}`
}

/** Lời kèm khi gửi sticker hoặc ảnh lộc. */
export function textChiaSeVuiTet(duong: 'sticker' | 'rut-loc'): string {
  const loi = duong === 'sticker' ? 'Sticker con giáp ngày Tết, lấy tại' : 'Lộc Tết hôm nay của tôi. Rút lộc của bạn tại'
  return `${loi}: ${siteUrl()}/${duong}`
}

export function isInAppBrowser(ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): boolean {
  return /FBAN|FBAV|FB_IAB|Messenger|Zalo|ZALO|Line\//i.test(ua)
}

/** iPhone/iPad Safari (không in-app) — ưu tiên share để Lưu hình ảnh. */
export function isIosSafari(
  ua = typeof navigator !== 'undefined' ? navigator.userAgent : '',
): boolean {
  if (isInAppBrowser(ua)) return false
  const iOS = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in (globalThis as object))
  return iOS
}

export function isNotAllowedError(e: unknown): boolean {
  return (
    (e instanceof DOMException && e.name === 'NotAllowedError') ||
    (typeof e === 'object' &&
      e !== null &&
      'name' in e &&
      (e as { name: string }).name === 'NotAllowedError')
  )
}

export function isAbortError(e: unknown): boolean {
  return (
    (e instanceof DOMException && e.name === 'AbortError') ||
    (typeof e === 'object' &&
      e !== null &&
      'name' in e &&
      (e as { name: string }).name === 'AbortError')
  )
}

export async function shareThiepFile(file: File): Promise<'shared' | 'unsupported'> {
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: 'Thiệp Tết Đinh Mùi 2027',
      text: textChiaSeThiep(),
    })
    return 'shared'
  }
  return 'unsupported'
}
