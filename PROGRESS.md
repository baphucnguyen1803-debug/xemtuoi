# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs + scaffold + vendor (font/logo/GLB nén ≤ 1,5 MB) + lớp 2
- [x] Sửa theo review Claude (commit sau dbdb67b):
  1. Câu đối vẽ dọc theo **chữ** (7 chữ/vế), layout không chạm Gửi/Từ (story + feed)
  2. Thiệp M4→M5 qua `sessionStorage` — không đưa gui/tu/loi/ve vào URL; Analytics `beforeSend` bỏ query
  3. Thái Tuế: đa số nguồn → Xấu; Thìn → "Nguồn khác nhau" / Trung bình; khác → Không phạm
  4. M2 nút **Nguồn** đọc `data/tuoi-2027.json`
  5. `chiaSe` try/catch: AbortError bỏ qua; lỗi khác → `taiVe`
  6. Preview `toDataURL('image/jpeg', 0.9)`; `revokeObjectURL` sau 1s
  7. M1b: nút "tháng 3 trở đi" trước; trước/sau Tết chỉ cho tháng 1–2
  8. Ghi chú "không nhớ"; chọn khổ 4:5; font/logo canvas; Tam Tai chu kỳ 12 năm (Thân–Tý–Thìn → 2034–2036)

## Test / build

- `npm test`: **66/66 pass**
- `vite build`: OK
- `npm run build` (kèm check-lien-ket): vẫn **fail có chủ đích** khi link `#`

## Đang chờ

- [ ] `tuoi-2027.json` thật (còn MẪU)
- [ ] Link fanpage / Messenger / playlist
- [ ] 36 ảnh WebP thiệp (22/12)
