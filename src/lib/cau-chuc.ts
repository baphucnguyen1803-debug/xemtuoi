import raw from '../../data/cau-chuc.json' with { type: 'json' }
import type { RigId } from './rig'

export type CauChuc = {
  id: string
  nhom: string
  danh_cho: string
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

export const cauChucData = raw as CauChucData

/** Map tạm: id trong file câu chúc → RIG_IDS (chỉ dùng để đọc, không sửa file). */
const LEGACY_ID: Record<string, RigId> = {
  ty: 'tys',
  ti: 'tyr',
}

export function cauChucTheoConGiap(rigId: RigId): CauTheoConGiap | undefined {
  const direct = cauChucData.theo_con_giap.find((c) => c.id === rigId)
  if (direct) return direct
  const legacy = Object.entries(LEGACY_ID).find(([, v]) => v === rigId)?.[0]
  if (!legacy) return undefined
  return cauChucData.theo_con_giap.find((c) => c.id === legacy)
}

export function locCauChuc(opts: {
  nhomId?: string
  danhCho?: string
}): CauChuc[] {
  return cauChucData.cau_chuc.filter((c) => {
    if (opts.nhomId && c.nhom !== opts.nhomId) return false
    if (opts.danhCho && opts.danhCho !== 'tat-ca' && c.danh_cho !== opts.danhCho) return false
    return true
  })
}
