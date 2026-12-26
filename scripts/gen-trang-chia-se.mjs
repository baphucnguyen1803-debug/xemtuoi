/**
 * Bản GitHub Pages: mỗi trang của app có file HTML riêng, để link gửi qua Zalo/Facebook trả mã 200
 * và hiện đúng tiêu đề, ảnh xem trước. Không có file thì Pages trả 404, ứng dụng nhắn tin bỏ qua phần xem trước.
 * Chỉ ghi vào dist/, sau khi dist/index.html đã có thẻ CSP.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

/** Trang có ảnh xem trước riêng. */
const TRANG_RIENG = {
  sticker: { ten: 'Sticker Tết con giáp', moTa: 'Chọn con giáp, chọn câu, gửi Zalo cho vui.', hinh: ['mao_nhun_mung', 'mui_li_xi', 'ngo_nhay_cang'] },
  'rut-loc': { ten: 'Rút lộc Tết 2027', moTa: 'Mỗi ngày một bao lì xì, mở ra một câu vui.', hinh: ['than_li_xi', 'mui_li_xi', 'mao_li_xi'] },
  'xong-dat': { ten: 'Tuổi xông đất 2027', moTa: 'Mùng 1 Tết nên mời ai xông đất?', hinh: ['ngo_cui_chao', 'mui_cui_chao', 'hoi_cui_chao'] },
  'lich-tet': { ten: 'Lịch Tết theo tuổi', moTa: 'Ngày hợp tuổi, giờ và hướng xuất hành.', hinh: ['tuat_nhun_mung', 'mui_nhun_mung', 'dan_nhun_mung'] },
}
/** Trang dùng lại tiêu đề và ảnh của trang đầu. */
const TRANG_CHUNG = ['nam-sinh', 'ket-qua', 'xem-them', 'anh-tuoi', 'cach-tinh', 'lam-thiep', 'gui-thiep']
export const TRANG_CHIA_SE = [...Object.keys(TRANG_RIENG), ...TRANG_CHUNG]

function thay(html, tu, den, duong) {
  if (!html.includes(tu)) throw new Error(`[trang-chia-se] dist/index.html thiếu "${tu}" (${duong})`)
  return html.replaceAll(tu, den)
}

/** Đổi tiêu đề, mô tả, ảnh và địa chỉ trong các thẻ og/twitter/canonical của một trang. */
export function htmlTrang(goc, site, duong) {
  let html = goc
  html = thay(html, `rel="canonical" href="${site}/"`, `rel="canonical" href="${site}/${duong}"`, duong)
  html = thay(html, `property="og:url" content="${site}/"`, `property="og:url" content="${site}/${duong}"`, duong)
  const t = TRANG_RIENG[duong]
  if (!t) return html
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${t.ten} · Lều báo Happy</title>`)
  html = thay(html, 'content="Xem tuổi 2027 · Làm thiệp Tết"', `content="${t.ten}"`, duong)
  html = thay(html, 'content="Xem tuổi năm 2027 và làm thiệp Tết con giáp — Lều báo Happy."', `content="${t.moTa}"`, duong)
  return thay(html, `${site}/og/og-home.jpg`, `${site}/og/og-${duong}.jpg`, duong)
}

async function veOg(root, duong, dich) {
  const t = TRANG_RIENG[duong]
  const nen = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#FFF8EE"/>
  <rect width="100%" height="16" fill="#2EC4B6"/>
  <text x="600" y="112" text-anchor="middle" font-family="system-ui,sans-serif" font-size="68" font-weight="700" fill="#1F3A68">${t.ten}</text>
  <text x="600" y="172" text-anchor="middle" font-family="system-ui,sans-serif" font-size="34" fill="#1F3A68">${t.moTa}</text>
</svg>`)
  const hinh = await Promise.all(
    t.hinh.map(async (h, i) => ({
      input: await sharp(path.join(root, 'public/sticker', `${h}.webp`)).resize(380, 341, { fit: 'contain', background: '#0000' }).png().toBuffer(),
      left: 20 + i * 390,
      top: 205,
    })),
  )
  const logo = await sharp(path.join(root, 'public/images/logo/logo-leu-bao-happy.svg')).resize({ height: 62 }).png().toBuffer({ resolveWithObject: true })
  await sharp(nen)
    .composite([...hinh, { input: logo.data, left: Math.round((1200 - logo.info.width) / 2), top: 553 }])
    .jpeg({ quality: 85 })
    .toFile(dich)
}

export async function taoTrangChiaSe(root, site) {
  const dist = path.join(root, 'dist')
  const goc = readFileSync(path.join(dist, 'index.html'), 'utf8')
  mkdirSync(path.join(dist, 'og'), { recursive: true })
  for (const duong of TRANG_CHIA_SE) {
    const html = htmlTrang(goc, site, duong)
    writeFileSync(path.join(dist, `${duong}.html`), html)
    // Trùng tên với thư mục hình (dist/sticker/): Pages chuyển /sticker sang /sticker/ nên cần index.html ở trong.
    if (existsSync(path.join(dist, duong))) writeFileSync(path.join(dist, duong, 'index.html'), html)
    if (TRANG_RIENG[duong]) await veOg(root, duong, path.join(dist, 'og', `og-${duong}.jpg`))
  }
  console.log(`[trang-chia-se] ${TRANG_CHIA_SE.length} trang có file riêng, ${Object.keys(TRANG_RIENG).length} ảnh xem trước`)
}
