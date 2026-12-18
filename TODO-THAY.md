# TODO-THAY — chỗ cần thay khi có tài sản thật

Cập nhật khi chép `~/Projects/xemtuoi-assets` hoặc khi Claude giao file.

## Vendor remotion-econ

- [ ] Chép đủ `vendor/remotion-econ/` từ `~/Projects/xemtuoi-assets/vendor/` (máy này chưa có thư mục assets).
- [ ] Thay `vendor/remotion-econ/src/rigCore.ts` bằng bản đầy đủ (động tác + three 0.186.1). **Giữ RIG_IDS: Tý=`tys`, Tỵ=`tyr`.**
- [ ] Chép `public/fonts/` từ remotion-econ; bỏ font hệ thống trong CSS.
- [ ] Chép `public/models/congiap-rig/*.glb` (12 file).
- [ ] Đồng bộ màu từ `brand.ts` HAPPY nếu khác `src/brand/happy.ts` (hiện khớp SPEC mục 3).

## Claude giao (lịch)

- [ ] `data/tuoi-2027.json` thật (21/12) — xoá `"mau": true`.
- [ ] Logo SVG + PNG 2x (22/12) → `public/images/logo/`.
- [ ] 36 ảnh con giáp WebP (22/12) → `public/images/congiap/`.
- [ ] Bản thiết kế 6 mẫu thiệp V1 (22/12).

## Chủ kênh điền

- [ ] `src/config/lien-ket.ts`: fanpage, Messenger Báo sai, playlist 12 con giáp (hiện `#` — `npm run build` sẽ lỗi có chủ đích).

## Lệch id câu chúc (không tự sửa)

File `data/cau-chuc.json` đang lệch RIG_IDS:

| Con giáp | Trong cau-chuc.json | RIG_IDS đúng |
|---|---|---|
| Tý | `ty` | `tys` |
| Tỵ | `ti` | `tyr` |

→ Báo chủ kênh / Claude sửa file câu chúc. Test `tests/cau-chuc.test.ts` sẽ fail cho đến khi khớp.
