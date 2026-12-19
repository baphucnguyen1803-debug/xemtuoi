/**
 * Link kênh.
 * fanpage bắt buộc là URL https. playlist để trống thì không hiện nút.
 */
export const LIEN_KET: {
  fanpage: string
  playlist12ConGiap: string
  domainThiep: string
} = {
  fanpage: 'https://www.facebook.com/profile.php?id=100076225200656',
  playlist12ConGiap: '',
  domainThiep: 'tuoi.tripleb.blog',
}

export type LienKetKey = keyof typeof LIEN_KET

export function laUrlHttps(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:'
  } catch {
    return false
  }
}

export function lienKetConThieu(): Array<'fanpage'> {
  return laUrlHttps(LIEN_KET.fanpage) ? [] : ['fanpage']
}
