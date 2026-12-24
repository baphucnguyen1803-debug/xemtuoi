# TODO-THAY — chỗ cần thay khi có tài sản thật

## Đã xong

- [x] Vendor remotion-econ (rigCore, brand, fonts, logo, 12 GLB)
- [x] `data/cau-chuc.json` id khớp RIG_IDS
- [x] `data/tuoi-2027.json` thật (`mau=false`)
- [x] 36 ảnh con giáp WebP → `public/con-giap/`
- [x] 6 nền thiệp WebP → `public/nen-thiep/`

## Chủ kênh điền

- [x] `src/config/lien-ket.ts`: fanpage đã có URL https. Playlist 12 con giáp để trống thì không hiện nút.
- [ ] Duyệt nội dung `tuoi-2027.json` (phien_ban 1.0)
- [x] **Chọn công cụ đo lượt xem cho bản GitHub Pages: đã chọn Google Analytics 4** (mã `G-1M0QQEJKTK`, công khai, đặt qua `VITE_GA_ID` trong `scripts/build-pages.mjs`; code ở `src/lib/ga.ts`). Không có mã thì không nạp gì. Không gửi tên, lời chúc, năm sinh hay giới tính; địa chỉ trang chỉ giữ `utm_source`, `utm_medium`, `utm_campaign`. Vercel Analytics vẫn tắt trên Pages (`VITE_ANALYTICS=off`).
