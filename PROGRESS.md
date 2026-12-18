# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs + scaffold + vendor + lớp 2 + review kỹ thuật
- [x] UX nội dung (32c7fad)
- [x] Tài sản thật (07280ed): `data/tuoi-2027.json` (`mau=false`), 36 webp con giáp, 6 nền thiệp
- [x] B–E sau review tổng:
  1. Sao / Thái Tuế / Tam Tai / nạp âm / màu / `la_gi` / Nguồn đọc từ data (bỏ bảng SAO viết cứng, bỏ MẪU UI)
  2. Trang đầu + placeholder 3D + thiệp + lưới M4 dùng ảnh `nhun_mung` / pose theo mẫu
  3. `veThiep`: nền cover/stretch, chờ fonts + ảnh; bỏ vẽ tay trùng nền; giữ câu đối / kính lúp / tem
  4. Vòng ngũ hành chỉ tô đậm mũi tên liên quan; **Là gì?** + **Nguồn** cùng hàng ≥ 48 px
  5. Build: `check-data-mau.mjs` lỗi nếu `mau=true`

## Test / build

- `npm test`: **97/97 pass**
- `vite build` + `check-data-mau`: OK
- `npm run build` (kèm check-lien-ket): vẫn **fail có chủ đích** khi link `#`

## Đang chờ

- [ ] Link fanpage / Messenger / playlist trong `lien-ket.ts`
- [ ] Chủ kênh duyệt nội dung `tuoi-2027.json` (phien_ban 1.0)
