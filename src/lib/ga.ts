/**
 * Google Analytics 4 cho bản GitHub Pages. Mã đặt qua VITE_GA_ID (scripts/build-pages.mjs);
 * không có mã thì mọi hàm ở đây không làm gì và không nạp gì.
 *
 * Riêng tư: địa chỉ trang gửi đi chỉ còn đường dẫn và 3 tham số utm, không có nam, gioi, giap.
 * Sự kiện chỉ có tên, không kèm tham số nào.
 */
export type SuKienGa =
  | 'xem_ket_qua'
  | 'gui_anh_tuoi'
  | 'tai_anh_tuoi'
  | 'tai_thiep'
  | 'gui_thiep'
  | 'sao_chep_link'
  | 'mo_fanpage'
  | 'gui_sticker'
  | 'tai_sticker'
  | 'rut_loc'
  | 'gui_loc'
  | 'tai_anh_loc'
  | 'xem_xong_dat'
  | 'gui_xong_dat'
  | 'xem_lich_tet'
  | 'gui_lich_tet'
  | 'gui_link_web'
  | 'thu_tiep'
  | 'thu_het_6_muc'

const UTM_GIU = ['utm_source', 'utm_medium', 'utm_campaign']

const CAU_HINH = {
  send_page_view: false,
  allow_google_signals: false,
  allow_ad_personalization_signals: false,
}

type CuaSoGa = Window & { dataLayer?: unknown[] }

let daKhoiDong = false
let trangHienTai = ''
let trangTruoc = ''

function maGa(): string {
  return (import.meta.env.VITE_GA_ID ?? '').trim()
}

export function coGa(): boolean {
  return maGa() !== ''
}

/** Bỏ #hash và mọi query trừ utm_source, utm_medium, utm_campaign. Địa chỉ hỏng thì trả chuỗi rỗng. */
export function lamSachUrl(url: string): string {
  try {
    const u = new URL(url)
    const giu = new URLSearchParams()
    for (const ten of UTM_GIU) {
      const giaTri = u.searchParams.get(ten)
      if (giaTri) giu.set(ten, giaTri)
    }
    const query = giu.toString()
    return `${u.origin}${u.pathname}${query ? `?${query}` : ''}`
  } catch {
    return ''
  }
}

/** gtag.js chỉ nhận đối tượng `arguments`, không nhận mảng thường. */
function gtag(..._thamSo: unknown[]) {
  const w = window as CuaSoGa
  w.dataLayer = w.dataLayer ?? []
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments)
}

/**
 * Đặt địa chỉ sạch và tiêu đề cho mọi sự kiện sau đó, kể cả sự kiện GA tự gửi.
 * Phải ghi rõ tiêu đề: gtag.js tải sau 1 giây, tự đọc document.title lúc đó có thể đã là của trang kế tiếp.
 */
function datDiaChi() {
  gtag('set', { page_location: trangHienTai, page_referrer: trangTruoc, page_title: document.title })
}

function taiGtag() {
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(maGa())}`
  // Bị chặn quảng cáo hoặc mất mạng thì thôi: lệnh chỉ nằm lại trong dataLayer.
  document.head.appendChild(s)
}

/** Chờ trang tải xong hẳn rồi mới nạp gtag.js, để không giành mạng với nội dung. */
function henTaiGtag() {
  const hen = () => window.setTimeout(taiGtag, 1000)
  if (document.readyState === 'complete') hen()
  else window.addEventListener('load', hen, { once: true })
}

/** Gọi mỗi khi đổi đường dẫn, sau khi đã đặt document.title. Chỉ đổi query (vd công tắc Nam | Nữ) thì không tính lượt xem mới. */
export function xemTrang() {
  if (!coGa()) return
  const moi = lamSachUrl(window.location.href)
  if (moi === trangHienTai) return
  trangTruoc = trangHienTai || lamSachUrl(document.referrer)
  trangHienTai = moi
  if (daKhoiDong) {
    datDiaChi()
  } else {
    daKhoiDong = true
    // Địa chỉ sạch và cấu hình phải đứng trước 'js': gtag.js tự gửi một page_view ngay ở lệnh 'js',
    // lúc đó nó chưa đọc 'config' nên sẽ lấy địa chỉ thật (có nam, gioi) nếu chưa 'set'.
    gtag('set', CAU_HINH)
    datDiaChi()
    gtag('js', new Date())
    gtag('config', maGa(), CAU_HINH)
    henTaiGtag()
  }
  gtag('event', 'page_view')
}

export function guiSuKien(ten: SuKienGa) {
  if (!coGa()) return
  xemTrang() // địa chỉ sạch luôn được đặt trước sự kiện đầu tiên
  gtag('event', ten)
}
