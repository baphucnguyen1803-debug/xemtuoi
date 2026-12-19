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

## Test / build

- `npm test`: **122/122 pass**
- `npm run build:pages`: OK — `dist/index.html` tiền tố `/xemtuoi/`, có `404.html` + `.nojekyll`
- `vite build` + `check-data-mau`: OK
- `npm run build` (kèm check-lien-ket): vẫn **fail có chủ đích** khi link `#`

## Đang chờ

- [ ] Link fanpage / Messenger / playlist trong `lien-ket.ts`
- [ ] Chủ kênh duyệt nội dung `tuoi-2027.json`
