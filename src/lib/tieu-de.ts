import { matchPath } from 'react-router-dom'

/**
 * Tiêu đề (document.title) của từng trang. Chỉ phụ thuộc đường dẫn, không đọc query,
 * nên không bao giờ có tên, năm sinh, giới tính hay con giáp.
 */
export const TIEU_DE: Record<string, string> = {
  '/': 'Xem tuổi 2027 · Làm thiệp Tết · Lều báo Happy', // giống <title> trong index.html
  '/nam-sinh': 'Nhập năm sinh · Lều báo Happy',
  '/nam-sinh/thang': 'Nhập năm sinh · Lều báo Happy',
  '/ket-qua': 'Kết quả xem tuổi 2027 · Lều báo Happy',
  '/anh-tuoi': 'Ảnh hồ sơ tuổi · Lều báo Happy',
  '/xem-them': 'Xem thêm về tuổi · Lều báo Happy',
  '/cach-tinh': 'Cách tính · Lều báo Happy',
  '/lam-thiep': 'Làm thiệp Tết · Lều báo Happy',
  '/gui-thiep': 'Gửi thiệp · Lều báo Happy',
  '/sticker': 'Sticker con giáp · Lều báo Happy',
  '/xong-dat': 'Tuổi xông đất 2027 · Lều báo Happy',
  '/lich-tet': 'Lịch Tết theo tuổi · Lều báo Happy',
  '/rut-loc': 'Rút lộc Tết · Lều báo Happy',
}

export const TIEU_DE_KHONG_THAY = 'Không tìm thấy trang · Lều báo Happy'

/** Khớp đường dẫn theo đúng cách của <Route> (kể cả dấu / ở cuối). */
export function tieuDeTrang(pathname: string): string {
  const khop = Object.keys(TIEU_DE).find((duong) => matchPath(duong, pathname))
  return khop ? TIEU_DE[khop] : TIEU_DE_KHONG_THAY
}
