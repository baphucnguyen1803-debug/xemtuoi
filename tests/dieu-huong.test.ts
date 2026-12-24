import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  coTrangTruocTrongWeb,
  dichQuayLai,
  parseGioi,
  parseNamSinh,
  urlCachTinh,
  urlNamSinh,
  urlNamSinhThang,
  urlSuaNamSinh,
} from '../src/lib/dieu-huong'

describe('điều hướng 5–9', () => {
  it('mục 5: Xem tuổi người khác giữ nam + gioi trên URL M1', () => {
    expect(urlSuaNamSinh(1990, 'nam')).toBe('/nam-sinh?nam=1990&gioi=nam')
    expect(urlNamSinh(1990, 'nu')).toContain('nam=1990')
    expect(urlNamSinh(1990, 'nu')).toContain('gioi=nu')
    const kq = readFileSync(path.resolve('src/screens/ManKetQua.tsx'), 'utf8')
    expect(kq).toContain('Xem tuổi người khác')
    expect(kq).not.toContain('Sửa năm sinh')
    expect(kq).toContain('urlSuaNamSinh')
    expect(kq.includes('>Quay lại<')).toBe(false)
  })

  it('mục 5–6: M1 đọc query; bước Tết là route riêng nên Back giữ dữ liệu', () => {
    expect(parseNamSinh('1990')).toBe(1990)
    expect(parseGioi('nu')).toBe('nu')
    expect(urlNamSinhThang(1990, 'nam')).toBe('/nam-sinh/thang?nam=1990&gioi=nam')
    const m1 = readFileSync(path.resolve('src/screens/ManNamSinh.tsx'), 'utf8')
    expect(m1).toContain('useSearchParams')
    expect(m1).toContain('urlNamSinhThang')
    expect(m1).toContain('replaceState')
    expect(m1).toContain('urlNamSinh(nam, gioiTinh, giap, tuChip)')
    const thang = readFileSync(path.resolve('src/screens/ManNamSinhThang.tsx'), 'utf8')
    expect(thang).toContain('urlNamSinh(nam, gioi)')
    const app = readFileSync(path.resolve('src/App.tsx'), 'utf8')
    expect(app).toContain('/nam-sinh/thang')
  })

  it('mục 7: history back nếu có trang trước, không thì về /', () => {
    expect(coTrangTruocTrongWeb({ idx: 2 })).toBe(true)
    expect(coTrangTruocTrongWeb({ idx: 0 })).toBe(false)
    expect(coTrangTruocTrongWeb(null)).toBe(false)
    expect(dichQuayLai({ idx: 1 })).toBe('back')
    expect(dichQuayLai({ idx: 0 })).toBe('/')
    const m4 = readFileSync(path.resolve('src/screens/ManLamThiep.tsx'), 'utf8')
    expect(m4).toContain('NutQuayLai')
    const ct = readFileSync(path.resolve('src/pages/CachTinhPage.tsx'), 'utf8')
    expect(ct).toContain('NutQuayLai')
    expect(ct.includes('Về trang đầu')).toBe(false)
    expect(ct).toContain('<h1>Cách tính</h1>')
  })

  it('mục 8: header logo mọi trang trong, aria-label Về trang đầu', () => {
    const app = readFileSync(path.resolve('src/App.tsx'), 'utf8')
    expect(app).toContain('HeaderLogo')
    const header = readFileSync(path.resolve('src/components/HeaderLogo.tsx'), 'utf8')
    expect(header).toContain('Về trang đầu')
    expect(header).toContain('to="/"')
    expect(header).toContain("pathname === '/'")
  })

  it('mục 9: kết quả có sticky Tải ảnh tuổi + Làm thiệp Tết, không nút trùng cuối trang', () => {
    const kq = readFileSync(path.resolve('src/screens/ManKetQua.tsx'), 'utf8')
    expect(kq).toContain('sticky-cta')
    expect(kq).toContain('Làm thiệp Tết')
    const matches = kq.match(/Làm thiệp Tết/g) ?? []
    expect(matches.length).toBe(1)
    expect(kq.includes('Cách tính và nguồn tham khảo')).toBe(false)
    expect(kq.includes('NguonButton')).toBe(false)
    expect(kq).toContain('DongNguonTongHop')
    expect(kq).toContain('Bản mệnh')
    expect(kq).toContain('Tương sinh')
    expect(kq).toContain('mau.banMenh.map')
    expect(kq).toContain('mau.tuongSinh.map')
    expect(kq.includes('slice(0, 4)')).toBe(false)
    const dong = readFileSync(path.resolve('src/components/DongNguonTongHop.tsx'), 'utf8')
    expect(dong).toContain('Cách tính')
    expect(dong.includes('Xem nguồn tham khảo')).toBe(false)
    expect(dong).toContain('Nội dung tổng hợp từ các trang lịch âm và báo điện tử.')
  })

  it('Xem thêm: Cách tính trỏ hash đúng mục; không NguonButton', () => {
    expect(urlCachTinh('sao')).toBe('/cach-tinh#sao')
    expect(urlCachTinh('thai-tue')).toBe('/cach-tinh#thai-tue')
    expect(urlCachTinh('tam-tai')).toBe('/cach-tinh#tam-tai')
    expect(urlCachTinh('menh')).toBe('/cach-tinh#menh')
    expect(urlCachTinh('sao', 'nam=1995&gioi=nu')).toBe('/cach-tinh?nam=1995&gioi=nu#sao')
    const xt = readFileSync(path.resolve('src/screens/ManXemThem.tsx'), 'utf8')
    expect(xt).toContain("urlCachTinh('sao'")
    expect(xt).toContain("urlCachTinh('thai-tue'")
    expect(xt).toContain("urlCachTinh('tam-tai'")
    expect(xt).toContain("urlCachTinh('menh'")
    expect(xt.includes('NguonButton')).toBe(false)
    expect(xt).toContain('DongNguonTongHop')
    expect(xt).toContain('BanDungODau')
  })

  it('/cach-tinh không còn danh sách nguồn, có câu tham khảo chung', () => {
    const ct = readFileSync(path.resolve('src/pages/CachTinhPage.tsx'), 'utf8')
    expect(ct.includes('NguonDanhSach')).toBe(false)
    expect(ct.includes('NguonButton')).toBe(false)
    expect(ct).toContain(
      'Cách tính được tham khảo từ các trang lịch âm và báo điện tử như Xem Lịch Âm, Ngày Đẹp, CafeF,',
    )
    const the = readFileSync(path.resolve('src/components/CachTinhThe.tsx'), 'utf8')
    for (const id of ['am-lich', 'sao', 'thai-tue', 'tam-tai', 'menh']) {
      expect(the).toContain(`id="${id}"`)
    }
  })
})
