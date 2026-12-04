# Yêu cầu v0.27 (Kit đã duyệt): hồ sơ thí sinh, trang trường, dữ liệu trận Đường lên đỉnh Olympia, sửa từ v0.26

Làm trên nhánh `redesign` như v0.25–v0.26. Đẩy lên nhánh này không làm site thay đổi; chỉ gộp vào `main` khi xong toàn bộ.

Đọc `CLAUDE.md` trước. Bản mẫu và ảnh chụp:

- `docs/redesign/ban-mau-ho-so-thi-sinh.dc.html`: hồ sơ Lê Trà My.
- `docs/redesign/ban-mau-trang-truong.dc.html`: trang THPT Đa Phúc.
- `docs/redesign/v0.27/*.jpg`: ảnh chụp sáng, tối, điện thoại.

File `.dc.html` là mã bản mẫu Kit đã duyệt: không mở trực tiếp được, dùng để tra màu, cỡ chữ, khoảng cách; xem hình thì xem ảnh chụp. Số liệu thật lấy từ dữ liệu, không chép từ bản mẫu; phần `<script>` của bản mẫu không dùng lại.

Dữ liệu mới nằm trong `docs/du-lieu-v0.27/` (xem mục 1).

Làm 2 đợt. Xong mỗi đợt: chạy phần kiểm tra cuối brief, commit, **dừng, báo Kit**.

---

# Đợt A: dữ liệu, thành phần chung, sửa từ v0.26

## 1. Dữ liệu trận Đường lên đỉnh Olympia (cả trận 4 người)

Kit đã nhập đủ 31 trận có thí sinh OSS. Mỗi trận có 4 người, đủ điểm 4 vòng. Lượt năm thứ 7 của Đặng Hồng Thái không có dữ liệu bạn cùng chơi nên không có trận.

**Đưa vào repo:**
- Chép `docs/du-lieu-v0.27/olympia-tran.json` sang `src/data/olympia-tran.json` (file mới).
- Thay `src/data/olympia.json` bằng `docs/du-lieu-v0.27/olympia.json`. Trước khi thay, chạy `git diff --no-index` giữa hai file. Khác biệt chỉ được là:
  - thêm `date` và `match` vào các dòng đã có;
  - dòng năm 7 của `dang-hong-thai` có thêm `round` "Tuần 2 - Tháng 1 - Quý 2" và `date` "2006-07-09".

  Thấy khác điều gì ngoài 2 thứ trên thì dừng, báo Kit.
- Xong thì xoá thư mục `docs/du-lieu-v0.27/` để không có 2 bản dữ liệu.

**Dạng `olympia-tran.json`** (mảng, mỗi phần tử một trận):

```json
{
  "id": "o24-tuan-3-thang-3-quy-2",
  "year": 24,
  "stage": "tuan",
  "round": "Tuần 3 - Tháng 3 - Quý 2",
  "date": "2024-03-24",
  "note": null,
  "results": [
    { "pos": 1, "person": "le-tra-my", "name": "Lê Trà My", "school": "THPT Sóc Sơn", "province": "Hà Nội",
      "kd": 80, "vcnv": 40, "tt": 110, "vd": 30, "total": 260, "rank": 1, "award": "Giải Nhất" }
  ]
}
```

- `results` xếp theo `pos`, tức thứ tự đứng trên sân khấu. Bảng luôn hiện theo thứ tự này, không xếp lại theo điểm.
- `person` chỉ có ở thí sinh OSS, người khác là `null`.
  - **Không bao giờ nối người với hồ sơ bằng tên.** Ví dụ: trận năm 21 có "Trần Quang Huy" ở THPT chuyên Chu Văn An, Lạng Sơn. Đây không phải `tran-quang-huy` của OSS.
- `school`, `province`: chữ, giữ nguyên văn Kit nhập (tên tỉnh theo địa giới hiện nay).
- `rank`: hạng chốt sau câu hỏi phụ. Hai người bằng điểm có thể cùng hạng, ví dụ cùng nhận giải Nhì.
- `award`:
  - Cuộc thi tuần, tháng, quý: hạng 1 "Giải Nhất", hạng 2 "Giải Nhì", **hạng 3 và hạng 4 đều "Giải Ba"**.
  - Chung kết năm: "Quán quân", "Á quân", hạng 3 và 4 đều "Quý quân".
- `note`: ghi chú của trận nếu có (truyền hình trực tiếp, bằng điểm cùng giải…).

**Dòng `olympia.json`** có thêm `match` (id trận) và `date`. Dòng không có trận thì không có `match`.

**Kiểu và hàm:**
- Thêm `OlympiaMatch`, `OlympiaMatchResult` vào file kiểu. Thêm `match?: string` vào `OlympiaRecord`.
- Trong `src/lib/data.ts`:
  - `olympiaMatches`;
  - `olympiaMatchOf(record)`: trả về trận hoặc `undefined`;
  - `olympiaTieInfo(match)`: những nhóm người bằng `total`, kèm việc họ khác hạng (câu hỏi phụ quyết định) hay cùng hạng.

**`scripts/kiem-tra-du-lieu.mjs`**, thêm các kiểm tra:
- mỗi trận đúng 4 người, `pos` 1–4 không trùng;
- `total` bằng tổng 4 vòng;
- `rank` từ 1 đến 4;
- `award` khớp `stage` và `rank` theo quy tắc trên;
- `person` (nếu có) tồn tại trong `people.json`;
- mỗi `match` trong `olympia.json` tồn tại, và trận đó có đúng người của dòng;
- `award` của người đó trong trận trùng `result` của dòng.

## 2. Nhãn kết quả: nền đặc vàng / bạc / đồng, chữ trắng (toàn site)

Kit thấy nhãn "Giải Ba" (nền đồng nhạt) và "Quán quân" (nền vàng nhạt) khó phân biệt, nhất là khi đặt cạnh nhau hoặc trên hàng Chung kết tô vàng. Đổi sang nền đặc, áp cho **mọi chỗ dùng `ResultBadge` / `MEDAL_BADGE`**.

- **Token mới** (giữ nguyên `--color-gold*`, `--color-silver*`, `--color-bronze*` vì biểu đồ và chỗ khác đang dùng):
  - `--badge-gold: linear-gradient(135deg, #9E7509, #7A5600)`
  - `--badge-silver: linear-gradient(135deg, #6B7484, #4E5767)`
  - `--badge-bronze: linear-gradient(135deg, #A65F2C, #7A3F16)`
  - Cả 2 chế độ dùng cùng giá trị.
- **Nhãn:**
  - chữ trắng, đậm 700, viền trong suốt;
  - `box-shadow: inset 0 0 0 1px rgba(255,255,255,.22)`;
  - `text-shadow: 0 1px 0 rgba(0,0,0,.2)`;
  - cao 26px (cỡ `md`), bo tròn.
- Độ tương phản chữ trắng: góc sáng nhất của dải vàng khoảng 4,2:1, giữa dải từ 5,3:1 trở lên. Bạc và đồng từ 4,7:1 trở lên.
- Kết quả không có huy chương ("Hạng 4" trở xuống, "Khách mời"…) giữ như hiện nay: chữ đậm màu `ink`, không nhãn.

## 3. Chú thích biểu đồ không bao giờ đè hay ngắt giữa một mục

- Mỗi mục chú thích là một khối `inline-flex` gồm ô màu và chữ, `white-space: nowrap`.
- Hàng chú thích `flex-wrap`: hết chỗ thì cả mục xuống dòng.
- Ô màu có class riêng. **Không viết CSS dạng `.legend span { width… }`** áp lên mọi `span`, vì chữ cũng có thể nằm trong `span`. Lỗi đè chữ ở bản mẫu là do đúng chuyện này.
- Áp dụng cho:
  - `SchoolRegistration`;
  - chú thích dưới `DonutChart`;
  - hộp chú thích ⓘ;
  - mọi chú thích biểu đồ khác.

## 4. Chân trang: logo thay tên và khẩu hiệu

- Cột đầu của `SiteFooter`: bỏ tên "Olympia Sóc Sơn" và khẩu hiệu. Thay bằng `Logo` cỡ lớn: rộng khoảng 132–150px, cao tự động.
- `alt="Olympia Sóc Sơn"`, vì đây là chỗ duy nhất của khối có tên.
- Logo hiện là bản tạm `public/logo-oss.png`. Kit sẽ thay file sau, không sửa code.
- Ảnh logo có lề trong suốt khoảng 15%. Không cắt ảnh; chỉnh cỡ sao cho phần hình nhìn cân với 3 cột chữ bên cạnh.
- Xem `ho-so-thi-sinh-sang.jpg`, cuối ảnh.

## 5. Sửa từ v0.26 (Kit góp ý khi xem v0.26)

### 5.1 Chung kết trang mùa: ảnh to hơn, không cắt mặt
- Hàng "biểu đồ | ảnh" đổi tỉ lệ:
  - **biểu đồ khoảng 38%, ảnh khoảng 62%** (`minmax(0,2fr) minmax(0,3.2fr)`);
  - **ảnh giữ đúng 3:2** (`aspect-[3/2]`, không kéo cao theo biểu đồ), để không mất mặt thí sinh ở 2 mép.
- Biểu đồ dùng dạng hẹp và cao của `ClimbChart`, cao bằng ảnh.
- Dưới 1000px: xếp dọc như cũ.

### 5.2 Ảnh trao giải đặt cạnh danh sách hoặc bảng
Áp cho Truyền lửa 2023, ảnh trao giải cạnh bảng Chung kết DOC, Rung chuông vàng 2024.

- **Từ 1100px:**
  - **ảnh khoảng 62%, giữ 3:2**; danh sách hoặc bảng khoảng 38%;
  - các hàng của danh sách giãn đều cho cao bằng ảnh (cột là `flex-col`, mỗi hàng `flex-1`).
- **Dưới 1100px:** ảnh trên (3:2, rộng hết ô), danh sách dưới.
- Làm thành một kiểu của `MatchCard` (ví dụ `layout="award"`), không viết riêng từng trang.
- Ô trận Bán kết (ảnh trận 0,8 phần | bảng 1,45 phần) giữ như v0.26.

### 5.3 AllStars 2024 (dạng `nguoi-choi`): thẻ gọn
- Thay lưới thẻ dọc (ảnh 3:4) bằng **thẻ ngang, lưới 2 cột** (điện thoại 1 cột).
- Mỗi thẻ: nền `surface`, viền `line`, bo 20px, đệm 12px.
  - Trái: **ảnh vuông 120px** bo 14px (`PersonPhoto`).
  - Phải: tên (link màu `oss`), dòng phụ "lớp - trường" (13px `ink-muted`), kết quả (đậm), ghi chú nếu có.
- Ảnh trao giải dưới lưới: **căn giữa** (`mx-auto`), rộng tối đa 760px.
- Ô ảnh trao giải đứng riêng (Rung chuông vàng 2023) cũng căn giữa.

## Kết thúc đợt A
Chạy kiểm tra, commit "v0.27 đợt A", **dừng, báo Kit**.

---

# Đợt B: hồ sơ thí sinh, trang trường

## 6. Hồ sơ thí sinh (`ContestantDetail`)

Xem `ban-mau-ho-so-thi-sinh.dc.html` và `ho-so-thi-sinh-*.jpg`.

### 6.1 Bố cục
- Vạch đường dẫn (breadcrumb) rộng hết.
- Dưới vạch đường dẫn là lưới `grid-template-columns: minmax(0,1fr) 300px`, khoảng cách 20px / 40px.
  - **Cột trái:** tên và danh hiệu, thanh mục lục, các bảng.
  - **Cột phải:** thẻ hồ sơ, dính khi cuộn (`position: sticky; top: calc(var(--header-h) + 16px)`).
- **Dưới 860px:** xếp dọc theo thứ tự đường dẫn → tên → thẻ hồ sơ → nội dung. Thẻ hồ sơ hết dính, nằm ngang: ảnh 120px bên trái, nút chọn ảnh bên phải, các dòng thông tin xuống dưới rộng hết.

### 6.2 Tên và danh hiệu
- `h1` `clamp(2.4rem, 4.6vw, 3.6rem)`, đậm 750, `letter-spacing: -0.025em`.
- Dưới tên là danh hiệu OSS (`describeTitles`), nối bằng " · ".
  - Chữ 20px đậm, màu token mới `--color-title-gold`: sáng `#8C6A14`, tối `#E6C36F`.
  - Không có danh hiệu thì bỏ dòng.

### 6.3 Thanh mục lục
- Dùng lại `SectionNav`, thêm kiểu nằm trong cột trái (không rộng hết trang). Dính dưới header khi cuộn, nền `mist` 88% + làm mờ.
- Chip theo mục có dữ liệu: Olympia Sóc Sơn · Đường lên đỉnh Olympia · Sự kiện khác · Dòng thời gian.
- Giữ quy tắc chỉ hiện khi có từ 3 mục.

### 6.4 Thẻ hồ sơ (thay `infobox` cũ)
- Nền `surface`, viền `line`, bo 22px, đệm 16px.
- **Ảnh:** `SeasonPhotoSwitcher`, ảnh 3:4 bo 16px, nút chọn ảnh dạng chip dưới ảnh. Giữ hành vi hiện nay.
- **Các dòng thông tin:** nhãn bên trái (`ink-muted`), giá trị bên phải (đậm 600), không icon.
  - Theo thứ tự: Trường (link) · Năm sinh · Giới tính · Mùa tham dự · Human of OSS (nếu có, mỗi tập một dòng link).
  - Dòng nào không có dữ liệu thì ẩn.
- **Bỏ khỏi thẻ** "Danh hiệu OSS" và "Tham dự Đường lên đỉnh Olympia". Kit không muốn dữ liệu trùng: danh hiệu đã ở dưới tên, các năm ĐLĐO đã ở bảng.

### 6.5 Bảng Olympia Sóc Sơn
- Bảng trong ô `surface`, viền `line`, bo 20px.
- Cột: Mùa | Vòng | KĐ | VCNV | TT | VĐ | Điểm | Kết quả.
- **Ô mùa:** gộp dòng (`rowSpan`). Trong ô là "Mùa n" (link trang mùa, 17px đậm) và dòng phụ "Lớp 10A1". Ô có nền `surface`, viền phải `line`.
- **Giữa 2 mùa:** vạch 2px màu `line-2`.
- **Vòng loại:** chỉ cột Điểm và Kết quả, các cột vòng để trống.
- **Hàng Chung kết:** tô theo danh hiệu (`--fill-gold` / `--fill-silver` / `--fill-bronze`), chữ theo quy tắc hàng huy chương v0.26 (link `medal-link`).
- Tên vòng là link tới trận (`matchPath`).
- Giữ dấu `*` và `TiebreakNote` khi thắng câu hỏi phụ.
- Điện thoại: vuốt ngang, cột Mùa dính trái như hiện nay.

### 6.6 Bảng Đường lên đỉnh Olympia: có điểm và xem cả trận
- Cột như bảng OSS: Năm thứ | Vòng thi | KĐ | VCNV | TT | VĐ | Điểm | Kết quả.
- **Ô "Năm n"** gộp dòng. Điểm lấy từ kết quả của chính người này trong `olympiaMatchOf(r)`.
- **Dòng có trận:** tên vòng là **nút** (màu `oss`, đậm 600, có mũi tên xuống, `aria-expanded`, `aria-controls`). Bấm thì mở một dòng ngay dưới (`colSpan` hết các cột trừ cột năm; `rowSpan` của ô năm tăng theo).
- **Dòng mở ra:**
  - Ô nền `surface-2`, bo 14px, đệm 14px 16px.
  - Dòng đầu 13px `ink-muted`: "Cả trận · phát sóng 24/03/2024 · xếp theo vị trí trên sân khấu".
  - **Bảng 4 người theo `pos`:** Thí sinh | KĐ | VCNV | TT | VĐ | Điểm | Kết quả.
    - Thí sinh: tên đậm, dòng phụ "{trường} · {tỉnh}" (12,5–13px `ink-muted`).
    - Kết quả: nhãn đặc (mục 2).
  - **Hàng của chính người này:** nền `oss-soft`, vạch trái 3px `oss`, tên màu `oss`, không link.
  - Người khác có `person` thì tên là link hồ sơ. Không có `person` thì chữ thường.
  - **Dòng chú thích dưới bảng** (13px `ink-soft`), từ `olympiaTieInfo`:
    - Khác hạng: "Lê Trà My và Nguyễn Quốc Nhật Minh cùng 260 điểm, Lê Trà My thắng câu hỏi phụ."
    - Cùng hạng: "{A} và {B} cùng {n} điểm, cùng nhận {giải}."
    - Trận có `note` thì hiện `note` thay cho câu tự sinh.
- Mặc định tất cả đóng. Mũi tên xoay 180° khi mở (180ms; giảm chuyển động thì không xoay động).
- **Dòng không có trận** (năm 7 Đặng Hồng Thái): tên vòng là chữ thường, các cột điểm "–", không có nút.
- Giữ dòng `note` (màu `cube-pink`) và "Tham gia trước khi dự thi OSS" dưới tên vòng như hiện nay.
- Điện thoại: bảng ngoài vuốt ngang (rộng tối thiểu 640px). Cột tên của bảng trong rộng tối thiểu 170px.

### 6.7 Sự kiện khác
- Ngay dưới bảng ĐLĐO.
- Cột: Sự kiện (link) | Năm học | Kết quả (nhãn đặc khi có huy chương, kèm chữ phụ như "Trận 2").

### 6.8 Dòng thời gian
Làm theo bản mẫu:
- **Chú thích ở hàng tiêu đề:** chấm tím Olympia Sóc Sơn, chấm xanh `#2563EB` Đường lên đỉnh Olympia, chấm xanh lục `#0F766E` Sự kiện khác.
- **Nhóm theo năm:** "2022", "2023"… làm tiêu đề nhỏ 18px đậm.
- **Mỗi mục:** ngày (13px `ink-muted`, canh phải, cột 88px) | chấm | "Giành **giải Ba**" + dòng phụ link 13,5px.
- **Mục Quán quân OSS:**
  - ô nền `--fill-gold`, chữ `au-ink`, chấm vàng to hơn;
  - dòng phụ màu `#3A25A8` ở cả 2 chế độ, đậm 600. Ở chế độ tối màu mặc định khó đọc trên nền vàng.
- **Mục ĐLĐO có trận:** link tới `#dldo` và mở đúng trận đó.

### 6.9 Cuối trang
Giữ dòng liên hệ sửa / gỡ thông tin như hiện nay.

## 7. Trang trường (`SchoolDetail`, `SchoolRegistration`)

Xem `ban-mau-trang-truong.dc.html` và `trang-truong-*.jpg`.

### 7.1 Ô số
- **Thứ tự:**
  1. **số mùa tham dự**: số mùa trường có ít nhất 1 lượt đăng kí **hoặc** 1 thí sinh;
  2. lượt đăng kí;
  3. lượt top 12;
  4. Quán quân, Á quân, Quý quân.
- **Bỏ ô "thí sinh vào top 12"** (số người).
- **Ô Quán quân / Á quân / Quý quân bằng 0 thì ẩn hẳn.** Ô có số:
  - nền `--fill-gold` / `--fill-silver` / `--fill-bronze`, chữ `*-ink`;
  - số 30px `font-display`, nhãn 14px.
- Ô thường: nền `surface`, viền `line`, bo 18px, số màu `oss`.
- **Máy tính:** các ô chia đều một hàng.
- **Điện thoại (dưới 600px):** `flex-wrap`, mỗi ô `flex: 1 1 28%` (`box-sizing: border-box`). Kết quả là 3 ô số một hàng, các ô huy chương xuống hàng dưới chia đều.

### 7.2 Đăng kí dự thi
- **Bỏ đoạn văn tóm tắt** dưới tiêu đề.
- Thanh Tổng ở trên cùng, rồi từng mùa. **Mùa không có lượt đăng kí thì không có dòng** (bỏ dòng "Không có đơn đăng kí").
- Số lượt ghi ở cuối mỗi dòng ("6 lượt").
- **Rê chuột / chạm vào một đoạn màu:**
  - hiện hộp nổi ngay trên đoạn đó, giữ `useChartTooltip`;
  - nội dung: dòng đầu "Mùa 4 · 10 lượt đăng kí", dòng sau ô màu + "Dừng ở Vòng loại: 9 lượt · 90%";
  - các đoạn khác mờ 35%.
  - Không có dòng chữ cố định nào dưới thanh.
- **Chú thích:** chỉ các chặng có xuất hiện ở trường này, theo mục 3.

### 7.3 Thí sinh
- Bảng trong ô `surface`, bo 20px. Cột: Thí sinh | Mùa | Danh hiệu.
- **Thí sinh:** ảnh tròn 36px (`PersonAvatar`) + tên link.
- **Mùa:** mỗi mùa một chip link trang mùa, "Mùa 7 · hạng 4". Hạng là hạng vòng loại, chữ thường màu `ink-muted`.
- **Danh hiệu:** nhãn đặc (mục 2), không có thì "–".
- Không có khối "Những người vào Chung kết".

## 8. Ghi lại vào `CLAUDE.md`
- Dữ liệu `olympia-tran.json`, quy tắc giải Ba / Quý quân cho hạng 3–4, không nối hồ sơ theo tên.
- Nhãn kết quả nền đặc chữ trắng.
- Chú thích biểu đồ: không CSS lên `span` chung.
- Bố cục mới của hồ sơ thí sinh và trang trường.
- Kiểu `layout="award"` của `MatchCard`.
- Sửa các đoạn mô tả cũ mâu thuẫn.

---

## Kiểm tra trước khi báo xong (mỗi đợt)
- `npm run build`, `npm run typecheck`, `npm run kiem-tra-du-lieu` đều qua.
- **Đợt A:**
  - Nhãn kết quả ở hồ sơ, danh sách thí sinh, trang trường, sự kiện: vàng / bạc / đồng phân biệt rõ cả sáng và tối.
  - Chung kết 10 mùa: ảnh đủ mặt 4 người, không bị cắt mép.
  - Truyền lửa 2023, DOC3, DOC4, Rung chuông vàng 2023 và 2024, AllStars 2024 ở 1440, 1024, 768, 390px.
  - Chân trang ở mọi khổ.
- **Đợt B:**
  - **Hồ sơ:**
    - một quán quân (Lê Trà My);
    - một người có ĐLĐO năm 17 (Hà Việt Hoàng, có Chung kết năm);
    - Đặng Hồng Thái (năm 7 không có trận);
    - Hoàng Đức Thái (hạng 4 vẫn Giải Ba);
    - một người chỉ thi OSS 1 mùa, không ĐLĐO, không sự kiện (mục lục ẩn);
    - một người có Human of OSS.
  - Mở / đóng trận ĐLĐO bằng chuột và bàn phím: `rowSpan` đúng, `aria-expanded` đúng.
  - **Trang trường:** Sóc Sơn (nhiều huy chương), Đa Phúc, một trường chưa có ai vào top 12.
- Ở 1440, 1024, 768, 390px, cả sáng và tối:
  - tên không bị cắt;
  - bảng vuốt ngang được trên điện thoại;
  - chú thích không đè chữ;
  - thẻ hồ sơ dính đúng chỗ và không che header.
- Bàn phím: chip mục lục, nút mở trận, nút chọn ảnh, đoạn màu của thanh đăng kí đều tới được và có vòng focus. Giảm chuyển động: không có chuyển động.
- Console không có lỗi.
- Báo Kit: đã kiểm những gì, chỗ nào tự quyết khác brief và vì sao.
