# Làm Nhạc

App soạn và tập nhạc trong lưới offline, mở bằng `data-open="nhac"`. Không phải App 1/2/3 và không đụng `app1/2/3.json`.

| File | Vai trò |
| --- | --- |
| `js/ly-thuyet.js` | Hàm thuần: tên nốt, 36 loại hợp âm x 12 nốt gốc, thế bấm guitar, dò hợp âm/giọng, vòng hợp âm, kiểu đệm, MIDI, `pack`/`unpack` |
| `js/tieng.js` | Web Audio, dùng mẫu thật ở `am-thanh/`; cắt khoảng lặng đầu mẫu để không trễ; vang phòng tự sinh, lọc theo lực (giả lập, mẫu chỉ có một lớp lực), trái phải. Cài đặt ở `ui.am` |
| `js/may-choi.js` | Phát, lặp, gõ phách, đổi tốc độ |
| `js/ban-nhac.js` | Khắc bản nhạc và TAB từ danh sách nốt |
| `js/kho.js` | Lưu localStorage, khoá `nhac.v1.*` |
| `js/app.js` | Giao diện, sửa nốt, đàn cảm ứng, thu, tập |
| `bai/` | 32 bài có sẵn và `index.json` |

## Quy ước
- 96 tick một nốt đen. Nốt `{t,d,p,v,h}`: đầu, dài, cao độ MIDI, lực, tay (0 phải, 1 trái).
- Mảng `notes` và từng nốt là bất biến: sửa thì tạo bản mới, mọi thay đổi đi qua `sua()` để có hoàn tác.
- Bài thư viện không bị ghi đè; sửa nốt đầu tiên sẽ tạo bản riêng.
- APK không có trình tải/chọn file cho app này nên ẩn Xuất/Nhập file; dùng Chép/Dán mã bài. Bài trong APK nằm ở localStorage của WebView, xoá dữ liệu app là mất.

## Thêm bài
`congcu/nhac/`: `ds.tsv` (file nguồn Mutopia), `nhac.ily` (trải dấu nhắc lại), `nhac0.ily` (không trải, cho bài lỗi khi trải), `doi_bai.py` (MIDI sang JSON). Ghi thêm giấy phép vào `GHI-CONG.md`.

## Kiểm tra
`node tests/nhac.mjs`
