/**
 * Đọc data/tuoi-2027.json — nguồn sự thật duy nhất cho tử vi (AGENTS.md).
 */
import raw from '../../data/tuoi-2027.json' with { type: 'json' }
import type { RigId } from './rig'

export type NguHanh = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'

export type NguonMot = {
  ten: string
  link: string
  ngay_truy_cap?: string
}

export type MucDoSao = 'tot' | 'trung_binh' | 'xau'
export type NhanMucDo = 'Tốt' | 'Trung bình' | 'Xấu'

export type SaoInfo = {
  muc_do: MucDoSao
  nhan: NhanMucDo
  giai_thich: string
}

export type LaGiMuc = {
  tieu_de: string
  noi_dung: string
  nguon?: NguonMot
}

export type NapAmDong = {
  stt: number
  can_chi: string
  nam_sinh: number[]
  nap_am: string
  nghia: string
  hanh: NguHanh
}

export type TamTaiNhom = {
  members: RigId[]
  nam_chi: string[]
  nam: number[]
}

export type Tuoi2027Data = {
  phien_ban: string
  mau: boolean
  nam_xem: number
  can_chi_nam: string
  menh_nam: {
    ten: string
    nghia?: string
    hanh: NguHanh
    nguon: NguonMot
    nguon_doi_chieu?: NguonMot[]
    ghi_chu?: string
  }
  tet: { nguon: NguonMot; nguon_doi_chieu?: NguonMot[] }
  sao_chieu_menh: {
    bang_nam: Record<string, string>
    bang_nu: Record<string, string>
    sao: Record<string, SaoInfo>
    khac_biet_nguon?: string
    nguon: NguonMot
    nguon_doi_chieu?: NguonMot[]
  }
  thai_tue_2027: {
    pho_bien: RigId[]
    vtc_them: RigId[]
    quan_he: Partial<Record<RigId, string>>
    khac_biet_nguon?: string
    nguon_pho_bien: NguonMot[]
    nguon_vtc: NguonMot
  }
  tam_tai: {
    nhom: TamTaiNhom[]
    nguon: NguonMot
    nguon_doi_chieu?: NguonMot[]
    khac_biet_nguon?: string
  }
  quan_he_mui: {
    nhi_hop: RigId[]
    tam_hop: RigId[]
    xung: RigId[]
    hai: RigId[]
    nguon: NguonMot
    nguon_doi_chieu?: NguonMot[]
  }
  quan_he_12_con_giap: {
    ghi_chu: string
    nhi_hop: { nguon_ghi_chu: string }
    xung: { nguon: NguonMot }
    hai: { nguon: NguonMot }
  }
  nap_am_60: {
    bang: NapAmDong[]
    nguon: NguonMot
    nguon_doi_chieu?: NguonMot[]
  }
  mau_hop: {
    theo_hanh: Record<
      NguHanh,
      { ban_menh: string[]; tuong_sinh: string[]; han_che: string[] }
    >
    ma_mau_hien_thi: Record<string, string>
    /** Ngoại lệ chỉ cho màu nhấn trên thiệp (hiện tại: hành Kim dùng sắc kim loại). */
    bang_mau_thiep?: Partial<Record<NguHanh, { ban_menh: string[]; ket_hop: string[]; ghi_chu: string }>>
    nguon: NguonMot[]
    nguon_doi_chieu?: NguonMot[]
    khac_biet_nguon?: string
  }
  ngu_hanh_dia_chi: {
    theo_hanh: Record<NguHanh, RigId[]>
    nguon: NguonMot[]
  }
  la_gi: Record<string, LaGiMuc>
}

export const tuoiData = raw as Tuoi2027Data

/** true nếu còn dữ liệu mẫu — không được lên mạng. */
export function isDuLieuMau(): boolean {
  return tuoiData.mau === true
}
