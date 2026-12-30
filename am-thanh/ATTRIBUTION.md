# Ghi công mẫu âm thanh

## Piano

- Bộ mẫu: **Salamander Grand Piano**, thu từ piano Yamaha C5.
- Tác giả: **Alexander Holm**.
- Bản MP3 lấy từ kho **Tonejs/audio**, thư mục `salamander`.
- Nguồn: https://github.com/Tonejs/audio/tree/efd8296360f9526e379bfbe5c1698ff54d6a1d34/salamander
- Thông tin upstream: https://github.com/Tonejs/audio/blob/efd8296360f9526e379bfbe5c1698ff54d6a1d34/salamander/README
- Giấy phép được upstream công bố: **Creative Commons Attribution 3.0 Unported**, https://creativecommons.org/licenses/by/3.0/
- Trong gói này: 30 mẫu MP3 từng cao độ, không phải toàn bộ các lớp velocity/noise/resonance của bộ Salamander gốc.

## Guitar acoustic

- Nguồn thu được upstream ghi là **University of Iowa Electronic Music Studios**.
- Trang nguồn thu: http://theremin.music.uiowa.edu/
- Bộ tuyển chọn/chỉnh mẫu: **tonejs-instruments**, **Nicholaus P. Brosowsky** và các tác giả mẫu gốc được ghi trong kho nguồn.
- Nguồn file: https://github.com/nbrosowsky/tonejs-instruments/tree/622c2f1c32c8cfce4158ddc3eb26e518ddef37e5/samples/guitar-acoustic
- Bảng nguồn thu: https://github.com/nbrosowsky/tonejs-instruments/blob/622c2f1c32c8cfce4158ddc3eb26e518ddef37e5/sample-source-info.txt
- Công bố giấy phép của bộ sample: https://github.com/nbrosowsky/tonejs-instruments/blob/622c2f1c32c8cfce4158ddc3eb26e518ddef37e5/LICENSE.md
- Giấy phép sample được kho tuyển chọn công bố: **Creative Commons Attribution 3.0**, https://creativecommons.org/licenses/by/3.0/
- Trong gói này: 37 mẫu MP3 D2–D5.

## Thay đổi trong dự án này

Các MP3 được sao chép nguyên bytes; tên thư mục được sắp xếp lại, có thêm bảng ánh xạ, thông tin kiểm tra và helper phát local. Không lấy lại mã loader của Tone.js hoặc tonejs-instruments. Khi phát nốt không có mẫu trực tiếp, helper có thể chuyển cao độ mẫu gần nhất, chỉnh gain và envelope tại thời gian chạy.

Hãy giữ thông tin ghi công này cùng bộ mẫu khi phân phối lại. Xem điều kiện đầy đủ tại liên kết CC BY 3.0 ở trên. Phạm vi giấy phép này là các mẫu được nêu, không phải toàn bộ mã/ảnh/game của hihi2.
