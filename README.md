# Khoa học

Tài liệu 5 môn từ lớp 1 đến lớp 12 bằng tiếng Việt: Toán, Tiếng Anh, Vật lí, Hóa học, Sinh học.

- **Web:** https://demchotatca.github.io/hihi2/
- **App Android:** [KhoaHoc.apk](https://github.com/demchotatca/hihi2/raw/main/tai/KhoaHoc.apk) (Android 6 trở lên)
- **Các lần cập nhật:** [THAYDOI.md](THAYDOI.md)

## Bản chữ cho AI đọc

Gửi link dưới cho GPT hoặc AI khác. Công thức viết bằng LaTeX trong dấu `$`.

| Môn | Link |
| --- | --- |
| Toán | https://raw.githubusercontent.com/demchotatca/hihi2/main/md/toan.md |
| Tiếng Anh | https://raw.githubusercontent.com/demchotatca/hihi2/main/md/anh.md |
| Vật lí | https://raw.githubusercontent.com/demchotatca/hihi2/main/md/li.md |
| Hóa học | https://raw.githubusercontent.com/demchotatca/hihi2/main/md/hoa.md |
| Sinh học | https://raw.githubusercontent.com/demchotatca/hihi2/main/md/sinh.md |

## Cách cập nhật

1. Sửa bài trong `noidung/*.txt`, thêm hoặc xóa ảnh trong `anh/`. Không sửa tay các file `.html` và `md/`, vì chúng được tạo tự động.
2. Chạy `python3 congcu/cap_nhat.py`. Lệnh này dựng lại web, ghi `manifest.txt` và `THAYDOI.md`.
3. Commit và push.

App đọc `manifest.txt` (mỗi dòng gồm mã SHA-256, kích thước, đường dẫn), so với bản trong máy, chỉ tải file mới hoặc đã đổi và xóa file đã bỏ. Không cần cài lại app khi nội dung đổi.

Thêm ảnh mà quên chạy bước 2 thì app sẽ không thấy ảnh đó.

Ký hiệu trong `noidung/`: `#` cấp, `=` nhóm, `##` bài, `-` ý, `f` công thức, `v` ví dụ, `n` chỗ hay sai, `t` hàng của bảng, `s` hình trong `congcu/hinh.py`, `b câu hỏi || đáp án` bài tập.

## Thành phần khác

Công thức hiển thị bằng [KaTeX](https://katex.org) (giấy phép MIT), chữ Be Vietnam Pro (SIL OFL). Mã nguồn app ở thư mục `app/`.
