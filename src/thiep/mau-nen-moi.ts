/**
 * Sáu mẫu nền mới (Mai đào ngày Tết [id son-mai], Tranh Đông Hồ, Đèn lồng Hội An, Gốm lam, Lụa thêu, Mai vàng Nam Bộ).
 * Cùng bố cục với mẫu "Trời xanh mai vàng": tiêu đề 2 dòng → con giáp → Gửi… → lời chúc → chữ ký → chân thiệp.
 * Chỉ khác: ảnh nền (đã xử lý sẵn cho 2 khổ, xem scripts/gen-nen-moi.mjs), vùng an toàn phía trên,
 * màu chữ (đạt ≥ 4.5:1 với nền), lớp đỡ sau con giáp, và (nền tối) bảng đỡ chữ.
 */

export type NenMoiId = 'son-mai' | 'dong-ho' | 'hoi-an' | 'gom-lam' | 'lua-theu' | 'mai-nam-bo'

export const NEN_MOI_IDS: NenMoiId[] = ['son-mai', 'dong-ho', 'hoi-an', 'gom-lam', 'lua-theu', 'mai-nam-bo']

export type KhoiChu = {
  eyebrow: string
  eyebrowColor: string
  titleLines: string[]
  titleColor: string
  titleSecond?: string
  gold: boolean
  hardShadow?: { dy: number; color: string }
  glow?: { blur: number; color: string }
  toColor: string
  wishMax: number
  fromColor: string
  footColor: string
  wishColor: string
}

type Dai = Array<[number, string]>

export type NenMoi = {
  id: NenMoiId
  /** Chữ bắt đầu dưới phần trang trí phía trên (px trên khổ 1080 rộng; khổ Dọc và Vuông dùng chung). */
  topSafe: number
  /** Màu nền đại diện vùng chữ, dùng để chỉnh màu nhấn cho đạt tương phản (nền tối: lấy đầu sáng nhất). */
  nenDaiDien: string
  chu: KhoiChu
  /** Lớp đỡ sau con giáp: đĩa (sáng → đậm), viền từ trong ra (độ dày ở cỡ 1, màu), vầng sáng. */
  dia: Dai
  vien: Dai
  quang?: string
  vangQuang?: { blur: number; color: string }
  /** Nền chữ mờ phía sau khối Gửi → chữ ký (nền có nhiều chi tiết hoặc đổi màu mạnh). */
  bangChu?: { fill: string; vien: string }
  /** Nền mờ sau dòng chân thiệp. */
  nenChan?: string
}

const CHUNG = { titleLines: ['Chúc Mừng', 'Năm Mới'], wishMax: 840 }

export const NEN_MOI: Record<NenMoiId, NenMoi> = {
  'son-mai': {
    id: 'son-mai',
    topSafe: 330,
    nenDaiDien: '#FDF1E5',
    chu: {
      ...CHUNG,
      eyebrow: 'Xuân Đinh Mùi · 2027',
      eyebrowColor: '#7A4A08',
      titleColor: '#B3201A',
      titleSecond: '#7A4A08',
      gold: false,
      toColor: '#B3201A',
      fromColor: '#B3201A',
      footColor: '#7A5F50',
      wishColor: '#4A2A1B',
    },
    dia: [
      [0, '#E0463A'],
      [0.55, '#C8241B'],
      [1, '#8E140C'],
    ],
    vien: [
      [10, '#E9B23C'],
      [6, '#B7790F'],
      [6, '#F6D27A'],
    ],
    nenChan: 'rgba(253,241,229,0.92)',
  },
  'dong-ho': {
    id: 'dong-ho',
    topSafe: 400,
    nenDaiDien: '#ECCB97',
    chu: {
      ...CHUNG,
      eyebrow: 'Xuân Đinh Mùi · 2027',
      eyebrowColor: '#7A1812',
      titleColor: '#9E1B15',
      titleSecond: '#1F1A17',
      gold: false,
      toColor: '#9E1B15',
      fromColor: '#9E1B15',
      footColor: '#4F3D2E',
      wishColor: '#2A1B12',
    },
    dia: [
      [0, '#FFE48A'],
      [0.55, '#F5C542'],
      [1, '#E2A21E'],
    ],
    vien: [
      [10, '#1F1A17'],
      [6, '#B3261E'],
      [6, '#1F1A17'],
    ],
  },
  'hoi-an': {
    id: 'hoi-an',
    topSafe: 330,
    nenDaiDien: '#2B2342',
    chu: {
      ...CHUNG,
      eyebrow: 'Xuân Đinh Mùi · 2027',
      eyebrowColor: '#FFD9A0',
      titleColor: '#FFD24D',
      gold: true,
      glow: { blur: 22, color: 'rgba(255,200,90,0.45)' },
      toColor: '#FFD366',
      fromColor: '#FFD366',
      footColor: '#FFE7B8',
      wishColor: '#FFF4DC',
    },
    dia: [
      [0, '#FFF6D8'],
      [0.5, '#FFE19A'],
      [1, '#F2B544'],
    ],
    vien: [
      [8, '#FFE9A8'],
      [4, '#E9B23C'],
      [4, '#FFF6D8'],
    ],
    quang: '#FFC85A',
    vangQuang: { blur: 60, color: 'rgba(255,200,90,0.5)' },
    bangChu: { fill: 'rgba(20,22,62,0.8)', vien: 'rgba(255,210,120,0.55)' },
    nenChan: 'rgba(20,22,62,0.8)',
  },
  'gom-lam': {
    id: 'gom-lam',
    topSafe: 350,
    nenDaiDien: '#F1E7DD',
    chu: {
      ...CHUNG,
      eyebrow: 'Xuân Đinh Mùi · 2027',
      eyebrowColor: '#2A5CC0',
      titleColor: '#1F3E91',
      titleSecond: '#2A5CC0',
      gold: false,
      toColor: '#1F3E91',
      fromColor: '#1F3E91',
      footColor: '#4F5F85',
      wishColor: '#1B2A52',
    },
    dia: [
      [0, '#4F7FD6'],
      [0.6, '#2F5BB7'],
      [1, '#1F3E91'],
    ],
    vien: [
      [10, '#FFFFFF'],
      [6, '#1F3E91'],
      [6, '#C9D8F2'],
    ],
  },
  'lua-theu': {
    id: 'lua-theu',
    topSafe: 365,
    nenDaiDien: '#E2BF8B',
    chu: {
      ...CHUNG,
      eyebrow: 'Xuân Đinh Mùi · 2027',
      eyebrowColor: '#6B4A0A',
      titleColor: '#7A1F2B',
      titleSecond: '#6B4A0A',
      gold: false,
      toColor: '#7A1F2B',
      fromColor: '#7A1F2B',
      footColor: '#5E4529',
      wishColor: '#3B2A1A',
    },
    dia: [
      [0, '#B8485A'],
      [0.55, '#8E2A3A'],
      [1, '#5E1624'],
    ],
    vien: [
      [10, '#F2C94C'],
      [6, '#B7790F'],
      [6, '#FBE7A1'],
    ],
  },
  'mai-nam-bo': {
    id: 'mai-nam-bo',
    topSafe: 400,
    nenDaiDien: '#8CD5FC',
    chu: {
      ...CHUNG,
      eyebrow: 'Xuân Đinh Mùi · 2027',
      eyebrowColor: '#A31F18',
      titleColor: '#163D73',
      titleSecond: '#A31F18',
      gold: false,
      toColor: '#A31F18',
      fromColor: '#A31F18',
      footColor: '#163D73',
      wishColor: '#163D73',
    },
    dia: [
      [0, '#FFF3B0'],
      [0.55, '#FFD84D'],
      [1, '#FFB531'],
    ],
    vien: [
      [10, '#FFFFFF'],
      [6, '#F2B530'],
      [6, '#FFF3B0'],
    ],
  },
}

export function laNenMoi(mau: string): mau is NenMoiId {
  return (NEN_MOI_IDS as string[]).includes(mau)
}

export function cauHinhNenMoi(mau: string): NenMoi | null {
  return laNenMoi(mau) ? NEN_MOI[mau] : null
}
