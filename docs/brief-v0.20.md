# Yêu cầu v0.20 (Kit đã duyệt): ảnh bìa trang chủ, phân biệt đường điểm cùng màu

Đọc `CLAUDE.md` trước. **Trình bày kế hoạch trước khi sửa.** Làm 1 đợt, xong chạy `npm run build`, `npm run typecheck` rồi commit "v0.20".

Không thêm thư viện npm. Không đổi dữ liệu, điểm số, thứ tự thí sinh trong bảng (giữ theo vị trí đứng). Không đổi ảnh bìa.

---

## 1. Ảnh bìa trang chủ

Hiện trạng (đã kiểm ở 1440 px và 500 px):
- Khẩu hiệu trắng nằm đúng trên băng rôn đỏ có chữ vàng trong ảnh, mắt phải đọc hai lớp chữ chồng nhau.
- Lớp phủ tím phủ cả ảnh làm mặt người tối đi.
- Ở màn hẹp, cột chữ O-S-S chiếm một phần chiều ngang nên ảnh chỉ còn khoảng 235 px ở khổ 337 px.

Yêu cầu:
1. **Bỏ lớp phủ tím toàn ảnh** (hoặc giảm còn rất nhẹ, tối đa 10%). Thay bằng **một vùng tối cục bộ ngay sau khẩu hiệu**: gradient từ góc chứa khẩu hiệu (mặc định góc trên bên phải), màu tím rất đậm gần đen ở khoảng 70% độ đậm, nhạt dần về trong suốt trước khi chạm tới khuôn mặt. Vùng dưới (dòng chú thích và 2 nút) giữ một dải tối nhẹ ở đáy như hiện tại để chữ đọc được.
2. **Ngắt khẩu hiệu cố định thành 2 vế**: "Từ đỉnh núi Sóc" / "đến đỉnh Olympia" (giữ dấu ngoặc kép). Mỗi vế nằm trên một dòng ở mọi chiều rộng; chữ thu nhỏ theo màn hình để vế dài không bị gãy thêm. Nội dung đọc cho máy đọc màn hình (thẻ h1) giữ nguyên.
3. **Cho chỉnh vị trí theo từng ảnh** (vì ảnh bìa sẽ đổi theo mùa): thêm 2 trường tuỳ chọn cho ảnh bìa trong dữ liệu, `viTriAnh` (giá trị `object-position`, mặc định `center`) và `gocKhauHieu` (`tren-phai` mặc định, hoặc `tren-trai`). Ghi cách dùng vào README.
4. **Màn hẹp hơn 640 px**: chuyển 3 chữ O-S-S thành **một hàng ngang nhỏ phía trên ảnh** (vẫn lồng ảnh trong chữ, cao khoảng 56–64 px, căn trái), ảnh dùng hết chiều ngang. Từ 640 px trở lên giữ bố cục hiện tại. 3 chữ vẫn là liên kết tới mùa 7, 8, 9 như cũ.
5. Giữ: hiệu ứng lật 4 ô (tắt khi người dùng bật giảm chuyển động), ảnh bấm được, 2 nút "Xem kết quả mùa {n}" và "Tra cứu thí sinh", dòng chú thích.
6. Kiểm tra độ tương phản: khẩu hiệu trên vùng tối đạt tối thiểu 4.5:1 ở điểm sáng nhất phía sau chữ.

Kiểm tra ở 1440, 1024, 390 và 337 px: khẩu hiệu không còn đè lên chữ vàng của băng rôn, mặt người sáng rõ, không có chữ nào bị cắt, ảnh ở 337 px gần hết chiều ngang.

## 2. Biểu đồ diễn biến: phân biệt các đường cùng màu

Hiện trạng: Chung kết mùa 10 có 2 Á quân (Nguyễn Tuấn Hùng, Võ Danh Sơn) cùng màu xám, cùng chấm tròn; hai đường trùng nhau từ Tăng tốc đến Về đích (cùng 180), nhìn lại vòng Khởi động khó biết đường nào của ai. Trường hợp tương tự xảy ra ở mọi trận có **2 Quý quân** (cùng màu đồng).

Áp dụng cho **mọi biểu đồ diễn biến** (trang chủ, trang mùa, DAPHUC Olympia Championship):
1. Khi từ 2 người trở lên **cùng màu** (cùng kết quả), giữ màu, phân biệt bằng kiểu nét và hình điểm theo thứ tự đứng trong bảng:
   - người thứ nhất: nét liền, chấm tròn;
   - người thứ hai: nét đứt (khoảng `6 4`), chấm hình thoi;
   - người thứ ba (nếu có): nét chấm, chấm vuông.
   Người có màu riêng giữ nét liền, chấm tròn như cũ.
2. **Nhãn tên ở cuối đường** và **danh sách tên dạng nút trên màn hẹp** có thêm mẫu nét nhỏ (đoạn kẻ ngắn đúng kiểu nét và hình điểm) đứng trước tên, để đọc được nét nào là của ai.
3. **Đoạn trùng khít**: nếu 2 đường cùng điểm ở 2 vòng liền nhau (đoạn thẳng chồng lên nhau), thêm nhãn chữ nhỏ màu xám "cùng {điểm}" cạnh đoạn đó (ví dụ mùa 10: "cùng 180" ở đoạn Tăng tốc → Về đích). Không dịch đường lệch khỏi giá trị thật.
4. Phần mô tả biểu đồ cho máy đọc màn hình giữ nguyên, thêm câu nêu đoạn trùng nếu có (ví dụ "Nguyễn Tuấn Hùng và Võ Danh Sơn cùng 180 điểm từ Tăng tốc đến Về đích").

Kiểm tra: Chung kết mùa 10 (2 Á quân), Chung kết mùa 4 (2 Quý quân), và một trận chỉ có màu riêng (không đổi gì so với trước).

---

## Kit kiểm tra
- Trang chủ máy tính: khẩu hiệu 2 dòng nằm trên vùng tối riêng, không còn đè chữ vàng; mặt người sáng hơn.
- Trang chủ điện thoại: O-S-S thành một hàng nhỏ trên ảnh, ảnh rộng gần hết màn hình.
- Mùa 10 → Diễn biến điểm số: đường Võ Danh Sơn nét đứt, chấm thoi; nhãn cuối đường có mẫu nét; có chữ "cùng 180".
- Mùa 4: 2 Quý quân phân biệt được.
