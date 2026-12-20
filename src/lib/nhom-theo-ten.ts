/** Bỏ dấu — chỉ dùng khi người dùng gõ cả chuỗi không dấu. */
export function khongDau(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
}

function chuan(s: string): string {
  return s.normalize('NFC').toLowerCase()
}

function coDau(s: string): boolean {
  return khongDau(s) !== chuan(s)
}

function tachTu(s: string, boDau: boolean): string[] {
  const raw = (boDau ? khongDau(s) : chuan(s)).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  return raw
}

function khoa(s: string, boDau: boolean): string {
  return boDau ? khongDau(s) : chuan(s)
}

function coCum(tu: string[], cum: string): boolean {
  const can = cum.split(' ')
  if (can.length === 0 || tu.length < can.length) return false
  for (let i = 0; i <= tu.length - can.length; i++) {
    if (can.every((p, j) => tu[i + j] === p)) return true
  }
  return false
}

const CUM_HAI_TU: Array<{ nhom: string; cum: string }> = [
  { nhom: 'vo-chong-nguoi-yeu', cum: 'bà xã' },
  { nhom: 'vo-chong-nguoi-yeu', cum: 'ông xã' },
  { nhom: 'vo-chong-nguoi-yeu', cum: 'vợ yêu' },
  { nhom: 'vo-chong-nguoi-yeu', cum: 'chồng yêu' },
  { nhom: 'vo-chong-nguoi-yeu', cum: 'em yêu' },
  { nhom: 'vo-chong-nguoi-yeu', cum: 'anh yêu' },
  { nhom: 'vo-chong-nguoi-yeu', cum: 'người yêu' },
  { nhom: 'sep-dong-nghiep', cum: 'đồng nghiệp' },
  { nhom: 'khach-hang-doi-tac', cum: 'đối tác' },
  { nhom: 'khach-hang-doi-tac', cum: 'khách hàng' },
  { nhom: 'anh-chi-em-ban-be', cum: 'anh em' },
  { nhom: 'anh-chi-em-ban-be', cum: 'chị em' },
  { nhom: 'anh-chi-em-ban-be', cum: 'bạn bè' },
]

/** Chỉ từ đầu tiên. null = không đổi nhóm. */
const TU_DAU: Record<string, string | null> = {
  sếp: 'sep-dong-nghiep',
  bố: 'ong-ba-bo-me',
  mẹ: 'ong-ba-bo-me',
  ba: 'ong-ba-bo-me',
  má: 'ong-ba-bo-me',
  ông: 'ong-ba-bo-me',
  bà: 'ong-ba-bo-me',
  nội: 'ong-ba-bo-me',
  ngoại: 'ong-ba-bo-me',
  vợ: 'vo-chong-nguoi-yeu',
  chồng: 'vo-chong-nguoi-yeu',
  con: 'con-chau',
  cháu: 'con-chau',
  anh: 'anh-chi-em-ban-be',
  chị: 'anh-chi-em-ban-be',
  em: 'anh-chi-em-ban-be',
  bạn: 'anh-chi-em-ban-be',
  khách: 'khach-hang-doi-tac',
  cô: null,
  chú: null,
  bác: null,
  dì: null,
  cậu: null,
  mợ: null,
  thím: null,
  thầy: null,
}

/** Nhóm lời chúc suy từ ô Gửi. Không khớp thì trả null. */
export function nhomTuTenNguoiNhan(ten: string): string | null {
  const boDau = !coDau(ten)
  const tu = tachTu(ten, boDau)
  if (tu.length === 0) return null

  for (const { nhom, cum } of CUM_HAI_TU) {
    const can = cum
      .split(' ')
      .map((p) => khoa(p, boDau))
      .join(' ')
    if (coCum(tu, can)) return nhom
  }

  const sep = khoa('sếp', boDau)
  if (tu.includes(sep)) return 'sep-dong-nghiep'

  const dau = tu[0]
  for (const [tuKhoa, nhom] of Object.entries(TU_DAU)) {
    if (khoa(tuKhoa, boDau) === dau) return nhom
  }
  return null
}
