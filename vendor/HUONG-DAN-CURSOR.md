# Gói tài sản cho repo xemtuoi (Claude chuẩn bị 18/12/2026)

Chép nguyên thư mục `vendor/` và file `data/cau-chuc.json` vào gốc repo xemtuoi (ghi đè file cũ), rồi commit.

- `vendor/remotion-econ/src/brand.ts`: màu kênh, hằng `HAPPY`.
- `vendor/remotion-econ/src/rigCore.ts`: lõi động tác con giáp, cần `three` 0.186.1 (cùng bản repo gốc).
- `vendor/remotion-econ/public/fonts/`: font Be Vietnam Pro dùng trong clip (giấy phép OFL kèm theo).
- `vendor/remotion-econ/public/models/congiap-rig/`: 12 mô hình .glb, tổng khoảng 22 MB. Cần nén theo SPEC mục 7 (≤ 1,5 MB mỗi con) trước khi đưa lên web.
- `vendor/remotion-econ/public/assets/logo-leu-bao-happy.svg`: logo kênh cho thiệp (SPEC mục 8).
- `data/cau-chuc.json`: bản mới, id con giáp đã khớp RIG_IDS.

RIG_IDS (đúng theo rigCore.ts): tys (Tý), suu, dan, mao, thin, tyr (Tỵ), ngo, mui, than, dau, tuat, hoi.
Lưu ý: Tý là `tys`, Tỵ là `tyr`, không dùng `ty` hay `ti`.
