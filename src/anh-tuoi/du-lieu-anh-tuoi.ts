/**
 * Gom mọi phân tích về tuổi vào một object để vẽ "Ảnh hồ sơ tuổi 2027".
 * Hàm thuần: chỉ đọc data/tuoi-2027.json qua các lib sẵn có, không tự đặt thêm kết luận.
 * Tên người dùng chỉ đi thẳng vào canvas: không lưu, không gửi, không đưa lên URL.
 */
import { canChiNam, rigIdFromLunarYear, tuoiMu } from '../lib/amlich'
import { mauHopTheoNamAm, type NguHanh } from '../lib/menh-mau'
import { tuoiTheoQuanHe } from '../lib/quan-he-dia-chi'
import { CON_GIAP_TEN, type RigId } from '../lib/rig'
import { saoChieuMenh, TEN_GIOI, type GioiTinh } from '../lib/sao-chieu-menh'
import { danhGiaTamTai } from '../lib/tam-tai'
import { danhGiaThaiTue2027 } from '../lib/thai-tue'
import { tuoiData } from '../lib/tuoi-data'

export type MucAnh = 'tot' | 'trung_binh' | 'luu_y'

/** Rút gọn từ sao_chieu_menh.sao[].giai_thich, mỗi câu tối đa 48 ký tự để vừa ô. */
export const SAO_NGAN: Record<string, string> = {
  'La Hầu': 'Nên giữ lời nói, cẩn thận giấy tờ',
  'Thổ Tú': 'Trắc trở nhỏ, nửa cuối năm dễ thở hơn',
  'Thuỷ Diệu': 'Có tin vui, nên cẩn thận sông nước',
  'Thái Bạch': 'Nên giữ tiền, xem kỹ việc làm ăn',
  'Thái Dương': 'Công việc, tài lộc, đi xa gặp may',
  'Vân Hớn': 'Nên giữ sức khoẻ, giữ nếp cũ',
  'Kế Đô': 'Nên giữ hoà khí trong nhà',
  'Thái Âm': 'Danh tiếng, tin vui, tiền bạc thuận',
  'Mộc Đức': 'Hoà thuận, bình an, có người giúp',
}

export type AnhTuoiDuLieu = {
  ten: string
  rigId: RigId
  canChi: string
  namAm: number
  tuoiMu: number
  menh: { ten: string; nghia: string; hanh: NguHanh }
  /** 1 sao khi đã chọn Nam | Nữ; 2 sao (nam trước, nữ sau) khi chưa chọn. */
  sao: Array<{ gioi: string; ten: string; ngan: string; muc: MucAnh }>
  thaiTue: { ten: string; phu: string; muc: MucAnh }
  tamTai: { gap: boolean; ten: string; phu: string; nam: number[]; muc: MucAnh }
  mau: { banMenh: string[]; tuongSinh: string[] }
  hop: Array<{ id: RigId; ten: string; kieu: string }>
  xung: { id: RigId; ten: string }
}

const mucTu = (m: string): MucAnh => (m === 'xau' ? 'luu_y' : (m as MucAnh))

export function duLieuAnhTuoi(opts: { ten: string; namAm: number; gioi: GioiTinh | null }): AnhTuoiDuLieu {
  const { namAm, gioi } = opts
  const rigId = rigIdFromLunarYear(namAm)
  const tMu = tuoiMu(namAm, 2027)
  const dsGioi: GioiTinh[] = gioi ? [gioi] : ['nam', 'nu']
  const tt = danhGiaThaiTue2027(rigId)
  const tam = danhGiaTamTai(rigId, 2027)
  const mau = mauHopTheoNamAm(namAm)
  const phoBien = tuoiData.thai_tue_2027.pho_bien
  const nam = tam.namTamTai ? [...tam.namTamTai] : []
  const thu = nam.indexOf(2027) + 1
  return {
    ten: opts.ten.normalize('NFC').trim().replace(/\s+/g, ' '),
    rigId,
    canChi: canChiNam(namAm).canChi,
    namAm,
    tuoiMu: tMu,
    menh: { ten: mau.menhTen, nghia: mau.menhNghia, hanh: mau.hanh },
    sao: dsGioi.map((g) => {
      const sao = saoChieuMenh(tMu, g)
      return { gioi: TEN_GIOI[g], ten: sao.ten, ngan: SAO_NGAN[sao.ten] ?? '', muc: mucTu(sao.mucDo) }
    }),
    thaiTue: {
      ten: tt.phamPhoBien
        ? (tt.quanHe ?? 'Phạm Thái Tuế').replace(/\s*\(.*\)$/, '').replace(' và ', ', ')
        : tt.phamTheoVtc
          ? 'Nguồn khác nhau'
          : 'Không phạm',
      phu: rigId === 'mui'
        ? '2027 là năm tuổi của bạn'
        : tt.phamPhoBien || !tt.phamTheoVtc
          ? `4 tuổi phạm: ${phoBien.map((id) => CON_GIAP_TEN[id]).join(', ')}`
          : 'Chỉ VTC News ghi là phạm',
      muc: mucTu(tt.mucDo),
    },
    tamTai: {
      gap: tam.gapTamTai,
      ten: tam.gapTamTai ? 'Đang gặp' : 'Không gặp',
      phu: tam.gapTamTai ? (thu === 3 ? 'Năm cuối' : `Năm thứ ${thu}`) : 'Lần tới',
      nam,
      muc: mucTu(tam.mucDo),
    },
    mau: { banMenh: mau.banMenh, tuongSinh: mau.tuongSinh },
    hop: [
      ...tuoiTheoQuanHe(rigId, 'tam-hop').filter((id) => id !== rigId).map((id) => ({ id, ten: CON_GIAP_TEN[id], kieu: 'Tam hợp' })),
      ...tuoiTheoQuanHe(rigId, 'nhi-hop').map((id) => ({ id, ten: CON_GIAP_TEN[id], kieu: 'Nhị hợp' })),
    ],
    xung: tuoiTheoQuanHe(rigId, 'xung').map((id) => ({ id, ten: CON_GIAP_TEN[id] }))[0],
  }
}
