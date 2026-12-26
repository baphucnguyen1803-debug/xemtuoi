# AGENTS.md — Web "Xem tuổi 2027" (Lều báo Happy)

Web tĩnh cho mùa Tết Đinh Mùi 2027: xem tuổi theo quan niệm dân gian và làm thiệp Tết con giáp. Người dùng phần lớn ít rành công nghệ, dùng điện thoại.

## Đọc trước khi làm

1. `SPEC-xem-tuoi-2027.md`: yêu cầu đầy đủ. Bốn nguyên tắc ở mục 0 là bắt buộc (nguồn rõ ràng, không thiên kiến, tính đúng, ghi chú tham khảo).
2. `.ux-profile.md`: phong cách, chuẩn dễ đọc, giọng văn, icon, danh sách cấm.
3. `PROGRESS.md`: đã làm gì, đang dở gì.

## Quy tắc

- Trả lời và viết giao diện bằng tiếng Việt.
- Không máy chủ, không lưu và không gửi tên, ngày sinh của người dùng đi đâu.
- Dữ liệu tử vi chỉ đọc từ `data/tuoi-2027.json`; mỗi mục có nguồn. Không tự viết thêm nhận định.
- Câu chúc và câu đối chỉ đọc từ `data/cau-chuc.json` và `data/cau-chuc-giong.json` (câu theo giọng văn; SPEC mục 8). Không viết cứng, không tự thêm hay sửa câu; câu nào cần sửa thì báo chủ kênh.
- Dữ liệu lịch Tết và xông đất đọc từ `data/tet-2027.json`; mỗi phần có nguồn.
- Câu sticker và câu lộc đọc từ `data/vui-tet.json`. Chỉ chủ kênh được sửa câu.
- Màu chỉ lấy từ bảng màu kênh ở mục 3 của SPEC. Ngoại lệ: `src/components/VongNguHanh.tsx`, vì mỗi hành cần màu riêng theo ngũ hành và nền la bàn viền vàng. Các chỗ khác vẫn chỉ dùng bảng màu kênh.
- Không thêm ảnh tạo bằng AI hay mô hình 3D mới khi chưa được chủ kênh duyệt.
- Sau mỗi phần: chạy `npm test`, commit, cập nhật `PROGRESS.md`.

## Lệnh

- `npm run dev`: chạy thử trên máy.
- `npm test`: toàn bộ ca kiểm ở mục 12 của SPEC.
- `npm run build`: xuất trang tĩnh để đưa lên Vercel.

## UI/UX skills

Taste, a11y, bans, voice, and icon library for this project live in `.ux-profile.md`. Run `setup-ui-ux-skills` again only to change those defaults. Before UI or microcopy work, read `.ux-profile.md`, then the matching domain skill (`page-patterns`, `viewports`, `forms`, `surfaces`, `loaders`, `empty-states`, `copy`, `motion`). Before creating a new page, read `page-patterns` and name the pattern. Do not write page markup until the pattern is named. Layouts must pass `viewports` at 375px and 1280px. Before finishing UI, run `ux-audit`.
