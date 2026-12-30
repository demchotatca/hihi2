# Khoa học

Tài liệu 5 môn từ lớp 1 đến lớp 12 bằng tiếng Việt: Toán, Tiếng Anh, Vật lí, Hóa học, Sinh học.

- **Hướng dẫn Claude / GPT:** [CLAUDE.md](CLAUDE.md) — cấu trúc ba game, lưu dữ liệu riêng, cập nhật tải tiếp, cách dựng/phát hành.
- **Mẫu piano và guitar thật:** [am-thanh/README.md](am-thanh/README.md) · [Nghe từng nốt](https://demchotatca.github.io/hihi2/am-thanh/thu.html).
- **Web:** https://demchotatca.github.io/hihi2/
- **App Android:** [KhoaHoc.apk](https://github.com/demchotatca/hihi2/raw/main/tai/KhoaHoc.apk) (Android 6 trở lên)
- **Làm Nhạc:** https://demchotatca.github.io/hihi2/nhac/ — soạn nhạc, đàn piano/guitar, hợp âm ([hướng dẫn](nhac/README.md), [ghi công](nhac/GHI-CONG.md)).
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

## Bộ chọn ứng dụng offline

Trang đầu có lưới 12 Sứ Quân (App 1), Anh Hùng Và Quái Vật (App 2), Plants vs. Zombies (App 3) và Khoa học. Toàn bộ 219 bài học và các link Markdown cũ vẫn giữ. Bản Khoa học riêng ở `khoahoc/index.html`.

Nguồn game: `demchotatca/12sq`, commit `b880abc069a996820982970b78067e0fa62ebabc`, thư mục `choi-486255322fccf428/`; lõi ở `ma-nguon/12sq.js`. Không dùng trang thông báo của nhánh main. Mã game và bảng hoạt ảnh được giữ; lớp khởi động và lưu trữ được chuyển sang offline. Các sheet ảnh đang dùng và dữ liệu map/trang bị đã xuất từ kho riêng của chủ dự án vào `app1/`. Không kèm khóa ký APK, mật khẩu, token hay dữ liệu tài khoản người chơi.

- `app1/`: mã lõi, ảnh chung, bảng dữ liệu và App 1.
- `app2/index.html`: mở game Anh Hùng Và Quái Vật với cùng thư viện ảnh, nhưng kho lưu riêng.
- `app3/`: PVZ đúng phiên bản đã chỉ định, dùng ảnh trong gói.
- `save-store.js`: tách dữ liệu ba game. Bản Android ghi `app1.json`, `app2.json`, `app3.json` bằng AtomicFile; bản web lưu ba JSON riêng trong localStorage.
- Mục **Dữ liệu của tôi** có Xuất/Nhập cho từng app. Nhập sai số app bị từ chối.

APK chứa sẵn nội dung và ảnh, mở lần đầu cũng không cần mạng. Bản web chạy qua HTTP/HTTPS; không mở trực tiếp bằng file://. Trên web, lần đầu cần tải gói xuống; nút dùng offline sẽ lưu toàn bộ tài nguyên khi hỗ trợ Cache Storage.

Chạy `python3 congcu/cap_nhat.py` sau khi sửa bài học hoặc tài nguyên; lệnh này giữ lưới ứng dụng và cập nhật `manifest.txt`. Lệnh dựng Android ở `app/dong_goi.sh`; dùng khóa riêng đã giữ, không commit khóa hoặc mật khẩu.

## Cập nhật có tải tiếp (APK 2.1)

`KhoNoiDung.java` là bộ cập nhật đang dùng trong APK. File có sẵn trong APK hoặc đã tải đúng mã thì được dùng lại. Mỗi file mới được kiểm tra kích thước và SHA-256, ghi hoàn chỉnh rồi đổi tên thành mốc lưu bền ngay; không đợi đủ 20 file mới ghi mốc. Thoát khi đã tải 26/100 file thì mở lại chỉ tải 74 file còn thiếu. File đang tải dở có thể tải lại riêng file đó.

APK kiểm tra bản mới khi mở ứng dụng và có nút **Kiểm tra cập nhật**. File tải thành công nằm trong thư mục nội dung riêng và giữ qua các lần mở. Bản mới chỉ được áp dụng khi đủ file và trở về lưới ứng dụng; không tải lại trang nếu nội dung không đổi. Sau khi áp dụng mới xóa các tài nguyên không còn dùng. `app1.json`, `app2.json`, `app3.json` nằm ngoài kho tài nguyên và không bị bộ cập nhật xóa.

Web dùng cùng nguyên tắc trong `offline-sw.js`: lưu từng file đã xác minh vào Cache Storage, giữ phần đã tải nếu lỗi/mất mạng/hết dung lượng, và tự tiếp tục một lượt tải còn dang dở khi mở lại. Bản đầy đủ của cơ chế cache cũ cũng được dùng lại, không bắt tải lại. Chỉ file mới hoặc đổi mới cần lấy từ mạng.
