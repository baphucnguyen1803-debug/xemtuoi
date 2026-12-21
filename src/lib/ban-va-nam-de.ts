/**
 * "Bạn và năm Dê": quan hệ của một con giáp với năm Mùi 2027, viết bằng lời đời thường.
 * Dữ liệu gốc đọc từ quan_he_mui + thai_tue_2027 (qua quan-he-mui.ts, thai-tue.ts).
 * Mọi tuổi dùng chung khuôn câu: "<Chủ thể> <quan hệ> — <kết luận ngắn>."
 */

import { CON_GIAP_TEN, type RigId } from './rig'
import { quanHeVoiMui, type LoaiQuanHe } from './quan-he-mui'
import { danhGiaThaiTue2027 } from './thai-tue'
import type { MucLaGi } from './nguon-tuoi'

export type NhanDoiThuong = 'Tốt' | 'Trung bình' | 'Lưu ý'

export type KieuHinh = 'cung-nam' | 'tam-hop' | 'nhi-hop' | 'doi-dien' | 'lech-nhip' | 'thai-tue' | 'binh-thuong'

export type QuanHeDoiThuong = {
  loai: LoaiQuanHe | 'thai_tue'
  kieuHinh: KieuHinh
  /** Tên ngắn của thẻ. */
  tieuDe: string
  /** Một câu đời thường, đã gồm kết luận ngắn. */
  cau: string
  /** Câu phụ khi tuổi còn được nhắc ở Thái Tuế; rỗng nếu không có. */
  cauPhu: string
  nhan: NhanDoiThuong
  /** Thuật ngữ gốc để mở bằng nút "Định nghĩa". */
  thuatNgu: MucLaGi[]
}

/** "Bạn" hoặc "Tuổi Dần". */
export function chuThe(rigId: RigId, ngoi: 'ban' | 'tuoi'): string {
  return ngoi === 'ban' ? 'Bạn' : `Tuổi ${CON_GIAP_TEN[rigId]}`
}

export function quanHeDoiThuong(rigId: RigId, ngoi: 'ban' | 'tuoi' = 'ban'): QuanHeDoiThuong {
  const s = chuThe(rigId, ngoi)
  const st = ngoi === 'ban' ? 'bạn' : s
  const thai = danhGiaThaiTue2027(rigId)
  const loai = quanHeVoiMui(rigId)
  const phuThaiTue =
    thai.phamPhoBien && loai !== 'ban_than'
      ? `Ngoài ra, ${st} cũng được nhiều trang nhắc khi nói về Thái Tuế.`
      : ''
  const thuatThaiTue: MucLaGi[] = phuThaiTue ? ['thai_tue'] : []

  switch (loai) {
    case 'tam_hop':
      return {
        loai,
        kieuHinh: 'tam-hop',
        tieuDe: 'Hội bạn thân',
        cau: `${s} cùng “hội bạn thân” với năm Dê — Hợp.`,
        cauPhu: phuThaiTue,
        nhan: 'Tốt',
        thuatNgu: ['tam_hop', ...thuatThaiTue],
      }
    case 'nhi_hop':
      return {
        loai,
        kieuHinh: 'nhi-hop',
        tieuDe: 'Cặp đôi hợp nhau',
        cau: `${s} và năm Dê là cặp đôi hợp nhau — Hợp.`,
        cauPhu: phuThaiTue,
        nhan: 'Tốt',
        thuatNgu: ['nhi_hop', ...thuatThaiTue],
      }
    case 'xung':
      return {
        loai,
        kieuHinh: 'doi-dien',
        tieuDe: 'Hai tuổi đối nhau',
        cau: `${s} và năm Dê đối nhau trên vòng 12 con giáp — Nên nhẹ nhàng.`,
        cauPhu: phuThaiTue,
        nhan: 'Lưu ý',
        thuatNgu: ['xung', ...thuatThaiTue],
      }
    case 'hai':
      return {
        loai,
        kieuHinh: 'lech-nhip',
        tieuDe: 'Dễ lệch nhịp',
        cau: `${s} và năm Dê dễ lệch nhịp với nhau — Nên chậm lại một chút.`,
        cauPhu: phuThaiTue,
        nhan: 'Lưu ý',
        thuatNgu: ['hai', ...thuatThaiTue],
      }
    case 'ban_than':
      return {
        loai,
        kieuHinh: 'cung-nam',
        tieuDe: 'Năm tuổi của bạn',
        cau: `${s} cùng tuổi với năm Dê — Gọi là năm tuổi.`,
        cauPhu: '',
        nhan: 'Lưu ý',
        thuatNgu: ['thai_tue'],
      }
    default:
      break
  }

  if (thai.phamPhoBien) {
    return {
      loai: 'thai_tue',
      kieuHinh: 'thai-tue',
      tieuDe: 'Được nhắc ở Thái Tuế',
      cau: `${s} được nhiều trang nhắc khi nói về Thái Tuế — Nên cẩn trọng.`,
      cauPhu: '',
      nhan: 'Lưu ý',
      thuatNgu: ['thai_tue'],
    }
  }
  if (thai.phamTheoVtc) {
    return {
      loai: 'thai_tue',
      kieuHinh: 'thai-tue',
      tieuDe: 'Các trang chưa thống nhất',
      cau: `Các trang chưa thống nhất việc nhắc ${st} ở Thái Tuế — Trung bình.`,
      cauPhu: '',
      nhan: 'Trung bình',
      thuatNgu: ['thai_tue'],
    }
  }
  return {
    loai: 'khac',
    kieuHinh: 'binh-thuong',
    tieuDe: 'Bình thường',
    cau: `${s} và năm Dê không có quan hệ đặc biệt — Bình thường.`,
    cauPhu: '',
    nhan: 'Trung bình',
    thuatNgu: [],
  }
}
