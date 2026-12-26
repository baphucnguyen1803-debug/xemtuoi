# SPEC — Web "Xem tuổi 2027" + thiệp Tết con giáp (Lều báo Happy)

Bản 3.2 · 18/12/2026 · logo góc dưới thiệp; nối thư viện câu chúc `data/cau-chuc.json` (mục 8, 12, 16.5).

Web vui cho mùa Tết Đinh Mùi 2027. Người xem nhập năm sinh, thấy mình "đứng ở đâu" trong vòng 12 con giáp năm 2027 (theo quan niệm dân gian), rồi tự làm thiệp chúc Tết có con giáp 3D của kênh, tên người gửi, tên người nhận, tải về gửi qua Zalo hoặc Messenger.

**Mục tiêu:** làm cho vui, tạo tương tác và kéo follow cho fanpage Lều báo Happy. **Web không lưu tên và năm sinh của người dùng.**

> Cách dùng file: đặt vào thư mục gốc project mới, mở Cursor (hoặc Claude Code) và dán prompt ở mục 17.

---

## 0. Bốn nguyên tắc bắt buộc (ưu tiên cao nhất)

1. **Nguồn rõ ràng.** Mọi con số, bảng tra, nhận định đều có nguồn ghi tên trang và đường link **trong data** (`data/tuoi-2027.json`, trường `nguon`). Không có nguồn thì không đưa lên web. *Quyết định của chủ kênh (sửa đổi):* giao diện **không hiển thị** danh sách nguồn và đường link; trang "Cách tính" chỉ ghi một câu chung về các trang đã tham khảo. Trường `nguon` vẫn giữ nguyên để kiểm tra và đối chiếu.
2. **Không thiên kiến.** Mọi tuổi được trình bày theo cùng một khuôn câu và cùng mức chi tiết; không phóng đại tốt hay xấu; không dùng lời doạ; không gợi ý mua vật phẩm hay "giải hạn". Chỗ các nguồn không thống nhất thì nêu đủ các bên và ghi rõ nguồn nào nói gì, không tự chọn một bên.
3. **Tính đúng.** Năm âm lịch, con giáp, tuổi mụ và mọi mốc ngày phải đúng theo lịch âm Việt Nam, có bộ kiểm thử (mục 12) chạy được bằng một lệnh.
4. **Ghi chú tham khảo** xuất hiện ở trang kết quả, trong từng phần phân tích và ở trang "Cách tính":
   > Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.

---

## 1. Mốc thời gian

Mùng 1 Tết Đinh Mùi: thứ Bảy 6/2/2027. 23 tháng Chạp: thứ Bảy 30/1/2027. Rằm tháng Giêng: 20/2/2027.

| Mốc | Nội dung |
|---|---|
| **28/12/2026: V1** | Xem tuổi (mục 4) + phần "Bạn đứng ở đâu" (mục 5: vòng con giáp, dải sao, ngũ hành) + thiệp với ít nhất 6 mẫu, mỗi con giáp dùng ảnh 3D tĩnh |
| **10/1/2027: V1.1** | Con giáp 3D chuyển động trên trang; đủ 10 mẫu thiệp; thiệp "cả nhà" |
| **15/1/2027: V1.2** | Lịch ngày Tết theo tuổi (mục 6) |
| 30/1 → 20/2/2027 | Cao điểm: đẩy bài liên tục |

**Nếu không kịp 28/12, giữ đúng thứ tự ưu tiên này:**
1. Bắt buộc lên mạng 28/12: xem tuổi lớp 1 (mục 5), 3 mẫu thiệp (Trời xanh mai vàng, Bao lì xì, Tem thư), thư viện câu chúc, gửi qua Zalo/Messenger, ghi chú tham khảo, trang "Cách tính".
2. Bổ sung trước 5/1: 3 mẫu thiệp còn lại của V1, lớp 2 (3 thẻ), hình giải thích cách tính.
3. Phần còn lại giữ lịch V1.1 và V1.2.

Không lên mạng nếu bộ kiểm thử ở mục 12 chưa qua hết, dù phải lùi ngày.

## 2. Quyết định đã chốt

| # | Nội dung |
|---|---|
| Host | Vercel gói Hobby (miễn phí, phi thương mại). Tên miền: trỏ `tuoi.tripleb.blog` về Vercel; trong lúc chờ dùng `….vercel.app` |
| Ghi chú tên miền | Tên miền in trên thiệp nên khớp tên kênh để người nhận dễ nhớ. Có thể mua tên miền riêng theo tên kênh trước 28/12; không bắt buộc |
| Ngày sinh | Hỏi năm sinh. Ai sinh tháng 1–2 dương lịch thì hỏi thêm ngày, vì sinh trước Tết âm lịch năm đó vẫn thuộc con giáp năm trước |
| Mệnh | Có hiện mệnh nạp âm |
| Dữ liệu người dùng | Tên, lời chúc, năm sinh, giới tính: không lưu, không gửi đi đâu. Đếm lượt xem bằng Google Analytics 4 (bản GitHub Pages), chỉ nhận đường dẫn trang, 3 tham số utm và tên sự kiện |
| Phân công | Cursor dựng web. Claude chuẩn bị dữ liệu có nguồn, thư viện câu chúc, ảnh con giáp 3D, bản thiết kế các mẫu thiệp, và soát nội dung |

---

## 3. Bộ nhận diện Lều báo Happy (bắt buộc cho toàn bộ web và thiệp)

**Màu** (lấy đúng mã từ `src/custom/thamtu/brand.ts`, hằng `HAPPY`, trong repo remotion-econ; không tự chế màu):

| Vai trò | Màu |
|---|---|
| Chữ chính, hộp ý chính, nền chân trang | navy `#1F3A68` |
| Hộp chữ mặc định | trắng (chữ navy) |
| Nhấn thứ hai, viền | xanh ngọc `#2EC4B6` |
| Từ khoá, điểm nhấn (màu logo) | cam `#F5A332` |
| Nền trời mặc định | xanh trời `#8FD0F2` |
| Sao xấu, ngày xung, cảnh báo | đỏ `#E5483B` |
| Sao tốt, ngày tốt | xanh lá `#2E9E5B` |
| Dấu ✓ | xanh dương `#2F6FD6` |

**Quy tắc:**
- Tông sáng là mặc định (xanh trời, xanh ngọc). Nền tối chỉ dùng cho cảnh đêm (giao thừa, pháo hoa).
- Mỗi màn hình và mỗi thiệp dùng 3–5 màu cho chữ và hộp chữ.
- Hộp chữ cùng cỡ, thẳng hàng, không nghiêng, bo góc nhỏ, bóng navy nhẹ, không viền đen.
- Logo: chữ "Happy" màu navy, hai bụng chữ "p" là bong bóng thoại màu cam, nụ cười cam bên dưới, nền trắng ngà. Trong clip đặt góc trên phải; trên thiệp đặt góc dưới (mục 8). Cỡ vừa phải, không phóng to.
- Chữ in hoa phải giãn dòng đủ chỗ cho dấu tiếng Việt, các dòng không chạm nhau.
- Không dùng từ lóng, từ bắt trend; không dùng ký tự "~" trước số.
- Font: dùng font đang dùng trong các clip của kênh (lấy từ `public/fonts` của repo remotion-econ), nhúng sẵn vào web.

**Màu Tết:** Tết quen màu đỏ và vàng, nhưng web vẫn phải nhận ra ngay là Lều báo Happy. Vì vậy nền chính là bảng màu kênh; đỏ `#E5483B` và cam `#F5A332` đóng vai màu Tết (lồng đèn, bao lì xì, câu đối). Không dùng thêm bộ màu đỏ vàng riêng.

---

## 4. Xem tuổi

**Nhập:** năm sinh, ngày sinh nếu sinh tháng 1–2. Trang nhập năm sinh không hỏi giới tính: chọn Nam | Nữ ở trang kết quả (vì sao chiếu mệnh tính khác nhau giữa nam và nữ), chưa chọn thì hiện sao của cả hai.

**Kết quả** (mỗi dòng có nút "Nguồn" mở ra tên trang và đường link):

| Mục | Cách tính | Nguồn |
|---|---|---|
| Năm âm lịch, can chi, con giáp | Đổi lịch theo thuật toán âm lịch Việt Nam (múi giờ +7) của Hồ Ngọc Đức, mã nguồn mở. Không tự viết công thức. **Không dùng thư viện lịch Trung Quốc** (tính theo múi giờ +8): có năm Tết Việt Nam và Tết Trung Quốc lệch nhau, ví dụ Tết Ất Sửu ở Việt Nam là 21/1/1985 còn ở Trung Quốc là 20/2/1985 | Ghi tên thuật toán và link; ví dụ năm 1985 theo Wikipedia (Vietnamese calendar) và Báo Nghệ An |
| Mệnh nạp âm | Bảng 60 hoa giáp | Ghi nguồn bảng |
| Sao chiếu mệnh 2027 | Tuổi mụ = 2027 − năm âm lịch + 1; chia 9 lấy số dư; tra bảng nam/nữ | xemlicham.com (đối chiếu ngaydep.com), như hồ sơ loạt clip 12 con giáp |
| Thái Tuế 2027 | Danh sách tuổi phạm | Nguồn đang không thống nhất: phần lớn ghi 4 tuổi Mùi, Sửu, Tý, Tuất (CafeF, Znews, Thế Giới Di Động); VTC News ghi thêm Thìn. Web hiện cả hai và ghi rõ nguồn nào nói gì |
| Tam Tai | Bảng theo nhóm tam hợp | chogia.vn và nguồn đã dùng trong clip |
| Quan hệ với năm Mùi | Nhị hợp, tam hợp, xung theo bảng địa chi | Việt Báo và nguồn đã dùng trong clip |

Toàn bộ bảng tra nằm trong một file `data/tuoi-2027.json`. Mỗi mục trong file có trường `nguon` (tên trang, link, ngày truy cập). Code chỉ tính và tra bảng, không tự viết thêm nhận định.

## 5. Kết quả xếp theo 2 lớp (V1)

**Lớp 1: luôn hiện, vừa một màn hình điện thoại**
- Con giáp 3D của người xem + dòng "Tuổi Ngọ · Canh Ngọ 1990".
- 3 dòng: sao chiếu mệnh 2027, có phạm Thái Tuế không, có gặp Tam Tai không. Mỗi dòng có chữ "Tốt", "Trung bình" hoặc "Xấu" kèm icon và chấm màu (không dùng màu làm cách báo duy nhất).
- Nút chính **"Làm thiệp Tết"**; nút phụ **"Xem thêm về tuổi của bạn"**.

**Lớp 2: mở khi bấm "Xem thêm"**, gồm 3 thẻ, mỗi thẻ đóng mở riêng, mở thẻ nào thì cuộn tới thẻ đó:

1. **Bạn đứng ở đâu năm 2027.** Kể chuyện 3 bước (nút "Tiếp" hoặc vuốt; hoạt hình CSS ≤ 600 ms, tắt khi `prefers-reduced-motion`): (1) vòng 12 con giáp xếp như mặt đồng hồ, năm Mùi ở đỉnh, phóng to và toả sáng; (2) con giáp của người xem nảy lên, có vầng sáng và nhãn "Bạn"; (3) thẻ "Bạn và năm Dê" bằng lời đời thường kèm hình: tam hợp = 3 con giáp nối dải ruy băng ("hội bạn thân"), nhị hợp = 2 con giáp bắt tay ("cặp đôi hợp nhau"), xung = 2 con giáp quay lưng, đối nhau trên vòng, hại = "dễ lệch nhịp", Thái Tuế và bình thường có câu tương ứng. Mọi tuổi dùng chung một khuôn câu: "<Bạn> <quan hệ> — <kết luận ngắn>", kèm nhãn Tốt / Trung bình / Lưu ý (biểu tượng + chữ). Dưới thẻ có nút "Định nghĩa" cho thuật ngữ gốc (tam hợp, nhị hợp, xung, hại, Thái Tuế). Nút "Xem cả vòng" cho chạm từng con giáp để đọc một câu. Giữ ghi chú tham khảo.
2. **Sao của bạn các năm tới.** Dải sao 2027–2034, mỗi năm một ô có tên sao, chữ "Tốt / Trung bình / Xấu" và chấm màu; ô năm 2027 viền đậm. Cách phân loại lấy từ nguồn, ghi rõ.
3. **Mệnh, ngũ hành và màu hợp.**
   - Dòng đầu: "Con giáp tính theo năm sinh (Ngọ), mệnh tính theo can chi năm sinh (Canh Ngọ → Lộ Bàng Thổ). Hai người cùng tuổi Ngọ có thể khác mệnh."
   - **Vòng ngũ hành** 5 hành (mỗi hành một màu và một hình tượng: Kim = đồng xu, Mộc = cây, Thuỷ = giọt nước, Hoả = ngọn lửa, Thổ = núi đất). **Mũi tên tương sinh** (liền, xanh lá, chữ "sinh") và **mũi tên tương khắc** (nét đứt, đỏ, chữ "khắc"). Đánh dấu hành của người xem và hành của năm Đinh Mùi (Thiên Hà Thuỷ), kèm một câu: mệnh của bạn và năm 2027 sinh, khắc hay cùng hành.
   - **Màu hợp mệnh:** ba hàng ô màu, mỗi hàng kèm một câu lý do: màu bản mệnh (cùng hành), màu tương sinh (hành sinh ra mệnh), màu nên hạn chế (hành khắc mệnh).
   - Căn cứ màu là **mệnh nạp âm theo năm sinh âm lịch**, không phải con giáp. Thế Giới Di Động lưu ý chọn màu theo con giáp (ví dụ "ngựa thuộc Hoả nên hợp đỏ") dễ sai, vì màu con giáp chỉ là lớp tham khảo phụ.
   - Bảng màu theo hành: Kim = trắng, xám, ghi, bạc; Mộc = xanh lá; Thuỷ = đen, xanh dương; Hoả = đỏ, cam, hồng, tím; Thổ = vàng, nâu đất. Vòng sinh: Kim sinh Thuỷ, Thuỷ sinh Mộc, Mộc sinh Hoả, Hoả sinh Thổ, Thổ sinh Kim. Vòng khắc: Mộc khắc Thổ, Thổ khắc Thuỷ, Thuỷ khắc Hoả, Hoả khắc Kim, Kim khắc Mộc.
   - Nguồn: Bách Hoá Xanh (bảng màu, vòng sinh khắc), Thế Giới Di Động (quy tắc hợp/kỵ theo mệnh), ngaydep.com (đối chiếu), luatminhkhue.vn (năm Đinh Mùi mệnh Thiên Hà Thuỷ). Một số bài (ví dụ VTC News) còn chỉnh màu theo từng năm; web chỉ dùng quy tắc chung và ghi chú rằng có trường phái khác, kèm nguồn.

Mỗi thẻ kết bằng ghi chú tham khảo ở mục 0 và nút "Cách tính" mở hình giải thích (mục 16.3).

## 6. Lịch ngày Tết theo tuổi (V1.2)

- Từ mùng 1 đến Rằm tháng Giêng: can chi của ngày, hoàng đạo hay hắc đạo, giờ hoàng đạo; tô đỏ ngày có địa chi xung với tuổi người xem.
- Tính theo quy tắc lịch vạn niên, ghi rõ hệ quy tắc đang dùng và nguồn. Đối chiếu từng ngày với ít nhất 2 trang lịch vạn niên (ví dụ xemlicham.com, ngaydep.com). Ngày nào hai nguồn khác nhau thì ghi chú, không tự chọn.
- Ca kiểm có sẵn: mùng 3 Tết (8/2/2027) là ngày Mậu Ngọ, Bạch Hổ hắc đạo, xung tuổi Bính Tý và Giáp Tý (theo ngaydep.com).

### 6.1 Bốn trang vui Tết

Mở từ bảng chọn ở trang đầu và thẻ `HanhTrinh` cuối trang (mục 6.2). Ba trang đầu nhận `?giap=<id>`; thiếu hoặc sai thì hỏi con giáp trước.

| Trang | Nội dung | Dữ liệu |
|---|---|---|
| `/sticker` | Chọn con giáp, 1 trong 5 dáng và câu chữ (hoặc không chữ); gửi hoặc tải ảnh PNG | `data/vui-tet.json`, `public/sticker/` |
| `/xong-dat` | Theo tuổi chủ nhà: nên mời, nên cân nhắc, nên tránh, kèm lý do | `data/tet-2027.json`, `data/tuoi-2027.json` |
| `/lich-tet` | Mùng 1 đến Rằm theo tuổi: tối đa 3 ngày đẹp, giờ đẹp, hướng xuất hành, ngày hợp và xung tuổi | `data/tet-2027.json` |
| `/rut-loc` | Mỗi ngày (giờ Việt Nam) rút một câu vui; gửi hoặc tải ảnh lộc | `data/vui-tet.json` |

- Rút lộc chỉ lưu trên máy khách ngày rút, số câu, con giáp (con giáp trên thẻ do máy chọn ngẫu nhiên). Không lưu tên hay năm sinh, không gửi đi đâu.
- `/xong-dat` và `/lich-tet` có ghi chú tham khảo ở mục 0.

### 6.2 Trang đầu và gợi ý mục tiếp

- **Trang đầu là bảng chọn 6 mục**, lấy từ `CAC_MUC` trong `src/lib/hanh-trinh.ts`: Xem tuổi 2027, Làm thiệp Tết, Sticker Tết, Rút lộc Tết, Tuổi xông đất, Lịch Tết. Thứ tự trong `CAC_MUC` cũng là thứ tự gợi ý. Mục nên mở có nhãn "Bắt đầu ở đây" hoặc "Thử tiếp"; mục đã mở ghi "Đã thử".
- **Cuối mỗi trang tính năng có thẻ `HanhTrinh`:** đã thử mấy mục, gợi ý một mục chưa thử, nút "Xem cả 6 mục" về trang đầu.
- **Máy khách chỉ nhớ** mục đã thử, con giáp đang xem (đóng trang là quên) và lộc trong ngày (mục 6.1). Không nhớ tên, năm sinh, giới tính; không gửi đi đâu. Riêng bản nháp thiệp đang làm giữ tạm trong tab, đóng tab là mất.

---

## 7. Con giáp 3D

- **Nguồn:** bộ 12 con giáp đã có xương và động tác trong repo remotion-econ: `public/models/congiap-rig/<id>.glb`, lõi động tác `src/custom/tuoi12/rigCore.ts`. Lõi này không phụ thuộc React hay Remotion nên chép sang web dùng được. Động tác có sẵn: gật đầu, lắc đầu, vẫy đuôi, nhún mừng, nhảy, chồm, run, giật mình, cúi chào, quay đầu, ngẩng đầu, uốn lượn (rồng, rắn), đi bộ. Chuột và gà có 2 chân.
- **Trên trang (V1.1):** chỉ tải mô hình của con giáp đang xem. Khi kết quả hiện, con giáp nhảy mừng rồi cúi chào; chạm vào thì làm thêm một động tác ngẫu nhiên.
- **Ảnh tĩnh cho thiệp và cho V1:** render từ chính các mô hình này (không tốn credit). Mỗi con 5 dáng (nhún mừng, cúi chào, nghiêng đầu, cầm lì xì, nhảy cẫng), nền trong suốt, định dạng WebP 1024 px, tổng cộng 60 ảnh. Người dùng chọn dáng ở tab Con giáp; chưa chọn thì theo mẫu (Bao lì xì: cầm lì xì, Giao thừa: nhảy cẫng, còn lại: nhún mừng).
- **Không quá nặng:**
  - Nén mô hình (meshopt + texture KTX2 hoặc WebP), mục tiêu ≤ 1,5 MB mỗi con.
  - Giới hạn độ phân giải vẽ trên điện thoại (pixel ratio ≤ 2).
  - Máy yếu, hoặc người dùng bật chế độ giảm chuyển động, thì hiện ảnh tĩnh thay cho 3D.
  - Lần tải đầu của trang (chưa tính mô hình 3D) ≤ 1,5 MB.
- **Hình thêm cho sinh động:** ưu tiên vẽ bằng SVG cho nhẹ (mai, đào, lồng đèn, câu đối, pháo hoa, bao lì xì). Nếu cần ảnh tạo bằng AI (Higgsfield) hoặc mô hình 3D mới (Tripo), Claude phải báo danh sách và số credit, chờ chủ kênh duyệt rồi mới tạo.

---

## 8. Thiệp chúc Tết

Có **hai loại thiệp**:

**A. Thiệp chúc Tết** (loại chính, chỉ có lời chúc, không có nội dung tử vi):
- Bước 1: chọn mẫu thiệp.
- Bước 2: chọn con giáp của người nhận (chọn thẳng, hoặc nhập năm sinh để web tự tính).
- Bước 3: điền "Gửi" (tên hoặc cách xưng hô: Bố, Mẹ, Ông bà, Sếp…) và "Từ" (tên người gửi).
- Bước 4: chọn câu chúc từ thư viện `data/cau-chuc.json` (lọc theo người nhận), hoặc tự viết (tối đa 180 ký tự); lọc thêm theo giọng văn Ấm áp / Trang trọng / Vui vẻ (`data/cau-chuc-giong.json`, 108 câu; 72 câu cũ coi là giọng ấm áp). Mẫu Câu đối thì chọn cặp câu đối thay cho câu chúc.
- Bước 5: xem trước, rồi Tải về hoặc Chia sẻ.

**B. Thẻ tuổi 2027:** con giáp + 3 dòng tóm tắt (sao chiếu mệnh, Thái Tuế, Tam Tai) + ghi chú tham khảo ở chân thẻ.

**Khổ ảnh:** chỉ một khổ dọc 1080×1920 (gửi Zalo, đăng story). Đã bỏ khổ vuông 1080×1350 theo góp ý chủ kênh. Mọi chữ nằm trong vùng an toàn, cách mép ít nhất 64 px.

**10 mẫu thiệp** (V1 có ít nhất 6 mẫu đánh dấu ★):

| # | Mẫu | Mô tả |
|---|---|---|
| 1 ★ | Trời xanh (id `troi-xanh-mai-vang`) | Nền xanh trời của kênh, cành mai vàng, con giáp 3D ở giữa |
| 2 ★ | Câu đối | Hai dải câu đối hai bên, lấy từ `cau_doi` trong `data/cau-chuc.json`; con giáp ở giữa; dòng Gửi/Từ phía dưới |
| 3 ★ | Bao lì xì | Thiệp hình bao lì xì, viền navy và cam, con giáp trên nắp |
| 4 ★ | Kính lúp may mắn | Khung kính lúp, dấu hiệu nhận diện của kênh, soi vào con giáp; dòng "Soi vận may 2027" |
| 5 ★ | Giao thừa | Nền đêm navy, pháo hoa, lồng đèn, con giáp ngẩng nhìn trời |
| 6 ★ | Tem thư | Con giáp in như con tem, có dấu bưu điện "Xuân Đinh Mùi 2027", dòng "Gửi: … / Từ: …" |
| 7 | Tối giản | Nền trắng ngà, chữ lớn, con giáp nhỏ ở góc, logo |
| 8 | Sa bàn Tết | Con giáp đứng trên sa bàn tí hon: mâm ngũ quả, bánh chưng, câu đối |
| 9 | Cả nhà | Chọn tối đa 6 con giáp (mỗi người trong nhà một con) xếp thành hàng chụp ảnh chung |
| 10 | Đào hồng | Tông hồng nhẹ với hoa đào, dành cho người yêu, vợ chồng (vẫn giữ navy và cam) |

**Mẫu nền bổ sung (Đợt C phần 3):** mỗi mẫu có `phong_cach` (Truyền thống · Hiện đại · Sang trọng) và cờ `moi`. Sáu mẫu nền mới bố cục như "Trời xanh mai vàng" (tiêu đề 2 dòng → con giáp trên đĩa đỡ → Gửi… → lời chúc → chữ ký → chân thiệp), ảnh nền do chủ kênh cung cấp:

| Mẫu | Phong cách | Nền |
|---|---|---|
| Mai đào (id `son-mai`) | Truyền thống | Kem, cành mai vàng và lồng đèn đỏ ở góc trên, bao lì xì và đồng xu ở góc dưới |
| Đông Hồ | Truyền thống | Giấy điệp, viền đen, hoa đào, mây và sen |
| Hội An | Sang trọng | Nền tối hoàng hôn, hàng đèn lồng, phố cổ Hội An (chữ vàng kem, có bảng đỡ chữ) |
| Gốm lam | Hiện đại | Kem, hoa văn xanh lam trên gốm |
| Lụa thêu | Sang trọng | Lụa vàng, hoa đào và mai thêu |
| Mai Nam Bộ | Hiện đại | Trời xanh, cành mai vàng, bao lì xì, pháo giấy |

Ảnh nền mỗi mẫu có một bản dựng sẵn 1080×1920 (`scripts/gen-nen-moi.mjs`); phần trang trí trên và dưới giữ nguyên tỉ lệ, chỉ vùng trơn ở giữa được giãn hoặc cắt. Tab "Mẫu" có chip lọc Tất cả · Truyền thống · Hiện đại · Sang trọng (khi hơn 6 mẫu); lọc không đổi mẫu đang chọn.

**Màu may mắn trên thiệp (tuỳ chọn):** khi web biết mệnh của người nhận (người dùng nhập năm sinh), một chi tiết nhỏ trên thiệp lấy màu bản mệnh hoặc màu tương sinh của người đó, ví dụ nơ, viền ô tên, dải ruy băng. Nền và chữ vẫn theo bảng màu kênh. Bên dưới thiệp có một dòng nhỏ: "Chi tiết màu … hợp mệnh … của người nhận (theo quan niệm dân gian)". Người dùng tắt được tuỳ chọn này.

**Logo Lều báo Happy trên mọi thiệp (cả loại A và B):**
- Vị trí: **góc dưới bên phải**, cách mép phải và mép dưới 64 px (đúng vùng an toàn).
- Cỡ: rộng 160 px trên khổ 1080 px (khoảng 15% bề ngang), giữ nguyên tỉ lệ. Không phóng to, không xoay, không đổi màu.
- Logo luôn nằm trên nền trắng ngà bo góc của chính nó (như trong clip), nên đọc rõ trên cả mẫu nền sáng lẫn mẫu nền đêm Giao thừa. Không đặt logo trần lên nền ảnh.
- Ngay bên trái logo, cùng hàng: dòng tên miền `tuoi.tripleb.blog` chữ nhỏ (cỡ 28 px trên khổ 1080), màu navy, hoặc trắng trên mẫu nền đêm.
- Vùng logo là vùng cấm: câu chúc, tên người gửi, người nhận, con giáp và hoạ tiết không được đè lên. Khung câu chúc kết thúc phía trên vùng này.
- Người dùng không tắt, không di chuyển được logo.
- Bỏ mã QR khỏi thiệp: người nhận xem thiệp trên chính điện thoại nên không quét được, góc dưới cũng gọn hơn. Tên miền đủ để người nhận tìm lại trang.
- Thẻ tuổi (loại B): ghi chú tham khảo nằm ở dòng chân thẻ, bên trái; logo vẫn ở góc dưới phải; hai thứ không chạm nhau.
- File logo: xuất từ logo đang dùng trong clip (repo remotion-econ) ra SVG, kèm bản PNG 2x dự phòng. Claude chuẩn bị cùng đợt ảnh con giáp.

Không có nội dung tử vi trên thiệp loại A.

**Thư viện câu chúc: file `data/cau-chuc.json`** (Claude viết mới, chủ kênh duyệt; bản dễ đọc để duyệt ở `docs/cau-chuc-duyet.md`). Web chỉ đọc câu chúc từ file này, không viết cứng câu chúc trong code. Khi chủ kênh sửa câu, chỉ cần thay file.

Trong file có:

| Khoá | Nội dung | Dùng ở đâu |
|---|---|---|
| `nhom` | 6 nhóm người nhận | 6 nút có hình ở bước chọn lời chúc |
| `danh_cho` | 12 kiểu người nhận (ông bà, bố mẹ, vợ chồng, người yêu…) | Nút nhỏ trong nhóm, ví dụ nhóm "Ông bà, bố mẹ" có nút "Ông bà" và "Bố mẹ"; mặc định "Tất cả" |
| `cau_chuc` | 72 câu: `id`, `nhom`, `danh_cho`, `chu_de`, `noi_dung` | Danh sách thẻ câu chúc |
| `theo_con_giap` | 12 câu, mỗi con giáp một câu; `id` theo RIG_IDS | Khi đã chọn con giáp người nhận, câu của con giáp đó hiện đầu danh sách với nhãn "Câu chúc riêng tuổi …" |
| `cau_doi` | 6 cặp câu đối 7 chữ: `ve_1`, `ve_2` | Chỉ dùng cho mẫu Câu đối |
| `chu_de` | Nhãn 5 chủ đề (an nhiên, công việc, sức khỏe, gia đình, thăng tiến) | V1 không làm bộ lọc theo chủ đề để khỏi thêm bước; giữ để dùng sau |

Cách hoạt động:
- Thiệp xem trước không bao giờ trống: khi chưa chọn gì, dùng câu đầu tiên của nhóm đầu tiên.
- Bấm vào thẻ câu chúc thì thiệp xem trước đổi ngay. Có nút "Đổi câu khác" lấy ngẫu nhiên một câu cùng nhóm, cho người ngại đọc nhiều.
- "Tự viết": ô nhập tối đa 120 ký tự, có đếm ký tự. Bấm "Sửa câu này" trên một câu có sẵn thì câu đó được chép vào ô để sửa.
- Câu chúc trong thư viện không chứa tên người; tên chỉ nằm ở dòng "Gửi" và "Từ".
- Mẫu Câu đối: bước 4 hiện 6 cặp câu đối thay cho câu chúc, có nút "Đổi câu đối".
- Giữ đúng thứ tự câu như trong file.

**Tải về và chia sẻ:**
- Điện thoại: nút Chia sẻ mở bảng chia sẻ của máy (Web Share API, gửi kèm file ảnh), chọn Zalo hoặc Messenger.
- Máy không hỗ trợ: nút Tải về.
- **Trình duyệt bên trong Zalo hoặc Facebook** thường chặn tải file. Khi phát hiện đang mở trong các trình duyệt này, chỉ hiện ảnh thiệp to, nút "Tải ảnh về" và dòng "Nếu không tải được: nhấn giữ ảnh → Lưu ảnh". Không có nút "Mở bằng trình duyệt" vì nút này không hoạt động.
- Thiệp, ảnh tuổi, sticker và lộc dùng chung một hàng nút: "Gửi…" (chính) và "Tải ảnh về" (phụ); trong Zalo, Facebook chỉ còn "Tải ảnh về". Xông đất và lịch Tết có nút "Gửi cho người thân" gửi link trang đang xem.
- Thiệp vẽ ngay trên máy người dùng bằng `<canvas>`; tên người gửi và người nhận không gửi đi đâu.

---

## 9. Kéo người xem về kênh (không thu thập dữ liệu)

- Cuối 6 trang có kết quả (gửi thiệp, ảnh tuổi, sticker, lộc, xông đất, lịch Tết): thẻ `TheoDoiKenh`, tiêu đề Theo dõi kênh "Lều báo Happy", nút "Mở fanpage Facebook" màu cam. Màu cam chỉ dùng cho nút này. Nút "Xem clip 12 con giáp" chỉ hiện khi đã có link playlist; link trống thì không hiện nút.
- Mỗi con giáp có một trang tĩnh riêng, ví dụ `/tuoi/ngo/`, với ảnh xem trước (og:image) và tiêu đề riêng. Không dùng dạng `/?tuoi=ngo`, vì Facebook và Zalo đọc ảnh xem trước từ HTML tĩnh nên mọi link dạng đó sẽ hiện cùng một ảnh. 12 ảnh xem trước dựng sẵn từ ảnh con giáp 3D.
- Gắn UTM vào mọi link trong caption, để biết người vào từ fanpage, TikTok hay YouTube.

## 10. Trang "Cách tính"

- Mỗi mục là một thẻ minh hoạ từng bước, ví dụ theo năm sinh/giới tính trên URL (`?nam=`, `gioi=`, `truocTet=1`); thiếu thì dùng ví dụ sinh năm 1995.
  1. Năm âm lịch và con giáp: dải lịch có mốc mùng 1 Tết; sinh trước Tết thì lùi về con giáp năm trước.
  2. Tuổi mụ và sao chiếu mệnh: phép tính từng dòng (đếm số), vòng 9 sao có kim chỉ (hai vòng nam/nữ nếu chưa biết giới tính).
  3. Thái Tuế: các tuổi được nhắc, ghi rõ nguồn khác nhau ở tuổi Thìn.
  4. Tam Tai: 4 nhóm 3 con giáp và thanh 12 năm, tô 3 năm Tam Tai, đánh dấu 2027.
  5. Mệnh và màu: con giáp → can chi → mệnh nạp âm → chấm màu.
- Mỗi bước tối đa 2 dòng, chữ từ 17px.
- **Không hiển thị danh sách nguồn/link.** Cuối trang một câu: "Cách tính được tham khảo từ các trang lịch âm và báo điện tử như Xem Lịch Âm, Ngày Đẹp, CafeF, Znews, VTC News, Thế Giới Di Động." và ghi chú tham khảo ở mục 0. Trường `nguon` trong data được giữ.
- Dòng cuối trang kết quả và Xem thêm ghi "Cách tính" (dẫn tới trang này).

## 11. Kỹ thuật

- Vite + React + TypeScript (hoặc Next.js xuất tĩnh), xuất trang tĩnh, không máy chủ, không cơ sở dữ liệu. File hướng dẫn cho Cursor: `AGENTS.md` ở thư mục gốc (trỏ tới SPEC và `.ux-profile.md`).
- three.js cho con giáp 3D, dùng lại `rigCore.ts`.
- Thư viện âm lịch: bản mã nguồn mở theo thuật toán Hồ Ngọc Đức.
- Bản GitHub Pages: Google Analytics 4 (có cookie `_ga`), mã đặt qua `VITE_GA_ID`. Sự kiện chỉ có tên, không kèm tham số: xem (`xem_ket_qua`, `rut_loc`, `xem_xong_dat`, `xem_lich_tet`), tải ảnh (`tai_anh_tuoi`, `tai_thiep`, `tai_sticker`, `tai_anh_loc`), gửi (`gui_thiep`, `gui_anh_tuoi`, `gui_sticker`, `gui_loc`, `gui_xong_dat`, `gui_lich_tet`, `gui_link_web`, `sao_chep_link`), hành trình (`thu_tiep`, `thu_het_6_muc`), kênh (`mo_fanpage`). Link khách gửi đi kèm `utm_source` là `thiep`, `anh_tuoi`, `sticker`, `loc`, `xong_dat`, `lich_tet` hoặc `link_web`, `utm_medium=share`, `utm_campaign=tet2027` (`linkChiaSe` trong `src/lib/chia-se.ts`). Không có tên, lời chúc, năm sinh, giới tính trong sự kiện. Bản Vercel: Vercel Web Analytics (không cookie), chỉ đếm lượt xem.
- Làm cho điện thoại trước. Thử trên iPhone Safari, Android Chrome, trình duyệt trong Zalo và Facebook.
- **Tải theo nhu cầu:** three.js và mô hình 3D chỉ tải khi tới màn hình kết quả (tách gói code), không nằm trong lần tải đầu.
- **Máy cũ:** chạy được trên iOS 14 trở lên và Android Chrome 90 trở lên (đặt mức build tương ứng).
- **Vẽ thiệp:** chờ font tải xong (`document.fonts.ready`) rồi mới vẽ, nếu không chữ có dấu sẽ ra font khác. Xuất ảnh JPEG chất lượng khoảng 0,9, mục tiêu dưới 1 MB để Zalo không nén mờ. Tên có emoji vẫn vẽ được, kiểm trên cả iPhone và Android.
- **Không có khoá bí mật nào:** web không gọi API trả phí nên không cần file `.env`.

## 12. Kiểm thử (bắt buộc, chạy bằng `npm test`)

**Bảng sao chiếu mệnh** (số dư khi chia tuổi mụ cho 9; đối chiếu xemlicham.com):

| Số dư | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 0 |
|---|---|---|---|---|---|---|---|---|---|
| Nam | La Hầu | Thổ Tú | Thuỷ Diệu | Thái Bạch | Thái Dương | Vân Hớn | Kế Đô | Thái Âm | Mộc Đức |
| Nữ | Kế Đô | Vân Hớn | Mộc Đức | Thái Âm | Thổ Tú | La Hầu | Thái Dương | Thái Bạch | Thuỷ Diệu |

**Ca kiểm tối thiểu:**
- 1990: tuổi mụ 38, dư 2 → nam Thổ Tú, nữ Vân Hớn. 1966: nam Thái Âm, nữ Thái Bạch. 1978: nam Thái Dương, nữ Thổ Tú.
- Ranh giới Tết: sinh 20/1/1990 → Kỷ Tỵ; sinh 9/2/1990 → Canh Ngọ (Tết Canh Ngọ là 27/1/1990). Thêm 12 ca ranh giới nữa: với mỗi con giáp, một ngày sinh ngay trước Tết và một ngày ngay sau Tết của cùng năm dương lịch.
- Màu hợp mệnh: mệnh Kim → bản mệnh trắng, xám, ghi, bạc; tương sinh vàng, nâu đất; hạn chế đỏ, cam, hồng, tím. Mệnh Thổ → tương sinh đỏ, hồng, cam, tím; hạn chế xanh lá. Kiểm đủ 5 mệnh.
- Tam Tai: Hợi, Mão, Mùi → 2027 là năm Tam Tai cuối; Dần, Ngọ, Tuất → Tam Tai 2028–2030.
- Năm Đinh Mùi bắt đầu 6/2/2027 và kết thúc 25/1/2028.
- Lịch Việt Nam khác lịch Trung Quốc: sinh 10/2/1985 → Ất Sửu (tuổi Sửu), vì Tết Ất Sửu ở Việt Nam là 21/1/1985; thư viện lịch Trung Quốc sẽ ra sai là Giáp Tý. Chạy thêm một bài kiểm so toàn bộ ngày Tết 1930–2030 của thư viện đang dùng với bảng ngày Tết Việt Nam.
- Mỗi con giáp có ít nhất 2 năm sinh được đối chiếu tay với xemlicham.com; lưu bảng vào `docs/doi-chieu.md`.
- Thiệp: tên dài 20 ký tự có dấu vẫn nằm gọn trong mọi mẫu; câu chúc dài nhất không tràn khung.
- Câu chúc (đọc `data/cau-chuc.json`): đủ 72 câu theo người nhận, 12 câu theo con giáp, 6 cặp câu đối; mỗi câu ≤ 115 ký tự; mỗi nhóm có đủ 5 chủ đề; `id` con giáp khớp RIG_IDS của bộ 3D; mỗi vế câu đối đúng 7 chữ; không có từ lóng, không có ký tự "~".
- Vẽ thử mọi mẫu thiệp với câu chúc dài nhất trong file và cặp câu đối dài nhất: không tràn khung, không đè logo.
- Logo: trên mọi mẫu, logo nằm đúng góc dưới phải, đủ 160 px, không bị chữ hay hình nào đè (kiểm bằng ảnh chụp từng mẫu với câu chúc dài nhất và tên dài nhất).
- Nội dung: quét toàn bộ văn bản trên web, không có từ lóng, không có ký tự "~", mục nào có dữ liệu thì phải có nguồn.

## 13. Phân công và thứ tự làm

| Việc | Ai làm | Hạn |
|---|---|---|
| `data/tuoi-2027.json` có nguồn + bảng đối chiếu | Claude | 21/12 |
| Thư viện 84 câu chúc (72 câu theo người nhận + 12 câu theo con giáp) | Claude soạn, chủ kênh duyệt | 21/12 |
| 36 ảnh con giáp (12 con × 3 dáng) render từ repo, 0 credit; file logo SVG + PNG cho thiệp | Claude | 22/12 |
| Bản thiết kế 6 mẫu thiệp V1 (bố cục, màu, vị trí chữ) | Claude, chủ kênh duyệt | 22/12 |
| Dựng web V1 | Cursor | 27/12 |
| Kiểm thử, soát nội dung, lên mạng | Claude + chủ kênh | 28/12 |

## 14. Kế hoạch nội dung kéo người vào trang

- Clip giới thiệu 15–20 giây: "Chọn con giáp, điền tên, nhận thiệp Tết gửi cả nhà", quay màn hình trang và con giáp 3D nhảy. Đăng cả 3 kênh, ghim lên đầu fanpage.
- Sửa caption 7 clip con giáp đã đăng (Tý, Sửu, Dần, Mão, Thìn, Tỵ, Ngọ): thêm link có UTM, ghim bình luận có link.
- 5 clip còn lại (Mùi, Thân, Dậu, Tuất, Hợi): kết bằng lời mời làm thiệp, caption có link.
- Bài fanpage: "Bình luận năm sinh, mình gửi thiệp" (trả lời bằng link `/tuoi/<con-giap>/`).
- Đẩy bài theo các mốc: Tết Dương lịch (1/1), 23 tháng Chạp (30/1), giao thừa (5/2), mùng 1–3 Tết (6–8/2), Rằm tháng Giêng (20/2).

## 15. Giai đoạn sau

- Thiệp video 8–10 giây (con giáp 3D nhảy mừng, tên chạy chữ), quay ngay trong trình duyệt.
- Xem tuổi cưới hỏi, làm nhà 2027 (Kim Lâu, Hoang Ốc), nối với loạt clip phong thuỷ nhà ở.

## 16. UX/UI cho người ít rành công nghệ (điện thoại trước)

Hồ sơ UX đầy đủ nằm ở file `.ux-profile.md` (đặt ở thư mục gốc project): phong cách Apple Native theo bộ nhận diện kênh, chuẩn dễ đọc WCAG 2.1 AAA, giọng văn ấm áp xưng "bạn", icon Lucide, danh sách những thứ bị cấm. Đọc file đó trước khi làm bất kỳ màn hình nào.

### 16.1 Nguyên tắc
1. **Một màn hình, một việc, một nút chính.** Nút chính cao 56 px, rộng gần hết màn hình, đặt ở nửa dưới (vùng ngón cái).
2. **Chọn bằng hình thay vì gõ** ở mọi chỗ có thể: chọn con giáp bằng lưới 12 ảnh, chọn giới tính bằng 2 nút lớn có hình, chọn mẫu thiệp bằng lưới ảnh xem trước, chọn người nhận bằng nút có hình (ông bà, bố mẹ, người yêu…).
3. **Chỉ gõ khi bắt buộc:** năm sinh (ô 4 chữ số, bật bàn phím số) và tên trên thiệp. Mỗi ô có nhãn hiện rõ phía trên, không dùng chữ gợi ý làm nhãn.
4. **Luôn biết mình đang ở đâu:** thanh bước bằng hình "Bước 1/3", nút "Quay lại" ở góc trên trái, không bao giờ để người dùng kẹt.
5. **Chữ to:** chữ thân ≥ 18 px, tiêu đề ≥ 24 px, nhãn phụ ≥ 16 px; mỗi đoạn tối đa 3 câu.
6. **Từ Hán Việt có giải nghĩa:** cạnh mỗi từ như Thái Tuế, Tam Tai, nạp âm, tương sinh, tương khắc có nút chữ "Định nghĩa" mở một câu giải thích bằng lời thường. Ví dụ: "Tam Tai: theo dân gian, là ba năm liền nhau được cho là nên cẩn trọng hơn."
7. **Không bất ngờ:** không popup khi vào trang, không âm thanh tự phát, không băng chuyền tự chạy, không bảng hỏi cookie.
8. **Nhanh trên máy yếu và mạng 4G:** màn hình đầu hiện trong 2,5 giây; mô hình 3D tải sau khi đã có kết quả, trong lúc tải hiện ảnh tĩnh của chính con giáp đó.
9. **Bề ngang:** thiết kế ở 375 px, kiểm thêm 360 px và 1280 px; không có cuộn ngang ở bất kỳ màn hình nào.

### 16.2 Các màn hình

| Màn hình | Nội dung | Nút chính |
|---|---|---|
| M0 Trang đầu | Logo kênh, câu "Tết này bạn muốn làm gì?", bảng chọn 6 mục (mục 6.2); bên dưới có 12 con giáp để xem tuổi, thiệp mẫu và nút "Gửi link web" | Ô có nhãn "Bắt đầu ở đây" hoặc "Thử tiếp" |
| M1 Năm sinh | Ô năm sinh 4 số. Không hỏi giới tính: chọn Nam \| Nữ ở trang kết quả (M2), chưa chọn thì hiện sao của cả hai | "Xem tuổi của tôi" |
| M1b Tháng sinh (chỉ hiện khi cần) | Hình tờ lịch tháng 1–2 với mốc Tết năm sinh của người đó; câu hỏi "Bạn sinh trước hay sau ngày [Tết năm đó]?" với 2 nút lớn; nút phụ "Tôi không nhớ" (lấy theo năm dương lịch, kèm ghi chú) | Một trong hai nút |
| M2 Kết quả lớp 1 | Như mục 5 | "Làm thiệp Tết" |
| M3 Xem thêm | 3 thẻ lớp 2 (mục 5) | Không có nút chính; cuối trang có "Làm thiệp Tết" |
| M4 Làm thiệp | 4 bước nhỏ trên cùng một màn hình cuộn dọc: chọn mẫu (lưới 2 cột) → chọn con giáp người nhận (lưới 3 cột, có tên dưới ảnh) → ô "Gửi" và "Từ" → chọn lời chúc (thẻ câu chúc từ `data/cau-chuc.json`, lọc theo người nhận bằng 6 nút có hình, nút "Đổi câu khác", "Tự viết"). Ảnh thiệp xem trước cập nhật ngay khi chọn | "Xem thiệp" |
| M5 Gửi thiệp | Ảnh thiệp to; nút "Gửi qua Zalo, Messenger…" (mở bảng chia sẻ của máy); nút phụ "Tải ảnh về"; nếu đang ở trình duyệt của Zalo/Facebook: chỉ ảnh to + nút "Tải ảnh về" + dòng "Nếu không tải được: nhấn giữ ảnh → Lưu ảnh"; dưới cùng: nút Follow fanpage và "Làm thêm thiệp cho người khác" | "Gửi thiệp" |

### 16.3 Hình giải thích cách tính

Mỗi phần có nút **"Cách tính"** mở một thẻ hình, theo cùng khuôn: 1 hình lớn + tối đa 3 câu ngắn + dòng nguồn + ghi chú tham khảo. Các hình này dùng lại cách trình bày đã có trong loạt clip 12 con giáp, để người xem kênh thấy quen.

| Phần | Hình giải thích |
|---|---|
| Vì sao tôi là tuổi Tỵ dù sinh năm 1990? | Dòng thời gian tháng 1–2/1990, mốc Tết 27/1/1990; bên trái mốc là con rắn (Kỷ Tỵ), bên phải là con ngựa (Canh Ngọ); một chấm cho ngày sinh của người xem |
| Sao chiếu mệnh tính thế nào? | 3 thẻ nối nhau: "2027 − 1990 + 1 = 38 tuổi mụ" → "38 chia 9 dư 2" → vòng 9 sao, ô số 2 sáng lên "Nam: Thổ Tú · Nữ: Vân Hớn". Số thay theo năm sinh của người xem |
| Thái Tuế là gì? | Vòng 12 con giáp, năm Mùi ở đỉnh; các tuổi phạm có viền nét đứt; ghi rõ nguồn nào ghi 4 tuổi, nguồn nào ghi 5 tuổi |
| Tam Tai là gì? | 4 tam giác nhóm tuổi trên vòng con giáp; thanh 3 năm Tam Tai của nhóm người xem trên trục năm |
| Mệnh và màu hợp | Vòng ngũ hành với hình tượng từng hành, mũi tên sinh (liền) và khắc (nét đứt); từ hành của người xem kéo ra 3 hàng màu |

### 16.4 Câu chữ mẫu

| Chỗ | Câu |
|---|---|
| Nhãn ô nên mở ở trang đầu | Bắt đầu ở đây / Thử tiếp |
| Nút xem tuổi | Xem tuổi của tôi |
| Lỗi năm sinh | Bạn nhập năm sinh 4 chữ số, ví dụ 1990. |
| Năm ngoài khoảng | Web đang hỗ trợ năm sinh từ 1930 đến 2026. |
| Nút làm thiệp | Làm thiệp Tết |
| Nút gửi | Gửi thiệp |
| Hướng dẫn lưu ảnh | Nhấn giữ vào ảnh thiệp, rồi chọn "Lưu ảnh". |
| Ghi chú tham khảo | Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên. |

### 16.5 Chủ kênh tự thử flow (sau khi Cursor dựng xong)
Thử trên điện thoại thật, mở link Vercel từ tin nhắn Zalo (để thử cả trình duyệt trong Zalo):
1. Vào trang, chạm ô "Xem tuổi 2027", nhập năm sinh của mình (không hỏi giới tính): kết quả lớp 1 hiện đúng con giáp, sao của cả Nam và Nữ, Thái Tuế, Tam Tai. Chọn Nam | Nữ ở trang kết quả thì chỉ còn sao của giới đó.
2. Thử năm sinh tháng 1–2 (ví dụ 1990): web hỏi thêm sinh trước hay sau Tết, kết quả đổi đúng Kỷ Tỵ hoặc Canh Ngọ.
3. Bấm "Xem thêm": 3 thẻ mở được, mỗi thẻ có nguồn và ghi chú tham khảo.
4. Bấm "Làm thiệp Tết", chọn mẫu Trời xanh mai vàng, con giáp người nhận, điền Gửi "Bố mẹ", Từ tên mình.
5. Chọn nhóm "Ông bà, bố mẹ" → nút "Bố mẹ": chỉ hiện câu dành cho bố mẹ; câu riêng của con giáp vừa chọn đứng đầu. Bấm "Đổi câu khác" vài lần.
6. Thử "Tự viết" và "Sửa câu này"; gõ quá 120 ký tự xem có chặn không.
7. Đổi sang mẫu Câu đối: bước lời chúc chuyển thành câu đối.
8. Bấm "Gửi thiệp", gửi thử cho chính mình qua Zalo và Messenger; mở ảnh xem chữ có dấu, logo góc dưới phải, tên miền.
9. Ghi lại chỗ nào khựng hoặc khó hiểu, gửi Claude cùng ảnh chụp màn hình.

### 16.6 Thử với người thật (trước khi lên mạng)
Nhờ 3 người lớn tuổi, ít dùng web, tự làm từ đầu đến khi gửi được một thiệp qua Zalo, không ai hướng dẫn. Đạt khi cả 3 người làm xong trong dưới 90 giây và không hỏi lại lần nào. Ghi lại chỗ họ dừng hay bấm nhầm, sửa rồi mới lên mạng.

## 17. Prompt khởi động cho Cursor

```
Đọc AGENTS.md, SPEC-xem-tuoi-2027.md và .ux-profile.md trong thư mục này. Câu chúc nằm sẵn ở data/cau-chuc.json. Đây là web tĩnh "Xem tuổi 2027" + thiệp Tết con giáp của kênh Lều báo Happy, cho người dùng ít rành công nghệ, dùng điện thoại.

Làm V1 theo mục 1: xem tuổi (mục 4), kết quả 2 lớp (mục 5), các màn hình và hình giải thích cách tính (mục 16), thiệp loại A và B với 6 mẫu ★ (mục 8), bộ nhận diện (mục 3), trang "Cách tính" (mục 10), kỹ thuật (mục 11), kiểm thử (mục 12).
Bốn nguyên tắc ở mục 0 là bắt buộc.

Trước khi code:
1. Tóm tắt kế hoạch bằng tiếng Việt: cấu trúc thư mục, thư viện âm lịch dùng, các bước.
2. Liệt kê chỗ còn mơ hồ. Chờ tôi xác nhận.

Yêu cầu:
- Không máy chủ, không lưu và không gửi tên, ngày sinh đi đâu.
- Câu chúc chỉ đọc từ data/cau-chuc.json (mục 8), không viết cứng trong code.
- Dữ liệu tử vi chỉ đọc từ data/tuoi-2027.json; nếu file thật chưa có thì dùng dữ liệu mẫu, đánh dấu rõ "MẪU", và không lên mạng khi còn dữ liệu mẫu.
- Màu chỉ lấy từ bảng ở mục 3.
- Viết test cho mọi ca ở mục 12, chạy được bằng npm test.
- Làm cho điện thoại trước, giao diện tiếng Việt. Mọi màn hình theo .ux-profile.md và mục 16; kiểm ở bề ngang 360, 375 và 1280 px.
- Sau mỗi phần: chạy test, commit, cập nhật PROGRESS.md.
```
