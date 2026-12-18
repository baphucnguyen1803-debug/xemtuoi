# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs + scaffold + vendor + lớp 2
- [x] Review Claude lần 1–3 + test diện rộng (d4c8e53)
- [x] Sửa theo Claude retest d4c8e53:
  1. `loiQuaDai` tính **sau fit** (wrap đủ ở `loiSize` cuối > `maxLoiLines`); M4 dùng `layoutThiepChu`
  2. `MAX_TEN` = 30 + `maxLength`; dán quá dài → "Tên dài quá 30 ký tự"
  3. Hình Zalo: chữ không lẹm ở 360 px
  4. Thanh dưới: ảnh ≥ 48 px rộng
  5. `giao-thua` story: pháo hoa trên khung con giáp
  6. Link kết quả sai: `LinkKetQuaSai` → `/nam-sinh` + câu báo thống nhất

## Test / build

- `npm test`: **83/83 pass**
- `vite build`: OK
- `npm run build` (kèm check-lien-ket): vẫn **fail có chủ đích** khi link `#`

## Đang chờ

- [ ] `tuoi-2027.json` thật (còn MẪU)
- [ ] Link fanpage / Messenger / playlist
- [ ] 36 ảnh WebP thiệp (22/12)
