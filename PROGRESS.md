# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs + scaffold + vendor + lớp 2 + UX + data/ảnh thật (B–E)
- [x] Review `ca78858` — share iPhone/in-app, tem/kinh/bao, og + `/tuoi/<id>/`
- [x] Review UI `beb5726`:
  - A. Bỏ nút Nguồn lẻ; dòng tổng hợp cuối kết quả / Xem thêm; `/cach-tinh` tiêu đề + danh sách nguồn theo mục; hash `#sao` `#thai-tue` `#tam-tai` `#menh`
  - B. Sửa năm sinh → M1 có query; bước Tết `/nam-sinh/thang`; history back; logo header; sticky Làm thiệp Tết
  - C. Quan hệ Hại / Hình / Phá đủ 12 tuổi; kính lúp tiêu đề ngoài vòng; tem 2 dòng vừa vòng, story tự vẽ vòng cách mép phải ≥ 80 px; màu Bản mệnh / Tương sinh đủ data; `tuoi-2027.json` đã có link Hồ Ngọc Đức còn sống
- [x] Review `5ebc992`: chữ dấu tem gấp rưỡi + vòng to theo; kết quả bỏ nút Cách tính (giữ dòng Xem nguồn); `/cach-tinh` bỏ dòng Hồ Ngọc Đức lặp
- [x] Bản thử GitHub Pages `/xemtuoi/`: `VITE_BASE` + `VITE_SITE_URL`, `build:pages`, workflow deploy khi push `main`
- [x] Thiệp canvas theo `mau-thiep-v2`: sửa `@font-face` tách subset + unicode-range; thêm Be Vietnam Pro 400/500/600, Playfair 800/900, Dancing Script 700; vẽ lại 6 mẫu, lớp đỡ con giáp, tự co giãn, chân thiệp giữa
- [x] Review `373ea7b`: snapshot tách khỏi `npm test`; câu đối có lời chúc, tên/chữ ký không đè liễn; bao lì xì chữ trong khung vàng; kính lúp feed không đè trang trí; layout test 6 mẫu × 2 khổ không cần Chrome
- [x] M5 gửi thiệp: fanpage thật, playlist trống thì ẩn nút; chuẩn bị sẵn file ảnh trước khi share; tải ảnh Android không mở share sheet
- [x] Review `2b63b8b`: canShare file false thì tải ảnh; trang đầu khoe 3 thiệp mẫu; làm thiệp dùng thumbnail thật và xem trước lớn
- [x] Review `641267f`: build:pages không dựng lại ảnh mẫu; 2 nút trang đầu nằm trong màn hình đầu; đổi trang thì cuộn về đầu
- [x] Ô Gửi/Từ không điền sẵn; placeholder VD; focus chọn hết chữ draft; xem trước ô trống dùng Bố mẹ
- [x] Review `7d9b5aa`: tự chọn nhóm theo tên; tên tối đa 40; đổi khổ trên /gui-thiep; tem thư feed to hơn
- [x] Review `5edec27`: so khớp xưng hô có dấu; tem thư feed và câu đối giữ tiêu đề ≥ 72px, tên ≥ 56px
- [x] Đợt A UX:
  - /gui-thiep bỏ khung minh hoạ "Lưu hình ảnh"; iPhone chỉ còn dòng mẹo dưới nút Tải ảnh về
  - Lời chúc 2 cấp: 6 thẻ "Gửi cho ai?" (icon Lucide) + thanh "Cụ thể hơn"; tab Câu có sẵn / Tự viết; câu theo tuổi gắn "Hợp tuổi …"; tự chọn theo tên hiện "Đã chọn theo tên người nhận · Đổi"
  - Nút "Là gì?" → "Định nghĩa" (aria-label "Định nghĩa: <mục>"), SPEC mục 16 sửa theo
  - Làm thiệp: xem trước dính trên (42vh, gõ chữ thu 20vh), tab Mẫu · Con giáp · Màu · Tên · Lời chúc, khổ Dọc/Vuông cạnh ảnh, vẽ lại sau 120 ms
  - Mẫu (lưới 3×2) và Con giáp (lưới 6×2) không vuốt ngang; hành địa chi đọc từ `ngu_hanh_dia_chi` trong data (có nguồn)
  - Tab Màu: Màu gốc / Bản mệnh / Tương sinh / Kết hợp theo hành địa chi; có năm sinh thì theo mệnh nạp âm; chỉ đổi màu nhấn, chữ tự chỉnh đạt ≥ 4.5:1; lưu `mau_nhan` trong draft
  - Làm mới snapshot thiệp (tem thư feed theo `7d9b5aa`/`d8f718f`, phần còn lại lệch răng cưa theo Chrome)

- [x] Đợt B (mục 4, 5 của yêu cầu chủ kênh):
  - "Bạn đứng ở đâu năm 2027" làm lại thành 3 bước kể chuyện (`BanDungODau`, `ban-va-nam-de.ts`), thêm `la_gi.hai` (kèm nguồn) cho nút Định nghĩa
  - `/cach-tinh` làm lại thành 5 thẻ minh hoạ theo năm sinh trên URL (mặc định 1995); bỏ danh sách nguồn (xoá `NguonDanhSach`), giữ trường `nguon` trong data
  - Dòng cuối kết quả/Xem thêm: "Cách tính"; SPEC mục 0, 5, 10 cập nhật theo quyết định này

- [x] Review `0c010e9` (4 điểm UI):
  - Màn thấp (≤720px): xem trước dính 30vh, cuộn trong vùng chọn thì thu 22vh; vùng nội dung chừa chỗ bằng cao thanh "Xem thiệp" + 16px (đo bằng JS)
  - Hành Kim: bảng màu thiệp dùng vàng kim / bạc ánh / đồng (`mau_hop.bang_mau_thiep.kim` trong data, chỉ cho thiệp; trang kết quả vẫn màu theo nguồn); chữ nhấn ưu tiên màu đầu bảng nếu đủ tương phản
  - Vòng "Bạn đứng ở đâu": nhãn đặt ngoài vòng theo hướng ra xa tâm; con giáp nổi bật nhỏ lại để không đè hàng xóm
  - Trang kết quả: thanh "Làm thiệp Tết" cố định, nội dung chừa cao thanh + 16px, `scroll-margin-bottom` cho tiêu đề mục
  - Test trình duyệt mới `tests/review-ui-trinh-duyet.test.ts` (375×667, 360, 12 tuổi)

- [x] Đợt C phần 1 — câu chúc theo giọng văn:
  - `data/cau-chuc-giong.json` (108 câu) gộp với bộ cũ (72 câu coi là giọng Ấm áp); hàng "Giọng văn" Ấm áp (Heart) · Trang trọng (Award) · Vui vẻ (Smile) dưới "Cụ thể hơn"; câu theo tuổi vẫn đứng đầu
  - Lời chúc tối đa 180 ký tự (cả Tự viết); cỡ chữ lời chúc ≥ 36px (story) / ≥ 32px (feed); chữ co theo thứ tự: chữ về 44 → con giáp về ~300 → chữ về mức sàn → con giáp về mức nhỏ nhất
- [x] Đợt C phần 2 — dáng con giáp:
  - 5 dáng ảnh thật `public/con-giap/<id>_<dáng>.webp` (60 ảnh): Nhún mừng · Cúi chào · Nghiêng đầu · Cầm lì xì (mới) · Nhảy cẫng (mới)
  - Tab Con giáp có hàng "Dáng" (5 ô ảnh ~64px, 3+2 ở màn hẹp, tick + viền đậm); draft lưu `dang`; chưa chọn thì theo mẫu (Bao lì xì → Cầm lì xì, Giao thừa → Nhảy cẫng, còn lại Nhún mừng)
  - Test trình duyệt: 12 con giáp × 6 mẫu × 2 khổ × 5 dáng vẽ đúng ảnh, phần nhìn thấy của ảnh không đè chữ; snapshot bao-li-xi và giao-thua làm mới có chủ đích; thumbnail Bao lì xì, Giao thừa dựng lại
- [x] Đợt C phần 3 — 6 nền thiệp mới + lọc theo phong cách:
  - `MAU_THIEP_V1` có `phong_cach` (truyen-thong | hien-dai | sang-trong) và `moi`; Trời xanh mai vàng/Kính lúp/Tem thư hiện đại, Câu đối/Bao lì xì truyền thống, Giao thừa sang trọng
  - Nền mới (file chủ kênh gửi ở `~/Downloads`, đã nhận đủ 6/6): Sơn mài (`son-mai`, sang trọng), Tranh Đông Hồ (`dong-ho`, truyền thống), Đèn lồng Hội An (`hoi-an`, sang trọng, nền tối), Gốm lam (`gom-lam`, hiện đại), Lụa thêu (`lua-theu`, sang trọng), Mai vàng Nam Bộ (`mai-nam-bo`, hiện đại)
  - `scripts/gen-nen-moi.mjs` dựng `public/nen-thiep/nen-<id>.webp` (1080×1920) và `nen-<id>-feed.webp` (1080×1350), q85, mỗi file < 400 KB; giữ nguyên hoạ tiết trên/dưới, chỉ giãn hoặc cắt vùng trơn giữa
  - `src/thiep/mau-nen-moi.ts`: vùng an toàn phía trên, màu chữ, đĩa đỡ con giáp, bảng đỡ chữ và nền chân thiệp (Hội An, Sơn mài) cho từng mẫu; màu nhấn theo bảng màu vẫn đạt ≥ 4.5:1
  - Tab Mẫu: chip lọc (nền navy, chữ trắng khi chọn), lưới 3 cột cuộn dọc, ô có ảnh thumbnail thật, nhãn "Mới" (nền cam, chữ navy), tick + viền dày khi chọn; đổi chip không đổi mẫu đang chọn (có dòng "Đang chọn")
  - Test: `tests/mau-nen-moi.test.ts` (cấu hình, kích thước ảnh, tương phản đo trên điểm ảnh thật 2 khổ × lời ngắn/dài), `tests/loc-mau-thiep.test.tsx` (lọc, giữ mẫu, nhãn Mới, thumbnail), test trình duyệt 12 con giáp × 12 mẫu × 2 khổ × 5 dáng; snapshot mẫu mới 2 khổ × con giáp Mùi
- [x] Đợt D (A) — tối ưu UI trang Xem tuổi theo góp ý chủ kênh:
  - Trang kết quả: 1 nút chính "Làm thiệp Tết" (thanh dính đáy) + 1 nút phụ "Xem thêm về tuổi của bạn"; "Định nghĩa" thành nút tròn icon Info 48px cạnh tiêu đề mục (`aria-label="Định nghĩa: <mục>"`), mở hộp giải thích dưới đáy (`HopGiaiThich`: Esc/chạm nền/nút Đóng, trả focus); "Sửa năm sinh" là link chữ có icon bút dưới dòng tuổi; "Cách tính" là link chữ có icon máy tính ở cuối trang. Lưu ý: nút chỉ có icon trái bảng cấm trong `.ux-profile.md`, chủ kênh đã đồng ý riêng cho nút Định nghĩa
  - Cách tính › Năm âm lịch: thanh 1/1 → 31/12, sao "Mùng 1 Tết" đặt theo tỉ lệ ngày (1995 → 31/1, 1985 → 21/1, 2000 → 5/2, 2023 → 22/1, đúng thư viện Hồ Ngọc Đức), hai đầu có ảnh con giáp + can chi (trước Tết = năm trước), chấm "Bạn" theo tháng sinh đã chọn; sao trượt vào chỗ khi cuộn tới, giảm chuyển động thì hiện ngay
  - Cách tính › Tam Tai: chỉ hiện nhóm của bạn (3 con giáp + 3 năm có tên chi, đánh dấu 2027); 3 nhóm còn lại sau "Xem các nhóm khác" (mặc định đóng)
  - Xem cả vòng: 5 chip lọc (Hội bạn thân/tam hợp · Cặp đôi hợp/nhị hợp · Đối nhau/xung · Hại · Thái Tuế 2027, `aria-pressed`); tuổi trong nhóm phóng to + viền sáng + nối với tuổi của bạn, tuổi khác mờ 25%; chạm lại chip hoặc nền để bỏ; chạm một con giáp ra 1 câu quan hệ với tuổi bạn (`src/lib/quan-he-dia-chi.ts`). Tam hợp lấy từ data; nhị hợp, xung, hại suy theo quy tắc cổ điển (đối chiếu `quan_he_mui` khớp) — **chờ chủ kênh duyệt nguồn**
  - Test: `tests/dot-d-xem-tuoi.test.tsx`, `tests/dot-d-trinh-duyet.test.ts` (cổng 5202); cập nhật `dot-b`, `ban-dung-o-dau`, `la-gi-button`
- [x] Đợt D (B) — làm thiệp và gửi thiệp theo góp ý chủ kênh:
  - Bỏ khổ Vuông 1080×1350: chỉ còn Dọc 1080×1920. Xoá nút Dọc/Vuông ở trang làm thiệp và trang gửi, trường `kho` khỏi bản nháp (bản nháp cũ có `kho = feed` vẫn đọc được, trường bị bỏ), nhánh feed trong layout/veThiep/MoThiep, 6 file `nen-*-feed.webp`, 24 ảnh snapshot feed, `cau-doi-layout.ts` (mã chết) và test của nó; `gen-nen-moi.mjs` chỉ ra 1080×1920. Xem trước cao 44vh ở màn ≥ 720px (trước 42vh); màn thấp giữ 30vh
  - Tab Mẫu: lưới 2 cột; mỗi ô là dải trên 3:1 của ảnh nền (rộng tối đa 120px) + tên bên dưới, nhãn "Mới" cạnh tên, tick + viền dày khi chọn; chip lọc phong cách giữ nguyên. `npm run gen:thiep-mau` cắt dải 360×120 thẳng từ `public/nen-thiep` (không cần Chrome); 12 mẫu cao 754px ở 390×844 (vừa một màn hình), 772px ở 375×667 (≈1,16 màn)
  - Trang gửi: trong Zalo/Facebook chỉ còn ảnh to, nút "Tải ảnh về" và dòng "Nếu không tải được: nhấn giữ ảnh → Lưu ảnh"; bỏ hướng dẫn "Mở bằng trình duyệt" (hình + chữ), bỏ nút Gửi thiệp và Sao chép link ở chế độ này
- [x] Đợt D (B2) — sửa 4 điểm sau review c3607c0:
  - Lề an toàn ngang theo mẫu (`LE_NGANG` trong `thiep-ve-layout.ts`): Đông Hồ, Gốm lam, Lụa thêu, Mai đào ngày Tết ≥ 90px mỗi bên. Gửi…, lời chúc, chữ ký nằm trong lề; tên dài co nhẹ (tối đa còn 70% cỡ gốc) rồi xuống dòng trước khi co tiếp. Test: tên 40 ký tự ở 10 mẫu có chữ (trừ Câu đối và Tem thư, bố cục riêng) không chạm lề
  - Tab Mẫu: lưới 3 cột; "Mới" là tag nhỏ ở góc trên phải thumbnail; tên 1 dòng, cắt bằng dấu ba chấm, `title` đầy đủ; 12 mẫu + chip lọc ≤ 1 màn hình 390×844 và 375×667
  - Xem cả vòng: vòng ngay dưới tiêu đề, chip lọc bên dưới vòng; chạm chip khi vòng không nằm trọn trong màn hình thì cuộn mượt đưa vòng vào giữa (giảm chuyển động: cuộn tức thì)
  - Mẫu `son-mai` đổi tên hiển thị thành "Mai đào ngày Tết", phong cách Truyền thống (id giữ nguyên)
- [x] Đợt D (C) — 2 điểm UI trang kết quả / Xem thêm:
  - "Cách tính" thành nút phụ `.nut-cach-tinh` (nền trắng, viền teal 1,5px, bo như nút Xem thêm, icon máy tính + chữ đậm navy + mũi tên ›, cao ≥ 48px, full rộng, cách nút "Xem thêm về tuổi của bạn" 8px, có trạng thái nhấn và focus ring); dòng "Nội dung tổng hợp…" xuống dưới nút
  - Xem cả vòng, chip "Thái Tuế 2027": tuổi người xem chỉ sáng khi thuộc danh sách phạm (Mùi, Sửu, Tý, Tuất); không phạm thì icon mờ như các tuổi khác, chỉ giữ nhãn "Bạn", kèm dòng dưới vòng ("Tuổi Thân không phạm Thái Tuế 2027." / "Tuổi Sửu xung Thái Tuế 2027."). Tam hợp, nhị hợp, xung, hại vẫn lấy tuổi người xem làm tâm. Thìn (chỉ VTC News ghi) không sáng, dòng dưới ghi rõ nguồn
- [x] Đợt E, phần 1 — chân thiệp chỉ còn logo + "Theo dõi Lều báo Happy" (bỏ dòng link); dựng lại 3 thiệp mẫu trang đầu và snapshot
- [x] Đợt E, phần 2 — Ảnh hồ sơ tuổi 2027:
  - `src/anh-tuoi/veAnhTuoi.ts` + `du-lieu-anh-tuoi.ts` (chép từ `xemtuoi-assets/anh-tuoi`, đối chiếu `mau-tham-chieu.jpg`: khớp bố cục)
  - Trang `/anh-tuoi` nhận cùng tham số với `/ket-qua` (đọc chung bằng `docThamSoKetQua`); tham số sai → LinkKetQuaSai. Ô "Tên của bạn" ≤ 30 ký tự, trống thì ghi "Bạn", vẽ lại sau khi ngừng gõ 300ms; tên chỉ ở state, không lên URL/storage/analytics
  - Nút chính "Tải ảnh về" (`ho-so-tuoi-2027.jpg`); logic tải/chia sẻ tách thành hook `useTaiAnhVe` dùng chung với trang Gửi thiệp; dưới nút có "Làm thiệp Tết" và "Follow fanpage Lều báo Happy"
  - Trang kết quả: thanh dính đáy có "Tải ảnh tuổi của tôi" (chính) + "Làm thiệp Tết" (phụ)
- [x] Đợt E, phần 3 — sửa lỗi:
  - Route `*`: "Không tìm thấy trang này" + nút "Về trang đầu"
  - Bản GitHub Pages không nạp Vercel Analytics (`VITE_ANALYTICS=off` trong `build-pages.mjs`; `main.tsx` nạp động khi bật). Việc chọn công cụ đo lượt xem thay thế ghi ở TODO-THAY.md
  - Xem cả vòng: câu kết quả (mỗi chip một câu cho tuổi người xem, hoặc câu của con giáp vừa chạm) nằm ngay dưới vòng, thay câu gợi ý; chip xuống dưới. Nhãn "Bạn" của 6 con giáp sát hai bên (Thìn, Mão, Tỵ, Tuất, Dậu, Hợi) đặt phía trong vòng, cách mép thẻ ≥ 8px ở 360/375/390px
- [x] Đợt E, phần 4 — dễ dùng hơn:
  - `/nam-sinh/thang`: mọi lựa chọn cùng kiểu nút viền (≥ 56px); "Tôi không nhớ" là link nhỏ ở cuối trang
  - Làm thiệp: ô Gửi / Từ nằm ngay dưới ảnh xem trước (trong vùng dính), bỏ tab "Tên" (còn 4 tab). Xem trước thu còn 36vh (màn cao) / 24vh (màn thấp) để chừa chỗ. Bấm Xem thiệp khi Gửi trống → focus ô Gửi, hiện nhắc, thêm nút phụ "Vẫn xem thiệp"
  - Tab Lời chúc: bỏ cấp "Cụ thể hơn" (lọc theo nhóm + giọng văn); Giọng văn là một hàng 3 chip (không icon)
  - "Năm sinh người nhận" chuyển lên đầu tab Con giáp: nhập đủ 4 chữ số thì tự chọn con giáp (năm âm = năm nhập, kèm câu nhắc ngày mùng 1 Tết để người sinh tháng 1–2 chọn lại), gợi ý màu theo mệnh nạp âm ở tab Màu. Mở lại từ bản nháp không ghi đè con giáp đã chọn
  - Đổi tên hiển thị mẫu (giữ id): Trời xanh, Mai đào, Đông Hồ, Hội An, Mai Nam Bộ
- [x] Đợt sang trọng:
  - Mở thiệp ~1,2s khi vào /gui-thiep sau "Xem thiệp" (bao lì xì → nắp mở → thiệp trượt và phóng to vào khung → pháo hoa ≤ 40 hạt); chạm để bỏ qua; chỉ chạy 1 lần cho mỗi thiệp (đổi khổ/màu nhấn không tính); giảm chuyển động thì không dựng
  - Ánh nhũ vàng chạy chéo (CSS mask) chỉ trên khung xem trước, thẻ kem có vân giấy (SVG nhiễu 0.05), nút chính bóng mềm + nảy scale(0.98)
  - Trang đầu: "Còn N ngày đến Tết Đinh Mùi" (giờ Việt Nam, mùng 1 Tết 6/2/2027; từ ngày đó: "Năm mới Đinh Mùi 2027")

## Test / build

- `npm test`: **330/330 pass** (45 file, không chạy snapshot; có test Chrome 390×844 và 375×667 cho trang làm thiệp; số ca giảm vì bỏ khổ Vuông)
- `npm run test:snapshot`: chạy khi `THIEP_SNAPSHOT=1`; thiếu Chrome thì skip
- `npm run build:pages`: OK — `dist/index.html` tiền tố `/xemtuoi/`, có `404.html` + `.nojekyll`
- `vite build` + `check-data-mau`: OK
- `npm run build` (kèm check-lien-ket): fanpage https; playlist được để trống

## Đang chờ


- [ ] Chủ kênh duyệt nội dung `tuoi-2027.json`
- [x] Đợt E, sửa sau review 9c949d3:
  - /anh-tuoi: nút Tải khoá ngay từ phím gõ đầu tiên ("Đang chuẩn bị ảnh…"), chỉ mở khi ảnh đã vẽ đúng tên đang gõ
  - Thẻ ở trang "Không tìm thấy", LinkKetQuaSai và "Chưa có thiệp" nằm dưới logo góc phải (`.main-duoi-logo`)
  - Tab làm thiệp: 4 cột đều nhau; "Con giáp", "Lời chúc" một dòng từ 375px
  - Làm thiệp trên điện thoại: ảnh xem trước bên trái, Gửi / Từ chồng nhau bên phải; ảnh to hơn, vùng dính không cao hơn; focus ô Gửi không thu nhỏ ảnh. Lời nhắc rút gọn "Bạn chưa điền ô “Gửi”." để vừa cột phải
  - Lời kèm khi chia sẻ ảnh tuổi: "Hồ sơ tuổi 2027 của tôi. Xem tuổi của bạn tại: <siteUrl>"
  - data: `quan_he_12_con_giap` ghi nguồn xung/hại (Thế Giới Di Động), nhị hợp "quy tắc cổ truyền, chưa có link nguồn"
- [x] Đợt E, sửa sau test iPhone:
  - Ảnh tuổi: giãn dòng tên 1,45 lần cỡ chữ (trước 1,2) để dấu dòng dưới không đè chân chữ dòng trên; dòng tuổi mụ vẫn trên khung kem (y < 680)
  - Trang kết quả: bỏ "Sửa năm sinh"; thêm công tắc Nam | Nữ (chỉ đổi `gioi` trên URL, replace, không cuộn) và nút viền "Xem tuổi người khác". `ScrollToTop` chỉ cuộn khi đổi đường dẫn hoặc #hash, không cuộn khi chỉ đổi query
  - Trang nhập năm sinh: tiêu đề "Nhập năm sinh", nút "Xem tuổi", chạm ô năm sinh thì bôi đen sẵn
  - Màn đầu trang kết quả nay có tối đa 2 nút viền (chủ kênh đồng ý)
- [x] Đợt F, phần 1 (riêng tư):
  - `index.html`: `<meta name="referrer" content="strict-origin">` ngay sau charset, năm sinh trên URL không đi kèm request khác
  - Bản Pages (index.html + 404.html): thẻ Content-Security-Policy, chèn ở `scripts/build-pages.mjs` từ `scripts/csp-pages.mjs`; `check-pages-base` dừng build nếu thiếu. Dev server và bản Vercel không có
  - `tests/rieng-tu-trinh-duyet.test.ts`: build như Pages rồi đi hết luồng (cả mô hình 3D): không lộ tên, không gọi máy chủ ngoài, referer không có `nam=`
- [x] Đợt F, phần 2 (giao diện):
  - Nút và ô nhập dùng phông của trang (trước ra Arial); chữ thường 500, tiêu đề, tên mục và strong 700, nút 600
  - Trang kết quả: ảnh con giáp 120px, giảm khoảng trống; màn đầu 390×844 thấy Sao, Thái Tuế và đầu mục Tam Tai với cả 12 con giáp. Nút (i) nhìn thấy 32px, vùng chạm 44px (chủ kênh chốt)
  - Trang đầu: chạm con giáp mở `/nam-sinh?giap=<id>`, có chip các năm 1930–2026 của con đó; vẫn gõ tay được
  - /gui-thiep: bỏ dòng chữ chứa link dài, giữ nút "Sao chép link mời làm thiệp"
  - Chính tả "Hoả", "Thuỷ", "khoẻ" trong data và 3 ảnh thiệp mẫu trang đầu (dựng lại); không đổi id và khoá

- [x] Đợt F, phần 3 (chủ kênh chốt):
  - Chữ kêu gọi: /gui-thiep "Theo dõi kênh "Lều báo Happy"" + nút "Mở fanpage Facebook"; /anh-tuoi nút "Theo dõi kênh "Lều báo Happy"". Web không còn chữ "Follow", "tử vi tháng"
  - Chip con giáp là năm âm lịch: chọn chip thì bỏ bước hỏi tháng, vào `/ket-qua?...&truocTet=0&amLich=1`; gõ tay vẫn hỏi tháng. `amLich=1` đi theo sang /anh-tuoi, /xem-them, /cach-tinh; cả hai chỗ đọc tham số (`tham-so-ket-qua.ts`, `cach-tinh-vi-du.ts`) đều dùng thẳng năm âm
  - Chính tả "hoà", "hoạ" trong data; giữ "Bách Hóa Xanh", id, khoá, link

- [x] Đợt F, phần 4 (Google Analytics 4 cho bản Pages):
  - `src/lib/ga.ts` + `DoLuotXem`: nạp gtag.js bằng code trong bundle, 1 giây sau khi trang tải xong; không có `VITE_GA_ID` thì không nạp gì, bị chặn thì web vẫn chạy
  - Địa chỉ gửi đi chỉ còn đường dẫn và 3 tham số utm; mỗi lần đổi đường dẫn một `page_view`, đổi Nam | Nữ không tính
  - Cấu hình và địa chỉ sạch phải `set` TRƯỚC lệnh `js`: gtag.js tự gửi một `page_view` ngay ở lệnh `js`, chưa đọc `config`; nếu không sẽ lộ tham số trên URL và đếm đôi
  - 6 sự kiện không kèm tham số: `xem_ket_qua`, `tai_anh_tuoi`, `tai_thiep`, `gui_thiep`, `sao_chep_link`, `mo_fanpage`
  - CSP bản Pages thêm các tên miền Google Analytics; trang đầu ghi "không lưu tên và năm sinh của bạn" và "Web dùng Google Analytics để đếm lượt xem."
  - `tests/rieng-tu-trinh-duyet.test.ts` chạy gtag.js thật, chặn mọi lần gửi số liệu và soát từng request
  - Tiêu đề riêng cho từng trang (`src/lib/tieu-de.ts`), chỉ theo đường dẫn; `DoLuotXem` đổi tiêu đề trước rồi mới gửi `page_view`, kèm `page_title` để không lẫn tên trang khi chuyển trang nhanh. Thêm trang mới thì thêm tiêu đề, test sẽ báo nếu thiếu
- [x] Sửa ngũ hành, giới tính: căn giữa ô Con giáp ở Cách tính; vẽ lại `VongNguHanh`; /nam-sinh không hỏi giới tính, thiếu `gioi` thì hiện sao cả Nam và Nữ (`ChonGioi`, `useDoiGioi`); test đối chiếu bảng sao 2027
- [x] Tài liệu: SPEC ghi trang nhập năm sinh không hỏi giới tính, chọn Nam | Nữ ở trang kết quả; AGENTS ghi `VongNguHanh.tsx` là ngoại lệ về màu
- [x] Vui Tết: thêm 4 trang `/sticker`, `/xong-dat`, `/lich-tet`, `/rut-loc` (dữ liệu `data/tet-2027.json`, `data/vui-tet.json`, 60 hình `public/sticker/`), lưới mở trang ở trang đầu và trang kết quả, 3 sự kiện GA `tai_sticker`, `rut_loc`, `tai_anh_loc`
- [x] Trang đầu thành bảng chọn 6 mục (`CAC_MUC`, `src/lib/hanh-trinh.ts`); thẻ `HanhTrinh` cuối mỗi trang tính năng gợi ý mục tiếp; logo góc phải kèm chữ "Trang đầu"; nút "Gửi link web"
- [x] Sửa luồng: Quay lại không vòng, sang ngày mới, Thử lại khi rớt mạng, bộ nhớ bị chặn, trang tĩnh cho link chia sẻ (scripts/gen-trang-chia-se.mjs)
- [x] GA: tách gửi và tải sticker, lộc; thêm xem_xong_dat, xem_lich_tet, gui_link_web, thu_tiep, thu_het_6_muc; link chia sẻ có nguồn riêng (linkChiaSe)
- [x] Nút bấm: nút cam mở fanpage ở 6 trang (TheoDoiKenh), hàng Gửi + Tải thống nhất, Gửi ảnh tuổi, Gửi cho người thân ở xông đất và lịch Tết (GuiLink), thẻ GA gui_anh_tuoi, gui_xong_dat, gui_lich_tet
