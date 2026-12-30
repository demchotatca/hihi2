# Hướng dẫn Claude / GPT làm việc với hihi2

Đọc file này trước khi sửa, sau đó đọc mã hiện tại của phần cần sửa. Đây là tài liệu bàn giao dự án, không phải một bản game demo.

## 1. Kho và số ứng dụng

- Kho làm việc chính: https://github.com/demchotatca/hihi2
- Web: https://demchotatca.github.io/hihi2/
- App 1 = **12 Sứ Quân / 12SQ**.
- App 2 = **Anh Hùng Và Quái Vật**.
- App 3 = **Plants vs. Zombies / PVZ**.
- **Khoa học là mục riêng**, không đổi tên thành App 2; giữ đủ 219 bài thuộc Toán, Tiếng Anh, Vật lí, Hóa học, Sinh học.
- **Làm Nhạc là mục riêng** ở `nhac/` (soạn, tập, hợp âm, bài Beethoven/Mozart), không phải App 4. Đọc [nhac/README.md](nhac/README.md) trước khi sửa. Dữ liệu ở localStorage khoá `nhac.v1.*`.
- Bộ âm thanh piano/guitar ở `am-thanh/`; đây là tài nguyên để tích hợp, không thay thế một trong ba game.

Game gốc đã được tích hợp vào hihi2. Không đọc nhánh main của `demchotatca/12sq` rồi kết luận rằng không có game: nhánh đó đã chuyển sang thông báo ngừng hoạt động. Mốc nguồn cũ để đối chiếu là `b880abc069a996820982970b78067e0fa62ebabc`, thư mục `choi-486255322fccf428/`, lõi `ma-nguon/12sq.js`, PVZ `choi-486255322fccf428/app3/`. Mã đang bảo trì là mã trong **hihi2**, đã có các chỉnh sửa offline sau mốc đó.

## 2. Bản đồ mã nguồn

| Đường dẫn | Vai trò |
| --- | --- |
| `congcu/menu.html` | Nguồn HTML của lưới chọn ứng dụng; được chép ra `index.html` khi dựng |
| `suite.js`, `suite.css` | Mở/đóng iframe, quay về lưới, giao diện và Xuất/Nhập dữ liệu |
| `app1/index.html` | Khởi động 12SQ bằng tài nguyên local |
| `app1/12sq.js` | Lõi 12SQ, nhân vật, bản đồ, trận đấu |
| `app1/hv.js`, `app1/hvdata.js`, `app1/st.js` | Game và dữ liệu Anh Hùng Và Quái Vật |
| `app2/index.html` | Trang vào App 2; dùng `<base href="../app1/">` để đọc chung mã/ảnh, nhưng file lưu riêng |
| `app1/anh/anh12sq1/` | Sheet ảnh, khung UI, nhân vật, quái, kỹ năng, địa hình đã gom local |
| `app1/offline-definitions.json` | Bản map, item_edits, game_config, hv_names dùng trong offline |
| `app1/offline-runtime.js` | Đọc dữ liệu offline, đổi URL kho ảnh thành đường dẫn local, giữ sửa đổi local |
| `app3/` | Mã, dữ liệu và ảnh PVZ gốc đã tích hợp |
| `save-store.js` | Tách bộ lưu trữ của từng game trước khi mã game chạy |
| `offline-sw.js`, `offline-ui.js` | Bộ tải tiếp trên web và UI cập nhật chung web/Android |
| `app/src/com/demchotatca/khoahoc/ManHinh.java` | Android WebView, cầu nối lưu dữ liệu, Xuất/Nhập, UI cập nhật |
| `app/src/com/demchotatca/khoahoc/KhoNoiDung.java` | Bộ cập nhật nội dung đang dùng trong APK 2.1 trở lên |
| `app/src/com/demchotatca/khoahoc/DongBo.java` | Bộ đồng bộ cũ còn giữ trong nguồn; không phải đường chạy cập nhật của APK mới |
| `noidung/*.txt`, `congcu/cap_nhat.py` | Nguồn bài học và công cụ dựng Khoa học, Markdown, manifest |
| `khoahoc/` | Bản Khoa học riêng cho ô trong menu, được tạo lại bởi công cụ dựng |
| `am-thanh/README.md`, `am-thanh/samples.json` | Cách dùng bộ âm thanh thật và danh sách mẫu |

Giữ mã/ảnh game thật. Không thay bằng hình CSS, sprite giả hoặc dựng lại game demo khi yêu cầu là sửa game hiện có.

## 3. Ba file lưu dữ liệu game

Trên APK: thư mục riêng của ứng dụng chứa **`app1.json`, `app2.json`, `app3.json`**. Mỗi file là một JSON envelope:

```json
{"version":1,"app":1,"storage":{"some-key":"giá trị dạng chuỗi"}}
```

- `version` là phiên bản định dạng lưu; `app` phải khớp 1/2/3; mọi giá trị trong `storage` là chuỗi.
- `save-store.js` được nạp trước mã game với `data-app="1"`, `2` hoặc `3`.
- Trên Android, nó gọi `OfflineData.readSave(app)` / `writeSave(app, text)`; Java ghi bằng `AtomicFile`.
- Trên web, cùng envelope nằm trong ba khóa localStorage gốc `offline.app1`, `offline.app2`, `offline.app3`.
- Trong từng iframe, `localStorage` đã được adapter tách riêng. Không dùng mẹo ghi trực tiếp vào localStorage của trang cha để chia sẻ dữ liệu giữa game.
- 12SQ dùng `G.data.sq12`; App 2 dùng `G.data.hv` và cần bộ lõi để vẽ; PVZ dùng `PVZStore`. Đọc mã adapter trước khi thay đổi cách lưu.
- Nút Xuất/Nhập ở lưới tạo hoặc đọc đúng file của app được chọn; kiểm tra số `app` trước khi nhập. Không tự ghi đè cả ba app khi chỉ sửa một app.
- Bản lưu online cũ chưa tự chuyển sang bản offline. Không coi dữ liệu Supabase của mọi tài khoản là dữ liệu của một người dùng.

## 4. Cập nhật offline: giữ file đã tải

Định dạng `manifest.txt`: dòng chú thích `#phienban`, `#ngay`, sau đó mỗi dòng là:

```text
<sha256> <kích_thước_byte> <đường_dẫn_tương_đối>
```

**Nguyên tắc cần giữ:** tải xong 26/100 file rồi thoát thì mở lại chỉ tải 74 file còn thiếu. File mới hoặc đã đổi mới cần tải. File đang tải dở có thể tải lại riêng file đó.

### Android 2.1+

- APK chứa sẵn tài nguyên; không chép/tải lại toàn bộ gói mỗi lần mở.
- `KhoNoiDung` dùng lại file trong APK khi mã khớp; file mới lưu ở thư mục `content/blobs/<sha256>`.
- Sau khi kiểm tra đủ kích thước và SHA-256, file được ghi hoàn chỉnh và đổi tên ngay. Tên file blob chính là mốc bền của từng file đã tải xong.
- `target.txt` giữ danh sách đang tải; `ready.txt` chỉ xuất hiện khi đủ file; `active.txt` là bản đang dùng.
- File cũ vẫn dùng được khi tải bản mới bị ngắt. Chỉ áp dụng bản đủ file, khi đã về lưới; không tự nạp lại trang đang chơi.
- Mở ứng dụng sẽ kiểm tra/cố tiếp tục cập nhật; có nút **Kiểm tra cập nhật**. Nếu nội dung không đổi thì không tải file và không nạp lại trang.
- Chỉ dọn blob không còn dùng sau khi áp dụng đủ bản mới. Không xóa/đổi ba file lưu người chơi.
- `ManHinh.java` đọc nội dung thông qua `content.mo(...)`, không đọc cứng mọi thứ từ Assets sau khi đã có cập nhật.

### Web

- `offline-sw.js` dùng cache bền `hoc-choi-files-v1` cho blob và `hoc-choi-meta-v1` cho metadata; shell có cache riêng.
- Không xóa cache những file đã tải chỉ vì tải lỗi, mất mạng hoặc hết quota.
- Phải tiếp tục theo danh sách các mã file đã có, không dựa vào một bộ đếm chưa lưu.
- Khi mở lại, `offline-ui.js` hỏi trạng thái và tiếp tục một lượt còn dang dở.
- Giữ phiên bản offline cũ đến khi phiên bản mới đủ file. `window.__suiteDeferUpdate` (định nghĩa trong `suite.js`) chờ về lưới trước khi áp dụng.
- Cache đầy đủ của bộ cũ `hoc-choi-full-*` cũng được xác minh và dùng lại, không bắt tải lại từ mạng.
- Quota trình duyệt vẫn có thể giới hạn dung lượng; phần tải thành công phải được giữ để thử tiếp.

Các lệnh nối UI: `get-offline-status`, `download-offline` (gửi `version:2`), `apply-offline`. Các sự kiện chính: `offline-status`, `offline-progress`, `offline-complete`, `offline-current`, `offline-error`, `offline-applied`. Cầu nối Android: `updateContent()`, `applyContent()`, callback JS `__nativeUpdate` với `phase` tương ứng.

## 5. Sửa bài học / thêm file / phát hành

1. Đọc đúng mã đang chạy. Sửa bài học trong `noidung/*.txt`, lưới trong `congcu/menu.html`. Các file HTML và `md/` của Khoa học là bản tạo ra, không sửa tay rồi bỏ qua nguồn.
2. Thêm/sửa tài nguyên trong repo. Với âm thanh, xem `am-thanh/README.md`; giữ nguồn và thông tin ghi công.
3. Chạy `python3 congcu/cap_nhat.py` tại thư mục repo. Lệnh này giữ lưới, dựng lại Khoa học, cập nhật SHA/kích thước, manifest và THAYDOI.
4. Kiểm tra cần thiết, xem diff, commit/push. Thay đổi nội dung/ảnh/âm thanh có trong manifest sẽ được APK 2.1 tải thêm; không cần phát hành APK mới chỉ để thêm tài nguyên.
5. Khi sửa mã Java, manifest Android hoặc cầu nối native thì phải dựng và ký APK mới; tăng `versionCode` cho bản Android mới.

Không commit file `.p12`, mật khẩu hay token. Dùng lại khóa ký riêng hiện có nếu muốn cài đè bản cũ; package Android là `com.demchotatca.khoahoc`. Cách đóng gói hiện có trong `app/dong_goi.sh`; môi trường dựng cần Java, Android SDK/build tools và dex tool tương ứng. Không hardcode mật khẩu vào lệnh hoặc mã nguồn.

## 6. Kiểm tra đã có

Chạy từ thư mục gốc:

```sh
node tests/save-isolation.cjs
node tests/offline-resume.cjs
node tests/nhac.mjs
```

Bài Java độc lập (cần JDK):

```sh
mkdir -p /tmp/hoc-content-test
javac -d /tmp/hoc-content-test app/src/com/demchotatca/khoahoc/KhoNoiDung.java tests/KhoNoiDungTest.java
java -cp /tmp/hoc-content-test com.demchotatca.khoahoc.KhoNoiDungTest
```

Các kiểm tra bao gồm: 26/100 bị ngắt rồi tải từ file 27; không tải file không đổi; chỉ tải một file sửa; xóa file bị gỡ; từ chối dữ liệu tải sai; khởi động lại; không đụng dữ liệu chơi. Khi sửa bộ cập nhật, chạy lại các bài này.

## 7. Âm thanh thật

Đọc tiếp [am-thanh/README.md](am-thanh/README.md). Bộ mẫu là từng nốt thu từ piano và guitar acoustic, không phải bài nhạc nền. Có JSON ánh xạ tên nốt, MIDI và file, helper Web Audio tải local theo nhu cầu, cùng trang nghe từng nốt `am-thanh/thu.html`. Không tự thay sample thật bằng oscillator rồi gọi là âm thanh thật. Giấy phép sample và giấy phép mã/game là những phạm vi khác nhau.
