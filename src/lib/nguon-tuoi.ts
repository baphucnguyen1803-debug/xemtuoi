import raw from '../../data/tuoi-2027.json' with { type: 'json' }

export type NguonMot = {
  ten: string
  link: string
  ngay_truy_cap?: string
}

type TuoiData = {
  sao_chieu_menh: { nguon: NguonMot }
  thai_tue_2027: {
    nguon_pho_bien: NguonMot[]
    nguon_vtc: NguonMot
  }
  tam_tai: { nguon: NguonMot }
}

const data = raw as TuoiData

export type MucNguon = 'sao_chieu_menh' | 'thai_tue' | 'tam_tai'

export function layNguon(muc: MucNguon): NguonMot[] {
  if (muc === 'sao_chieu_menh') return [data.sao_chieu_menh.nguon]
  if (muc === 'tam_tai') return [data.tam_tai.nguon]
  return [...data.thai_tue_2027.nguon_pho_bien, data.thai_tue_2027.nguon_vtc]
}
