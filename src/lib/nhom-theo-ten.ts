/** Bỏ dấu để so khớp tên người nhận. */
export function khongDau(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
}

function tachTu(s: string): string[] {
  return khongDau(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

function coCum(tu: string[], cum: string): boolean {
  const can = cum.split(' ')
  if (can.length === 0 || tu.length < can.length) return false
  for (let i = 0; i <= tu.length - can.length; i++) {
    if (can.every((p, j) => tu[i + j] === p)) return true
  }
  return false
}

/** Cụm dài đứng trước để "anh yêu" không bị hiểu thành "anh". */
const LUAT: Array<{ nhom: string; cum: string[] }> = [
  { nhom: 'vo-chong-nguoi-yeu', cum: ['em yeu', 'anh yeu', 'nguoi yeu'] },
  { nhom: 'anh-chi-em-ban-be', cum: ['anh em', 'chi em'] },
  { nhom: 'sep-dong-nghiep', cum: ['dong nghiep'] },
  { nhom: 'khach-hang-doi-tac', cum: ['doi tac'] },
  { nhom: 'sep-dong-nghiep', cum: ['sep', 'anh', 'chi'] },
  { nhom: 'ong-ba-bo-me', cum: ['bo', 'me', 'ba', 'ma', 'ong', 'noi', 'ngoai'] },
  { nhom: 'vo-chong-nguoi-yeu', cum: ['vo', 'chong'] },
  { nhom: 'con-chau', cum: ['con', 'chau'] },
  { nhom: 'anh-chi-em-ban-be', cum: ['ban'] },
  { nhom: 'khach-hang-doi-tac', cum: ['khach'] },
]

/** Nhóm lời chúc suy từ ô Gửi. Không khớp thì trả null. */
export function nhomTuTenNguoiNhan(ten: string): string | null {
  const tu = tachTu(ten)
  if (tu.length === 0) return null
  let tot: { nhom: string; dai: number } | null = null
  for (const luat of LUAT) {
    for (const cum of luat.cum) {
      if (!coCum(tu, cum)) continue
      const dai = cum.split(' ').length
      if (!tot || dai > tot.dai) tot = { nhom: luat.nhom, dai }
    }
  }
  return tot?.nhom ?? null
}
