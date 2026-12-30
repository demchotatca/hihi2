# Bộ mẫu piano và guitar acoustic — dùng offline

Đây là các **mẫu từng nốt thu từ nhạc cụ thật**, dùng để tạo bàn phím/đàn hoặc chức năng học nốt. Các file đã nằm trong repo; không cần dùng CDN khi chạy. Bộ này không phải bài nhạc nền.

| ID | Bộ mẫu | Số file MP3 | Khoảng nốt thu trực tiếp |
| --- | --- | --- | --- |
| `piano` | Salamander Grand Piano, Yamaha C5 | 30 | A0–C8, chủ yếu cách nhau ba bán âm |
| `guitar-acoustic` | Acoustic guitar, University of Iowa qua tonejs-instruments | 37 | D2–D5, từng bán âm |

- `samples.json`: ánh xạ tên nốt → MIDI, đường dẫn, kích thước, SHA-256, thời lượng; chứa nguồn/giấy phép.
- `piano/*.mp3`, `guitar-acoustic/*.mp3`: file mẫu gốc từ các bản phân phối đã ghim commit.
- `sample-player.js`: helper Web Audio của dự án, không cần Tone.js/CDN.
- `thu.html`: trang nghe thử một nốt do người dùng chọn; không tự phát nhạc.
- `ATTRIBUTION.md`: ghi công và liên kết giấy phép. Giữ file này khi phân phối lại.

Mẫu piano trong gói là bản MP3 chọn một mẫu cho mỗi cao độ lấy từ kho Tone.js; **không phải toàn bộ bộ thu 16 lớp lực nhấn** của Salamander. Nốt nằm giữa các mẫu được phát bằng cách đổi tốc độ mẫu gần nhất. Trong A0–C8, piano cách mẫu gần nhất tối đa một bán âm. Với guitar, D2–D5 có mẫu trực tiếp; nếu phát xa vùng thu thì chất âm có thể thay đổi.

## Dùng helper

Tải metadata trước, rồi phát trong sự kiện chạm/bấm để trình duyệt cho phép mở âm thanh:

```html
<button id="note">Phát C4</button>
<script type="module">
import { RealInstrumentSamples } from './am-thanh/sample-player.js';
const sounds = await RealInstrumentSamples.open();
document.querySelector('#note').onclick = () => {
  sounds.play('piano', 'C4', { velocity: 0.75, hold: 1.5 });
};
</script>
```

Đường dẫn `import` cần chỉnh theo vị trí trang gọi. Module tự tìm `samples.json` bên cạnh nó, không phụ thuộc trang gọi ở thư mục nào.

```js
// Ví dụ độc lập cho một nốt guitar, gọi từ thao tác của người dùng:
await sounds.play('guitar-acoustic', 'E3', { velocity: 0.7, hold: 1.2 });
// Dừng các tiếng đang phát:
sounds.stopAll();
```

`play` nhận tên nốt như `C4`, `F#3`, `Bb2`, hoặc số MIDI 0–127. File `Fs3.mp3` nghĩa là `F#3`, `Ds4.mp3` nghĩa là `D#4`. Helper chỉ tải/giải mã mẫu cần dùng và giữ AudioBuffer trong bộ nhớ; không tải lại mỗi lần bấm nốt. Có thể dùng nhiều tiếng đồng thời. `hold` tính bằng giây; lực nhấn ở đây là thay gain trên một mẫu, không giả nhận có nhiều lớp velocity đã thu.

Trên APK 2.1, `fetch` local lấy bytes qua kho nội dung rồi `decodeAudioData`, nên không cần phụ thuộc vào MIME suy đoán của thẻ HTML audio. Trên web, bộ offline cache các MP3 như các tài nguyên khác. Không cần sửa Java chỉ để thêm bộ mẫu: thêm file, chạy `python3 congcu/cap_nhat.py`, commit/push; ứng dụng sẽ tải thêm phần mới khi cập nhật. Muốn có sẵn ngay trong lần cài đầu tiên thì đóng gói APK mới từ manifest mới.

## Nguồn và quyền sử dụng

Xem [ATTRIBUTION.md](ATTRIBUTION.md). Giấy phép sample được upstream công bố là **Creative Commons Attribution 3.0**. Cần giữ ghi công/nguồn/giấy phép khi dùng hoặc phân phối; giấy phép sample không biến mã nguồn, ảnh game hay toàn bộ dự án thành CC BY.

Các file MP3 được giữ nguyên bytes so với kho nguồn. Không cắt, chuẩn hóa lại hoặc đổi định dạng trong lần nhập này. Việc chuyển cao độ/gain/envelope do helper thực hiện lúc phát không sửa file nguồn trên đĩa.
