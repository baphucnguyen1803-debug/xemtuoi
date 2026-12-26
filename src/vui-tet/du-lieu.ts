/** Dữ liệu cho sticker, rút lộc, xông đất và lịch Tết: chỉ đọc từ data/vui-tet.json và data/tet-2027.json. */
import vuiRaw from '../../data/vui-tet.json' with { type: 'json' }
import tetRaw from '../../data/tet-2027.json' with { type: 'json' }
import type { ConGiapPose } from '../lib/con-giap-anh'
import type { NguonMot } from '../lib/tuoi-data'

export type NgayTet = {
  /** Ngày âm lịch tháng Giêng, 1–15. */
  am: number
  /** Ngày dương lịch YYYY-MM-DD. */
  duong: string
  can_chi: string
  hoang_dao: boolean
  sao: string
  gio: string[]
  hy_than: string
  tai_than: string
  /** Tam Nương hoặc Nguyệt Kỵ. */
  kieng?: string
}

type VuiTet = {
  sticker: { cau: string[]; cau_con_giap: string; cau_theo_dang: Record<ConGiapPose, string> }
  loc: Array<{ ten: string; cau: string }>
}
type Tet2027 = {
  lich: { ngay: NgayTet[]; nguon: NguonMot[] }
  xong_dat: { khac_biet_nguon: string; tranh_moi_nha: Record<string, string>; nguon: NguonMot[] }
}

export const vuiTet = vuiRaw as VuiTet
export const tet2027 = tetRaw as Tet2027
