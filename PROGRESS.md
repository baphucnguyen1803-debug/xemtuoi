# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs + scaffold + vendor (font/logo/GLB nén ≤ 1,5 MB) + lớp 2
- [x] Review Claude lần 1 (f0e5d38) · lần 2 (cfefc5e) · lần 3 (48999a8)
- [x] Sửa theo Claude test diện rộng (sau 48999a8):
  1. Gửi/Từ: tối đa 25 ký tự + đếm; veThiep giảm font ≥ 32 rồi 2 dòng
  2. `wrapLines` cắt từ dài theo ký tự; cảnh báo lời quá dài + chặn Xem thiệp
  3. M5→M4 giữ draft sessionStorage
  4. `gioi` ≠ nam/nu → `/nam-sinh`
  5. M4: 3 câu + Xem thêm; dấu tích; Sửa chỉ câu đang chọn
  6. Thanh dưới: ảnh nhỏ + Xem thiệp; chạm ảnh → xem to
  7. Story: căn khối chữ giữa đáy giáp và vùng logo
  8. Zalo/FB: hình hướng dẫn ⋯ → trình duyệt; ưu tiên lưu ảnh; ẩn Gửi thiệp
  9. AAA: nút ≥ 48 px; chữ ≥ 16 / thân 18
  10. M2: "Sinh năm YYYY (dương lịch)"
  11. Câu đối feed: giáp to hơn; ConGiapView fit theo chiều cao (Ngọ cùng tỉ lệ)

## Test / build

- `npm test`: **81/81 pass**
- `vite build`: OK
- `npm run build` (kèm check-lien-ket): vẫn **fail có chủ đích** khi link `#`

## Đang chờ

- [ ] `tuoi-2027.json` thật (còn MẪU)
- [ ] Link fanpage / Messenger / playlist
- [ ] 36 ảnh WebP thiệp (22/12)
