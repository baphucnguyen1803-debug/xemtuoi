/**
 * Link kênh. Giá trị "#" là tạm — build bản lên mạng phải báo lỗi (xem scripts/check-lien-ket.mjs).
 * Điền URL thật trước khi deploy.
 */
export const LIEN_KET: {
  fanpage: string
  baoSaiMessenger: string
  playlist12ConGiap: string
  domainThiep: string
} = {
  fanpage: '#',
  baoSaiMessenger: '#',
  playlist12ConGiap: '#',
  domainThiep: 'tuoi.tripleb.blog',
}

export type LienKetKey = keyof typeof LIEN_KET

export function lienKetConThieu(): Array<'fanpage' | 'baoSaiMessenger' | 'playlist12ConGiap'> {
  const keys = ['fanpage', 'baoSaiMessenger', 'playlist12ConGiap'] as const
  return keys.filter((key) => {
    const value = LIEN_KET[key]
    return value === '#' || value.trim() === ''
  })
}
