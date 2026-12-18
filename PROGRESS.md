# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs: `AGENTS.md`, `SPEC-xem-tuoi-2027.md`, `.ux-profile.md`
- [x] Scaffold Vite + React + TypeScript + Vitest
- [x] `three@0.186.1` trong dependencies
- [x] `vendor/remotion-econ/src/rigCore.ts` với RIG_IDS (Tý=`tys`, Tỵ=`tyr`) — bản đầy đủ chờ chép từ xemtuoi-assets
- [x] `data/cau-chuc.json` (file thật từ upload; chờ duyệt câu chữ)
- [x] `data/tuoi-2027.json` bản **MẪU**
- [x] `src/brand/happy.ts`, `src/config/lien-ket.ts` + check build chặn `#`
- [x] Âm lịch Hồ Ngọc Đức + sao / Thái Tuế / Tam Tai / mệnh-màu
- [x] Test mục 12 (một phần); test cau-chuc sẽ **fail** vì lệch `ty`/`ti` vs `tys`/`tyr`
- [x] Màn M0, M1/M1b, M2 lớp 1 khung; trang Cách tính
- [x] `TODO-THAY.md`

## Đang dở

- Chờ `~/Projects/xemtuoi-assets` (vendor đủ + HUONG-DAN) — không có trên máy cloud
- Sửa id Tý/Tỵ trong `cau-chuc.json` (Claude/chủ kênh)
- Màn thiệp M4–M5, lớp 2, 6 mẫu ★

## Chưa làm (V1)

- 6 mẫu thiệp canvas + chia sẻ Zalo
- Lớp 2 (3 thẻ) + hình Cách tính
- 12 trang `/tuoi/<id>/`
- Điền link fanpage / Messenger / playlist
- Thay data MẪU khi Claude giao (21/12)
