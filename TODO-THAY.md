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
- [ ] **Chọn công cụ đo lượt xem cho bản GitHub Pages.** Vercel Analytics chỉ chạy trên Vercel (script `/_vercel/insights/script.js` trả 404 trên Pages), nên bản Pages đang tắt đo (`VITE_ANALYTICS=off` trong `scripts/build-pages.mjs`). Cần chủ kênh chọn công cụ thay (ví dụ Cloudflare Web Analytics, GoatCounter, Plausible hoặc Google Analytics) rồi mới gắn. Lưu ý riêng tư: không gửi năm sinh hay tên (hiện `stripQueryBeforeSend` đã bỏ query string).
