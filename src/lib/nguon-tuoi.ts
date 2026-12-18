import raw from '../../data/tuoi-2027.json' with { type: 'json' }

export type NguonMot = {
  ten: string
  link: string
  ngay_truy_cap?: string
}

type TuoiData = {
  sao_chieu_menh: { nguon: NguonMot; giai_thich?: string }
  thai_tue_2027: {
    nguon_pho_bien: NguonMot[]
    nguon_vtc: NguonMot
    giai_thich?: string
  }
  tam_tai: { nguon: NguonMot; giai_thich?: string }
  mau_hop: { nguon: NguonMot[] }
  menh_nam: { nguon: NguonMot }
  tet: { nguon: NguonMot }
}

const data = raw as TuoiData

export type MucNguon =
  | 'sao_chieu_menh'
  | 'thai_tue'
  | 'tam_tai'
  | 'mau_hop'
  | 'menh_nap_am'
  | 'am_lich'

export function layNguon(muc: MucNguon): NguonMot[] {
  if (muc === 'sao_chieu_menh') return [data.sao_chieu_menh.nguon]
  if (muc === 'tam_tai') return [data.tam_tai.nguon]
  if (muc === 'mau_hop') return data.mau_hop.nguon
  if (muc === 'menh_nap_am') return [data.menh_nam.nguon]
  if (muc === 'am_lich') return [data.tet.nguon]
  return [...data.thai_tue_2027.nguon_pho_bien, data.thai_tue_2027.nguon_vtc]
}

export type MucGiaiThich = 'sao_chieu_menh' | 'thai_tue' | 'tam_tai'

export function layGiaiThich(muc: MucGiaiThich): string {
  if (muc === 'sao_chieu_menh') {
    return (
      data.sao_chieu_menh.giai_thich ??
      'MẪU — Sao chiếu mệnh theo quan niệm dân gian.'
    )
  }
  if (muc === 'thai_tue') {
    return (
      data.thai_tue_2027.giai_thich ??
      'MẪU — Thái Tuế theo quan niệm dân gian.'
    )
  }
  return (
    data.tam_tai.giai_thich ?? 'MẪU — Tam Tai theo quan niệm dân gian.'
  )
}
