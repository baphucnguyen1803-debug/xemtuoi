# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs + scaffold + vendor + lớp 2 + UX + data/ảnh thật (B–E)
- [x] Review `ca78858` — sửa tiếp:
  1. Data: đổi link Hồ Ngọc Đức chết (`calrules_en.html` → `/amlich/`)
  2. iPhone: "Tải ảnh về" → `navigator.share({files})` + hướng dẫn "Lưu hình ảnh"
  3. In-app Zalo/FB/Messenger: ẩn tải; hướng dẫn trên ảnh; preview blob URL
  4. Share text + UTM `utm_source=thiep&utm_medium=share`
  5. Tem-thu: chữ ≥28px, căn vòng đỏ; story căn phải không cắt vòng
  6. Kinh-lup: tiêu đề dưới hoạ tiết + nền trắng 85%
  7. Bao-li-xi feed: logo + tên miền trong khung vàng ≥16px
  8. Favicon + og tags; 12 trang `/tuoi/<id>/` + og:image riêng

## Test / build

- `npm test`: **106/106 pass**
- `vite build` + `check-data-mau`: OK
- `npm run build` (kèm check-lien-ket): vẫn **fail có chủ đích** khi link `#`

## Đang chờ

- [ ] Link fanpage / Messenger / playlist trong `lien-ket.ts`
- [ ] Chủ kênh duyệt nội dung `tuoi-2027.json`
