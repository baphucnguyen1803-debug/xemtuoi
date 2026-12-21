import raw from '../../data/cau-chuc.json' with { type: 'json' }
import rawGiong from '../../data/cau-chuc-giong.json' with { type: 'json' }
import type { RigId } from './rig'

export type GiongVan = 'am-ap' | 'trang-trong' | 'vui-ve'

export const GIONG_VAN: Array<{ id: GiongVan; ten: string }> = [
  { id: 'am-ap', ten: 'Ấm áp' },
  { id: 'trang-trong', ten: 'Trang trọng' },
  { id: 'vui-ve', ten: 'Vui vẻ' },
]

export const GIONG_MAC_DINH: GiongVan = 'am-ap'

export type CauChuc = {
  id: string
  nhom: string
  danh_cho: string
  giong: GiongVan
  chu_de: string[]
  noi_dung: string
}

export type CauTheoConGiap = {
  id: string
  con_giap: string
  chu_de: string[]
  noi_dung: string
}

export type CauDoi = {
  id: string
  ve_1: string
  ve_2: string
}

export type CauChucData = {
  nhom: Array<{ id: string; ten: string }>
  danh_cho: Record<string, string>
  cau_chuc: CauChuc[]
  theo_con_giap: CauTheoConGiap[]
  cau_doi: CauDoi[]
}

type CauChucCu = Omit<CauChuc, 'giong'>
type CauChucMoi = Omit<CauChuc, 'chu_de'>

const goc = raw as unknown as Omit<CauChucData, 'cau_chuc'> & { cau_chuc: CauChucCu[] }
const moi = (rawGiong as unknown as { cau_chuc: CauChucMoi[] }).cau_chuc

/**
 * Thư viện câu chúc = bộ cũ (data/cau-chuc.json, coi là giọng "ấm áp")
 * + bộ theo giọng văn (data/cau-chuc-giong.json). Hai file giữ nguyên, chỉ gộp khi đọc.
 */
export const cauChucData: CauChucData = {
  ...goc,
  cau_chuc: [
    ...goc.cau_chuc.map((c) => ({ ...c, giong: GIONG_MAC_DINH })),
    ...moi.map((c) => ({ ...c, chu_de: [] as string[] })),
  ],
}

export function cauChucTheoConGiap(rigId: RigId): CauTheoConGiap | undefined {
  return cauChucData.theo_con_giap.find((c) => c.id === rigId)
}

export function locCauChuc(opts: {
  nhomId?: string
  danhCho?: string
  giong?: GiongVan
}): CauChuc[] {
  return cauChucData.cau_chuc.filter((c) => {
    if (opts.giong && c.giong !== opts.giong) return false
    if (opts.nhomId && c.nhom !== opts.nhomId) return false
    if (opts.danhCho && opts.danhCho !== 'tat-ca' && c.danh_cho !== opts.danhCho) {
      return false
    }
    return true
  })
}
