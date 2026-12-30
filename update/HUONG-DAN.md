# Thư mục cập nhật tool (update/)

Mỗi tool có một thư mục riêng, link KHÔNG đổi qua các lần cập nhật:

```
update/tkk-export-pro/version.json      ← thông tin phiên bản mới nhất
update/tkk-export-pro/TKK_EXPORT_PRO.rbz ← file tool mới nhất
```

Link cố định để tool tự cập nhật đọc:
- `https://<tên miền>/update/<id>/version.json`
- `https://<tên miền>/update/<id>/<file .rbz>`
- Danh sách tất cả tool: `https://<tên miền>/update/tools.json`

## Ra bản mới (ví dụ Export Pro 2.6)
1. Mở thư mục `update/tkk-export-pro` trên GitHub, bấm **Add file → Upload files**, kéo file `TKK_EXPORT_PRO.rbz` mới vào (giữ đúng tên để ghi đè), bấm **Commit changes**.
2. Mở `version.json`, bấm biểu tượng bút chì, sửa `"version": "2.6"`, `"date"`, `"notes"` (ghi chú bản mới), bấm **Commit changes**.
3. Khoảng 1–2 phút sau web và tool tự cập nhật đều thấy bản mới. Nút Tải xuống trên web tự trỏ vào file này.

## Thêm tool mới (ví dụ TKK Stair)
Tạo thư mục `update/tkk-stair/` gồm `TKK_STAIR.rbz` và `version.json` (chép từ tool khác rồi sửa), thêm một dòng vào `update/tools.json`.

Lưu ý: mỗi file phải dưới 100 MB. File ở đây ai cũng tải được, tool trả phí vẫn cần KEY từ TKK Center.
