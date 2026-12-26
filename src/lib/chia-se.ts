import { siteUrl } from './duong-dan'

/** Khách tới từ đâu: mỗi loại ảnh hoặc link khách gửi đi có một nguồn riêng, để GA đếm loại nào kéo thêm người. */
export type NguonChiaSe = 'thiep' | 'anh_tuoi' | 'sticker' | 'loc' | 'xong_dat' | 'lich_tet' | 'link_web'

/**
 * Link khách gửi đi: 3 tham số utm cố định, không có gì về người gửi.
 * giap: con giáp của trang đang xem, để người nhận mở ra thấy đúng trang đó.
 */
export function linkChiaSe(nguon: NguonChiaSe, duong = '', giap?: string): string {
  return `${siteUrl()}/${duong}?${giap ? `giap=${giap}&` : ''}utm_source=${nguon}&utm_medium=share&utm_campaign=tet2027`
}

/** Link chia sẻ thiệp có UTM (SPEC mục 9). */
export function urlChiaSeThiep(): string {
  return linkChiaSe('thiep')
}

export function textChiaSeThiep(): string {
  return `Làm thiệp Tết con giáp tặng người thân: ${urlChiaSeThiep()}`
}

/** Lời kèm khi chia sẻ ảnh hồ sơ tuổi. */
export function textChiaSeAnhTuoi(): string {
  return `Hồ sơ tuổi 2027 của tôi. Xem tuổi của bạn tại: ${linkChiaSe('anh_tuoi')}`
}

/** Lời kèm khi gửi sticker hoặc ảnh lộc. */
export function textChiaSeVuiTet(duong: 'sticker' | 'rut-loc'): string {
  const loi = duong === 'sticker' ? 'Sticker con giáp ngày Tết, lấy tại' : 'Lộc Tết hôm nay của tôi. Rút lộc của bạn tại'
  return `${loi}: ${linkChiaSe(duong === 'sticker' ? 'sticker' : 'loc', duong)}`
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
