# PROGRESS — Xem tuổi 2027

## Đã làm

- [x] Docs: `AGENTS.md`, `SPEC-xem-tuoi-2027.md`, `.ux-profile.md`
- [x] Scaffold Vite + React + TypeScript + Vitest; `three@0.186.1`
- [x] `vendor/remotion-econ/src/rigCore.ts` RIG_IDS (`tys`/`tyr`) — chờ copy đủ từ xemtuoi-assets
- [x] `data/cau-chuc.json` thật; `data/tuoi-2027.json` **MẪU**
- [x] Âm lịch Hồ Ngọc Đức + sao / Thái Tuế / Tam Tai / mệnh-màu + test mục 12
- [x] `lien-ket.ts` (`#`) + `scripts/check-lien-ket.mjs` chặn build lên mạng
- [x] M0, M1/M1b, M2 lớp 1; trang Cách tính
- [x] M4 làm thiệp (6 mẫu ★ chọn được) + M5 vẽ canvas / chia sẻ / tải
- [x] `TODO-THAY.md`

## Đang dở / chờ

- [ ] Chép `~/Projects/xemtuoi-assets` (không có trên máy cloud) — HUONG-DAN + vendor đủ
- [ ] Sửa id Tý/Tỵ trong cau-chuc: `ty`→`tys`, `ti`→`tyr` (Claude/chủ kênh)
- [ ] Lớp 2 (3 thẻ) + hình Cách tính 16.3
- [ ] Hoàn thiện bố cục 6 mẫu thiệp theo bản thiết kế Claude (22/12)
- [ ] 12 trang `/tuoi/<id>/` + OG
- [ ] Điền link fanpage / Messenger / playlist
- [ ] Thay data MẪU khi Claude giao (21/12)

## Test

`npm test`: 49 pass / 1 fail cố ý (RIG_IDS vs cau-chuc).
