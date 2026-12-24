# Trang web của Phạm Thị Thanh Thu

Trang tĩnh song ngữ Anh–Việt, dựng bằng Astro 7, Tailwind CSS 4 và JavaScript thuần. Không cần máy chủ hay cơ sở dữ liệu.

## Đưa lên GitHub Pages

1. Tạo repository **Public**. Tên `<username>.github.io` cho địa chỉ `https://<username>.github.io/`; tên khác cho địa chỉ `https://<username>.github.io/<tên-repo>/`. Cả hai đều chạy được mà không cần sửa mã.
2. Vào **Settings > Pages > Source**, chọn **GitHub Actions**.
3. Đưa toàn bộ thư mục này lên nhánh `main`, gồm cả `.github` và `package-lock.json`, trừ `node_modules` và `dist`.
4. Xem tiến trình ở tab **Actions**. Nếu bật Pages sau khi đưa mã lên, hãy chạy lại workflow.

Tên miền riêng: nhập tại **Settings > Pages > Custom domain**, trỏ DNS theo hướng dẫn của GitHub, rồi chạy lại workflow.

## Sửa nội dung

| Muốn sửa | Tệp |
|---|---|
| Lời văn | `content/en.json`, `content/vi.json` (luôn sửa cả hai) |
| Dự án | `data/projects.json` |
| Công bố, luận văn, bản thảo | `data/citations.json`, rồi chạy `npm run citations` |
| Bài viết thời cao học | `data/writings.json` |
| Bài học đã soạn | `data/teaching.json` |
| Bát Đức, Đệ Tử Quy, Ngũ Thường | `data/classics.json` |
| Học vấn, học bổng, công cụ | `data/credentials.json` |
| Email, LinkedIn, ORCID, PGP | `data/contact.json` |
| Sơ đồ hành trình | `data/trajectory.json` |
| Màu, phông | `design/tokens.css` và `tailwind.config.mjs` (phải giống nhau) |

Trang Liên hệ chỉ xuất hiện khi đã có email. Khi một bài được công bố, điền `title`, `year`, `venue`, `doi`, rồi đặt `status` là `published` và `confirmed` là `true`.

## Chạy trên máy

Cần Node.js 22.12 trở lên.

```
npm install
npm run dev         # xem thử, tự cập nhật khi sửa
npm run check       # kiểm tra dữ liệu, build, kiểm tra bản build
npm run citations   # cập nhật chuỗi APA và BibTeX trong data/citations.json
```

Xem thử cả trang Liên hệ khi chưa có email: `PREVIEW=1 npm run dev`.

## Cấu trúc

```
content/                  lời văn EN và VI
data/                     dự án, học vấn, trích dẫn, bài học, sơ đồ
design/                   màu, chữ, đặc tả giao diện
scripts/                  kiểm tra dữ liệu và bản build
src/layouts/              khung trang
src/pages/                tiếng Anh; src/pages/vi/ là tiếng Việt
src/views/                nội dung từng trang, dùng chung cho hai ngôn ngữ
src/components/ui/        thẻ, nhãn, menu, nút đổi ngôn ngữ
src/components/interactive/  các module tương tác (xem INTERACTIVE_SPEC.md)
src/scripts/              JavaScript thuần
src/styles/               global.css, interactions.css
```
