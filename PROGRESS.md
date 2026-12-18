# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs + scaffold + vendor (font/logo/GLB nén ≤ 1,5 MB) + lớp 2
- [x] Sửa theo review Claude lần 1 (commit f0e5d38)
- [x] Sửa theo review Claude lần 2 (commit cfefc5e):
  1. ManXemThem: nhãn quan hệ tiếng Việt; test không có `_`
  2. `bao-li-xi`: tiêu đề trong hộp navy
  3. `cau-doi` feed: fit lề 12 px
  4. Chữ thiệp to hơn; story dời khối chữ
  5. M4 preview sticky debounce 200 ms
  6. Nhãn "Câu chúc riêng tuổi …" full width
  7. Nút **Sửa câu này**
  8. `ConGiapView` dùng `makeInstFrom` / `RIGS`
- [x] Sửa theo review Claude lần 3:
  1. `layoutThiepChu`: fit khối chữ theo chiều cao khổ (thu giáp → giảm font ≥ 42 → giảm dòng); test mọi mẫu × 2 khổ
  2. `cau-doi`: dải đỏ cách Gửi ≥ 32 px; story strip ≥ 200 px; ưu tiên nới dải để font ≥ 44
  3. M4 preview: cao ≤ 180 px / ≤ 25vh, dưới Quay lại, nút **Xem to**
  4. `ConGiapView`: fit bbox cả con theo chiều cao, căn giữa, lề 8%

## Test / build

- `npm test`: **75/75 pass**
- `vite build`: OK
- `npm run build` (kèm check-lien-ket): vẫn **fail có chủ đích** khi link `#`

## Đang chờ

- [ ] `tuoi-2027.json` thật (còn MẪU)
- [ ] Link fanpage / Messenger / playlist
- [ ] 36 ảnh WebP thiệp (22/12)
