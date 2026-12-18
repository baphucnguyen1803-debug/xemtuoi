import { tuoiData, type LaGiMuc, type NguonMot } from './tuoi-data'

export type { NguonMot }

export type MucNguon =
  | 'sao_chieu_menh'
  | 'thai_tue'
  | 'tam_tai'
  | 'mau_hop'
  | 'menh_nap_am'
  | 'am_lich'

export type NguonGoi = {
  chinh: NguonMot[]
  doiChieu: NguonMot[]
  khacBiet?: string
}

function asList(n: NguonMot | NguonMot[] | undefined): NguonMot[] {
  if (!n) return []
  return Array.isArray(n) ? n : [n]
}

export function layNguonGoi(muc: MucNguon): NguonGoi {
  if (muc === 'sao_chieu_menh') {
    return {
      chinh: [tuoiData.sao_chieu_menh.nguon],
      doiChieu: asList(tuoiData.sao_chieu_menh.nguon_doi_chieu),
      khacBiet: tuoiData.sao_chieu_menh.khac_biet_nguon,
    }
  }
  if (muc === 'thai_tue') {
    return {
      chinh: [
        ...tuoiData.thai_tue_2027.nguon_pho_bien,
        tuoiData.thai_tue_2027.nguon_vtc,
      ],
      doiChieu: [],
      khacBiet: tuoiData.thai_tue_2027.khac_biet_nguon,
    }
  }
  if (muc === 'tam_tai') {
    return {
      chinh: [tuoiData.tam_tai.nguon],
      doiChieu: asList(tuoiData.tam_tai.nguon_doi_chieu),
      khacBiet: tuoiData.tam_tai.khac_biet_nguon,
    }
  }
  if (muc === 'mau_hop') {
    return {
      chinh: tuoiData.mau_hop.nguon,
      doiChieu: asList(tuoiData.mau_hop.nguon_doi_chieu),
      khacBiet: tuoiData.mau_hop.khac_biet_nguon,
    }
  }
  if (muc === 'menh_nap_am') {
    return {
      chinh: [tuoiData.nap_am_60.nguon],
      doiChieu: asList(tuoiData.nap_am_60.nguon_doi_chieu),
    }
  }
  return {
    chinh: [tuoiData.tet.nguon],
    doiChieu: asList(tuoiData.tet.nguon_doi_chieu),
  }
}

/** Gộp nguồn chính + đối chiếu (tương thích test cũ). */
export function layNguon(muc: MucNguon): NguonMot[] {
  const g = layNguonGoi(muc)
  return [...g.chinh, ...g.doiChieu]
}

export type MucLaGi = keyof typeof tuoiData.la_gi

export function layLaGi(muc: MucLaGi): LaGiMuc {
  const item = tuoiData.la_gi[muc]
  if (!item) {
    throw new Error(`Thiếu la_gi.${String(muc)} trong data/tuoi-2027.json`)
  }
  return item
}

/** @deprecated dùng layLaGi — giữ alias cho chỗ gọi cũ */
export type MucGiaiThich = 'sao_chieu_menh' | 'thai_tue' | 'tam_tai'

export function layGiaiThich(muc: MucGiaiThich): string {
  return layLaGi(muc).noi_dung
}

/** Đổi YYYY-MM-DD → DD/MM/YYYY */
export function dinhDangNgayTruyCap(iso?: string): string {
  if (!iso) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return iso
  return `${m[3]}/${m[2]}/${m[1]}`
}
