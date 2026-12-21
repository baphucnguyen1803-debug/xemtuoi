/** Map tên màu → mã hex từ mau_hop.ma_mau_hien_thi trong data. */

import { tuoiData } from './tuoi-data'

export function hexMau(ten: string): string {
  return tuoiData.mau_hop.ma_mau_hien_thi[ten] ?? '#8FD0F2'
}

/** Ô trắng / sáng cần viền xám để nhìn rõ trên nền cream. */
export function canVienXam(hex: string): boolean {
  const h = hex.toUpperCase()
  return h === '#FFFFFF' || h === '#F5F5F5' || h === '#FAFAFA' || h === '#C0C0C0' || h === '#C9CED6'
}
