/**
 * Chuyển nền thiệp mới (PNG 1024×1536, tỉ lệ 2:3) sang WebP đúng khổ thiệp, không méo hình, không cắt bên hông:
 *   public/nen-thiep/nen-<id>.webp  1080×1920 (khổ Dọc, khổ duy nhất của thiệp)
 *
 * Cách làm: phóng ảnh cho vừa bề ngang 1080 (1620 cao), phần trang trí trên và dưới giữ nguyên tỉ lệ;
 * chỉ vùng giữa (nền trơn, nơi đặt chữ) được giãn thêm 300 px. Viền dọc và hoạ tiết ở mép không bị cắt, hoạ tiết không bị méo.
 *
 * Chạy: node scripts/gen-nen-moi.mjs [thư mục chứa nen-*.png, mặc định ~/Downloads]
 * Thiếu file nào thì bỏ qua mẫu đó và in ra để ghi vào PROGRESS.md "Đang chờ".
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'public/nen-thiep')
const src = process.argv[2] ?? path.join(os.homedir(), 'Downloads')

const W = 1080
const H_SRC = 1620 // 1536 × 1080 / 1024
const H_STORY = 1920

/**
 * giang: [đầu, cuối] vùng giãn (tỉ lệ chiều cao ảnh gốc), cat: tâm vùng cắt (tỉ lệ),
 * kieu: 'cat' (nền giấy, vải: cắt và nối mờ) hoặc 'thu' (nền chuyển màu trơn: thu nhỏ vùng giữa).
 * Vùng giãn/cắt đều là nền trơn, không chứa hoạ tiết chính.
 */
export const NEN_MOI = [
  { file: 'nen-son-mai.png', id: 'son-mai', giang: [0.28, 0.84], cat: 0.62, kieu: 'cat' },
  { file: 'nen-dong-ho.png', id: 'dong-ho', giang: [0.3, 0.88], cat: 0.58, kieu: 'cat' },
  { file: 'nen-hoi-an.png', id: 'hoi-an', giang: [0.3, 0.78], cat: 0.5, kieu: 'thu' },
  { file: 'nen-gom-lam.png', id: 'gom-lam', giang: [0.28, 0.88], cat: 0.55, kieu: 'cat' },
  { file: 'nen-lua-theu.png', id: 'lua-theu', giang: [0.28, 0.86], cat: 0.57, kieu: 'cat' },
  { file: 'nen-mai-nam-bo.png', id: 'mai-nam-bo', giang: [0.4, 0.9], cat: 0.65, kieu: 'thu' },
]

async function raw(buf, w, h) {
  return sharp(buf).resize(w, h, { kernel: 'lanczos3', fit: 'fill' }).removeAlpha().raw().toBuffer()
}

function hang(buf, y0, y1) {
  return buf.subarray(y0 * W * 3, y1 * W * 3)
}

async function ghi(rgb, h, file) {
  let q = 85
  let kq
  for (;;) {
    kq = await sharp(rgb, { raw: { width: W, height: h, channels: 3 } }).webp({ quality: q, effort: 5 }).toBuffer()
    if (kq.length < 400 * 1024 || q <= 60) break
    q -= 5
  }
  writeFileSync(file, kq)
  return { q, kb: Math.round(kq.length / 1024) }
}

mkdirSync(out, { recursive: true })
const thieu = []
for (const n of NEN_MOI) {
  const file = path.join(src, n.file)
  if (!existsSync(file)) {
    thieu.push(n.file)
    continue
  }
  const meta = await sharp(file).metadata()
  if (meta.width !== 1024 || meta.height !== 1536) {
    console.error(`[gen-nen-moi] ${n.file} là ${meta.width}×${meta.height}, cần 1024×1536. Bỏ qua.`)
    thieu.push(n.file)
    continue
  }
  const goc = await raw(file, W, H_SRC)
  const a = Math.round(n.giang[0] * H_SRC)
  const b = Math.round(n.giang[1] * H_SRC)

  // Khổ Dọc: giãn vùng giữa thêm (1920 − 1620) hàng
  const dai = b - a + (H_STORY - H_SRC)
  const giua = await raw(
    await sharp(hang(goc, a, b), { raw: { width: W, height: b - a, channels: 3 } }).png().toBuffer(),
    W,
    dai,
  )
  const story = Buffer.concat([hang(goc, 0, a), giua, hang(goc, b, H_SRC)])
  const rs = await ghi(story, H_STORY, path.join(out, `nen-${n.id}.webp`))

  console.log(`[gen-nen-moi] ${n.id}: q${rs.q} ${rs.kb} KB`)
}
if (thieu.length) console.log(`[gen-nen-moi] Thiếu file, bỏ qua: ${thieu.join(', ')}`)
