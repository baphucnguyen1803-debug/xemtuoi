@AGENTS.md

## Quy trình
- Mọi thay đổi: chạy npm test và npm run build:pages, pass mới commit.
- Push thẳng lên main của origin (GitHub). GitHub Actions tự deploy GitHub Pages.
- Không commit thay đổi trong public/og và public/tuoi do build tự sinh, trừ khi đổi ảnh og có chủ đích.
