# Yêu cầu v0.26 (Kit đã duyệt): giao diện mới, bước 2: trang mùa, trang sự kiện, chỉnh trang chủ

Đọc `CLAUDE.md` trước. **Trình bày kế hoạch trước khi sửa.**

**Làm tiếp trên nhánh `redesign`** (đã có v0.25). Không merge vào `main`.

Làm **2 đợt, mỗi đợt một commit**:
- **Đợt A** (mục 1–4): chỉnh trang chủ, các thành phần dùng chung, trang mùa. Commit "v0.26 đợt A", rồi **dừng lại báo Kit**.
- **Đợt B** (mục 5–6): trang sự kiện, ghi chép. Chỉ làm khi Kit bảo làm tiếp. Commit "v0.26 đợt B".

Mỗi đợt xong chạy `npm run build`, `npm run typecheck`, `npm run kiem-tra-du-lieu`.

Không thêm thư viện npm. Giữ dữ liệu, đường dẫn và mọi chức năng hiện có:
- `?tran=` mở đúng trận
- thẻ xem nhanh, Lightbox, `LegendPopover`
- dấu `*` và dòng chú thích câu hỏi phụ
- "Câu chuyện liên quan"
- "Sự kiện đáng nhớ"
- `qualifyingNote` mùa 7, 8

**Tài liệu tham khảo** (`docs/redesign/`):
- `ban-mau-trang-mua.dc.html`, `ban-mau-trang-su-kien.dc.html`: mã bản mẫu Kit đã duyệt. Không mở trực tiếp được, dùng để tra màu và kích thước.
- `trang-mua-{sang|toi}[-dien-thoai].jpg`, `trang-su-kien-{sang|toi}[-dien-thoai].jpg`: ảnh chụp bản mẫu (1440px và 390px).
  - Phông trong ảnh là phông thay thế.
  - Bản mẫu dùng ảnh tạm, nhãn "Ảnh tạm" và chữ viết tắt thay ảnh người; web thật dùng ảnh thật.
- Brief này là chuẩn; ảnh lệch brief thì theo brief.

---

# Đợt A

## 1. Trang chủ: chỉnh ảnh lớn

Kit thấy chữ đang đè lên mặt người và ảnh còn sáng quá.

- **Ảnh tối hơn, phủ đều cả ảnh.** Thay lớp phủ v0.25 bằng 2 lớp:
  - Lớp tối đều toàn ảnh: `rgba(12,12,30,.35)`.
  - Lớp chuyển dần phía trên: `linear-gradient(180deg, rgba(12,12,30,.35) 0%, rgba(12,12,30,.15) 45%, rgba(12,12,30,0) 65%)`.

  Kết quả: chữ đọc rõ, mặt người trong ảnh vẫn nhìn được.
- **Chữ slogan nhỏ lại:**
  - Câu ngắn: `clamp(2rem, 3.6vw, 3.25rem)`, khối chữ rộng tối đa 640px.
  - Câu dài: `clamp(1.4rem, 2.3vw, 2rem)`.
  - Giữ quy tắc v0.25: từ `md` mỗi phần " / " nằm đúng 1 dòng; câu Thánh Gióng đúng 3 dòng.
- Kiểm tra lại ở 1440, 1024, 768, 390px với cả 3 slogan: chữ không chạm dãy núi, không che mặt người quá nhiều.

## 2. Hàng tô huy chương: màu tên và màu đồng

Áp dụng cho mọi hàng tô vàng / bạc / đồng: Chung kết ở trang chủ (`LatestSeason`), bảng Chung kết trang mùa và DOC, các trận sự kiện (mục 5).

- **Tên có hồ sơ: link màu tím đậm `#3A25A8` ở CẢ 2 chế độ.**
  - Thêm token `--color-medal-link: #3A25A8`, chế độ tối giữ nguyên giá trị này.
  - Lý do: ở chế độ tối, token `oss` là tím nhạt `#B3A8FF`, chìm trên nền vàng. Hàng huy chương luôn sáng màu nên tím đậm đọc tốt ở cả 2 chế độ.
  - Độ tương phản ở chỗ tên nằm phải từ 4,5:1 trở lên.
- **Tên chưa có hồ sơ:** màu chữ của hàng (`*-ink`), không link.
- **Chữ số và chữ phụ trong hàng:** dùng màu chữ của hàng, không dùng `ink`. Ở chế độ tối, `ink` là màu sáng nên chìm trên nền vàng.
- **Đổi `--fill-bronze` ở chế độ tối** thành `linear-gradient(135deg,#EDC6A6,#CF9A70)`, viền `#D9A57C`. Màu cũ `#E6BA95 → #AA6C40` quá tối, tím đậm chỉ đạt 2,5:1.

## 3. Thành phần dùng chung cho trang mùa và trang sự kiện

### 3.1 Đầu trang (`PageHeader`)
- Giữ ảnh nền mờ dần từ trên xuống (bìa → ảnh Chung kết dự phòng), theo màu mới:
  - Độ đậm khoảng 0,42 ở chế độ sáng, 0,28 ở chế độ tối.
  - Mờ dần bằng `mask-image: linear-gradient(180deg, #000, rgba(0,0,0,.55) 45%, transparent)`.
- `h1` cỡ `clamp(2.2rem, 4.2vw, 3.4rem)`, đậm 750. Dòng mô tả 17px `ink-soft`.
- **Nút "Thư viện ảnh" ghi số ảnh:** "Thư viện ảnh (5)". Số lấy từ `libraryCount(n)` / `eventLibraryCount(id)`; 0 ảnh thì ẩn nút như hiện nay.
- Giữ nút "‹ Mùa n" / "Mùa n ›", "‹ Sự kiện trước" / "Sự kiện sau ›".

### 3.2 Thanh mục lục ngang (component mới `SectionNav`, thay ô "Mục lục")
- **Bỏ ô "Mục lục"** dưới đoạn giới thiệu (trang mùa, DOC).
- Thay bằng **một hàng chip, mỗi mục lớn một chip, không có mục con.**
  - Trang mùa: Tổng quan · Vòng loại · Bán kết · Chung kết. Mùa thiếu phần nào thì bỏ chip đó.
- **Chỉ hiện khi trang có từ 3 mục trở lên** (kể cả Tổng quan).
- **Vị trí:** ngay dưới đầu trang, **dính dưới header khi cuộn** (`position: sticky; top: var(--header-h)`).
  - Nền `mist` 88% + làm mờ phía sau (`backdrop-filter: blur(8px)`), viền trên và dưới màu `line`.
  - Điện thoại: hàng chip cuộn ngang được.
- **Chip:**
  - Cao 34px, bo tròn, viền `line-2`, chữ 14px đậm 600 màu `ink-soft`.
  - Chip đang xem: nền `oss-soft`, viền và chữ `oss`, `aria-current="true"`.
  - Mục đang xem tính theo vị trí cuộn: mục cuối cùng có đầu mục đã qua mép dưới header + thanh chip. Dùng `IntersectionObserver` hoặc lắng nghe cuộn có `passive`.
- **Bấm chip:** cuộn tới mục đó, dùng chung hàm của `useMatchLink`.
  - Ghi mã vào địa chỉ như quy tắc v0.19: Vòng loại → `?tran=vl`, Chung kết → `?tran=ck`. Tổng quan và Bán kết thì bỏ `tran` khỏi địa chỉ.
  - Đường dẫn cũ `?tran=bk2` vẫn mở đúng Bán kết 2.
  - Phần đầu mục cuộn tới không bị header và thanh chip che: `scroll-margin-top` bằng tổng chiều cao hai thứ đó.

### 3.3 Tổng quan
- Hai cột: trái là đoạn giới thiệu (17px, `line-height` 1.75); phải là **khung thông tin** rộng khoảng 360px. Dưới `md` xếp dọc.
- **Bỏ tiêu đề "Giới thiệu"** ở trang sự kiện, cho giống trang mùa.
- "Sự kiện đáng nhớ" (`season.notes`) vẫn nằm dưới đoạn giới thiệu như cũ.
- **Khung thông tin:** nền `surface`, viền `line`, bo 20px.
  - **Dải người thắng ở đầu khung**, khi có:
    - Trang mùa: Quán quân (`champions`).
    - Sự kiện: `event.winner`, nhãn lấy từ `winner.label`.
    - Màu dùng token `hof*` của khối "Chân dung những nhà vô địch" (sáng: nền xanh than chữ vàng; tối: nền vàng kim chữ nâu).
    - Nội dung: ảnh tròn 56px (ảnh của người đó trong mùa / sự kiện đó, vòng `0 0 0 3px hof, 0 0 0 5px hof-ring`); nhãn nhỏ "Quán quân" (13px `hof-text`); tên (19px đậm, `hof-ink`); "Lớp 11A5 · THPT Sóc Sơn" (13px `hof-text`).
    - Cả dải là link hồ sơ. Người thắng không có hồ sơ thì dải không là link.
  - **Các dòng thông tin:** bảng 2 cột, nhãn màu `ink-muted`, giá trị đậm 600. Giữ đúng các trường và quy tắc ẩn dòng trống như hiện nay. Bỏ icon trước nhãn.
  - **Dẫn chương trình:** mỗi người một dòng, phần trong ngoặc chữ thường màu `ink-muted`. Giữ cách mở rộng "BK" / "CK"; "(BK + CK)" ghi "(Bán kết, Chung kết)".

### 3.4 Hàng tiêu đề mục
- Trái: `h2` cỡ `clamp(1.8rem, 3vw, 2.4rem)`, đậm 750, cùng nút ⓘ (`LegendPopover`) như hiện nay.
- Phải, canh theo chân chữ: **ngày diễn ra**, chữ 15px `ink-muted`: "Ngày 11/10/2026".
  - Vòng loại: `startDate`. Chung kết: ngày trận.
  - Bán kết: các trận cùng ngày thì ghi một ngày ở hàng tiêu đề; khác ngày thì ghi ngày trong tiêu đề từng ô trận.
  - Sự kiện: ngày của sự kiện hoặc trận.
- Hộp chú thích ⓘ theo màu mới.

### 3.5 Ô trận (component mới `MatchCard`, dùng cho Bán kết, DOC, trận sự kiện có ảnh)
- Ô nền `surface`, viền `line`, bo 20px, đệm 20–22px; `h3` 22px trong ô.
- **Từ 1100px:** ảnh trái (khoảng 0,8 phần) | bảng phải (khoảng 1,45 phần), cách 22px. **Dưới 1100px:** ảnh trên, bảng dưới.
- **Ảnh** (`MatchPhoto`): bo 14px, **cao bằng bảng** (`object-fit: cover` theo `imageFocus`).
  - Bấm mở Lightbox như cũ. Chú thích ảnh chỉ còn ở `alt` và trong Lightbox, không hiện dưới ảnh.
  - **Chưa có ảnh thật thì không có ô ảnh**, bảng rộng hết ô. Mỗi trận tự xét.
- "Câu chuyện liên quan" nằm cuối ô.
- **Bảng điểm:**
  - Thứ tự hàng **giữ theo vị trí đứng trên sân khấu**.
  - Ảnh tròn 36px (`PersonAvatar`).
  - Dưới tên là "lớp - trường" 13px `ink-muted`.
  - Cột điểm canh phải, `tabular-nums`; Tổng `font-display` đậm.
  - Hàng Nhất trận: nền `oss`, chữ `on-oss`. Hàng Nhì cao điểm nhất: viền `oss` 2px như cũ.
- **Tên không bao giờ bị cắt "…":**
  - Máy tính: thiếu chỗ thì xuống 2 dòng.
  - Điện thoại: tên 1 dòng, bảng vuốt ngang, cột tên dính trái (giữ `ScrollTable` / `.sticky-start`).

### 3.6 Bảng huy chương (Chung kết)
- Bảng trong ô nền `surface`, bo 20px.
- Mỗi hàng tô `--fill-gold` / `--fill-silver` / `--fill-bronze` theo danh hiệu; các hàng cách nhau vạch 2px màu `surface`.
- Chữ theo mục 2.
- Dưới tên: "**{Danh hiệu}** · {lớp} - {trường}" (danh hiệu đậm), để không chỉ dựa vào màu.
- Ảnh tròn 36px có vòng trắng 2px.
- Thứ tự hàng theo sân khấu.

### 3.7 Bảng thường (Vòng loại)
- Bảng trong ô `surface`, bo 20px.
- Tiêu đề cột 13px `ink-muted`; hàng cách nhau đường `line`.
- Thêm ảnh tròn 36px trước tên. Hạng và Điểm dùng `font-display` đậm.
- Cột giữ nguyên: Hạng, Thí sinh, Lớp, Trường, Điểm. Dưới `md`: Lớp và Trường xuống dòng phụ dưới tên.

### 3.8 Ô chuyển trang (cuối trang)
- Thay hàng nút cuối trang bằng **2 ô** cao bằng nhau (nền `surface`, viền `line`, bo 20px; điện thoại xếp dọc).
- **Ô trái:**
  - Trang mùa: "Mùa trước" (13px) / "‹ Mùa 9 · 2025–2026" (20px đậm), cùng ảnh bìa nhỏ 64px bo 14px (`SeasonCover`, chưa có bìa thì số mùa trên nền tông màu).
  - Trang sự kiện: "Sự kiện trước" / "‹ {tên sự kiện}", ảnh bìa sự kiện 64px.
  - **Không ghi tên Quán quân.**
- **Ô phải:**
  - Có mùa / sự kiện sau: "Mùa sau" / "Mùa 11 · … ›", căn phải.
  - Không có: "Mùa 10 là mùa mới nhất" / "**Tất cả các mùa giải**" / "{n} mùa từ năm {năm}" → `/wiki/cuoc-thi`. Sự kiện: "Đây là sự kiện mới nhất" / "Tất cả sự kiện khác" / "{n} sự kiện từ năm {năm}".
  - Số liệu tự tính.
- Mùa 1 (không có mùa trước): ô trái là "Tất cả các mùa giải", ô phải là mùa sau. Sự kiện đầu tiên tương tự.

### 3.9 Quy tắc chữ (mọi trang)
- **Điểm âm dùng dấu trừ thật** "−" (U+2212), sửa trong `formatScore` / `formatScoreVi`. Chỉ đổi lúc hiển thị, dữ liệu giữ nguyên. `aria-label` vẫn đọc "âm 60" hoặc giữ số.
- **Khoảng số không ngắt dòng giữa chừng** ("hạng 10–12" không được tách "10–" / "12"):
  - Viết hàm dùng chung `noBreakRange(text)` thêm ký tự nối từ U+2060 quanh dấu "–" nằm giữa 2 số.
  - Áp dụng cho đoạn dẫn Vòng loại, ghi chú mùa và chú thích ảnh.
- Đoạn văn dài thêm `text-wrap: pretty` để tránh 1 chữ rớt lẻ dòng cuối.

## 4. Trang mùa (`SeasonDetail`, `CompetitionSections`, `RegistrationBlock`)

Thứ tự:
1. Đầu trang (3.1)
2. Thanh mục lục (3.2)
3. Tổng quan (3.3)
4. Vòng loại
5. Vòng Bán kết
6. Trận Chung kết
7. Ô chuyển mùa (3.8)

Các mục cách nhau 64px (điện thoại 48px).

- **Vòng loại:**
  - Hàng tiêu đề (3.4) và đoạn dẫn (rộng tối đa khoảng 820px).
  - **Một ô** gồm 2 ô số đứng dọc bên trái (rộng khoảng 200px, nền `surface-2`, số `font-display` 34px màu `oss`), bên phải là 2 nút "Đăng kí | Top 12" và 3 biểu đồ tròn. Giữ mọi hành vi v0.21–v0.22.
  - Dưới đó là bảng top 12 (3.7).
  - Mùa chưa có số liệu đăng kí thì chỉ có bảng.
- **Vòng Bán kết:** hàng tiêu đề + ⓘ + ngày, rồi 3 `MatchCard` xếp dọc, cách 20px.
- **Trận Chung kết:**
  - Hàng tiêu đề + ⓘ + ngày, rồi bảng huy chương (3.6) kèm dấu `*` và chú thích câu hỏi phụ nếu có.
  - Dưới là một hàng 2 ô cao bằng nhau:
    - **Trái (khoảng 3 phần):** biểu đồ "Diễn biến điểm số" trong ô `surface`, tiêu đề và dòng mô tả nằm trong ô.
    - **Phải (khoảng 2 phần):** ảnh Chung kết, bấm mở Lightbox.
    - Chưa có ảnh thì biểu đồ rộng hết hàng. Dưới 1000px xếp dọc.
  - "Câu chuyện liên quan" của Chung kết nằm dưới hàng này.

## Kết thúc đợt A
Chạy kiểm tra (cuối brief), commit "v0.26 đợt A", **dừng, báo Kit**.

---

# Đợt B

## 5. Trang sự kiện (`EventDetail`, `DocSections`)

**Phần chung:**
- Đầu trang (3.1). Dưới `h1`: nhãn loại sự kiện (chip nền `oss-soft`, chữ `oss`, 14px đậm, ví dụ "Giao lưu"), rồi "Năm học 2025–2026 · Ngày 01/03/2026".
- Thanh mục lục (3.2) chỉ khi đủ 3 mục.
- Tổng quan (3.3), ô chuyển sự kiện (3.8).

**Theo `format`:**
- **`mua-thi` (DOC3, DOC4):** giống trang mùa.
  - Mục lục: Tổng quan · Vòng loại · Bán kết · Chung kết.
  - Vòng loại: bảng thường; điểm kiểu `62,5` như cũ.
  - Bán kết: 3 `MatchCard`. Không có cột điểm, chỉ cột Kết quả. Tô nổi bật người vào Chung kết theo `SEMI_TONE` như hiện nay.
  - Chung kết: bảng huy chương, không cột điểm. **Ảnh trao giải đặt cạnh bảng**, bố cục như ô trận.
- **`xep-hang` nhiều trận (Gặp nhau đầu năm 2023–2026):**
  - `h2` "Các trận giao hữu" + ⓘ (chú thích màu Giải Nhất / Nhì / Ba) + ngày.
  - **Mỗi trận một ô, xếp lưới:** từ 1000px tối đa 3 ô một hàng (2 trận thì 2 cột), nhỏ hơn thì xếp dọc. Các ô cùng hàng cao bằng nhau.
  - Trong ô: `h3` "Trận n", rồi danh sách 4 người **theo thứ tự đứng trên sân khấu**. Mỗi người một hàng bo 14px:
    - **Nền:** Giải Nhất / Nhì / Ba tô `--fill-*`. Khuyến khích, tham dự, khách mời: nền `surface-2`, chữ `ink`.
    - **Ảnh:** tròn 40px vòng trắng, ảnh tại sự kiện (`personPhoto(id, { event })`, chưa có thì chữ viết tắt).
    - **Tên:** theo mục 2 (có hồ sơ là link tím đậm, không thì chữ thường).
    - **Dòng phụ:** "**{Kết quả}** · {lớp} - {trường}". Gộp các cột Lớp, Trường, Kết quả cũ; bỏ nhãn `ResultBadge` ở đây.
- **`xep-hang` 1 trận (Truyền lửa 2023):** `h2` là tên trận. Một `MatchCard`: danh sách hàng như trên bên trái, ảnh trao giải bên phải.
- **`doi` (Rung chuông vàng 2024):** `h2` `sectionTitle`. Một `MatchCard`: bảng Đội | Kết quả, hàng tô theo kết quả của đội; ảnh trao giải bên phải.
- **`nguoi-choi` (AllStars 2024):** giữ lưới thẻ 4 / 2 cột.
  - Thẻ mới: nền `surface`, viền `line`, bo 20px; ảnh 3:4 bo 14px.
  - Tên link màu `oss`, dòng phụ lớp - trường, dòng kết quả.
  - Ảnh trao giải ở dưới lưới, trong ô rộng tối đa 760px.
- **Không có phần riêng (Rung chuông vàng 2023):** sau Tổng quan là ảnh trao giải trong ô, rộng tối đa 760px.

Giữ nguyên dữ liệu, thứ tự `stt`, quy tắc tên sự kiện đầy đủ và mọi dòng ở hồ sơ thí sinh.

## 6. Ghi lại vào `CLAUDE.md`
- Trang mùa và trang sự kiện theo bố cục mới.
- Các component mới: `SectionNav`, `MatchCard`, ô chuyển trang.
- Quy tắc tên trên hàng huy chương, dấu trừ, khoảng số không ngắt dòng.
- Chỗ "Mục lục" và "Thứ tự trang mùa" cũ thì sửa lại, không để mô tả cũ mâu thuẫn.

---

## Kiểm tra trước khi báo xong (mỗi đợt)
- `npm run build`, `npm run typecheck`, `npm run kiem-tra-du-lieu` đều qua.
- **Đợt A, xem đủ 10 mùa:**
  - mùa chưa có ảnh trận
  - mùa chưa có số liệu đăng kí
  - mùa có "Sự kiện đáng nhớ"
  - mùa 7, 8 (THCS)
  - mùa có Chung kết hòa điểm (dấu `*` và chú thích)
  - mùa 1 (ô chuyển mùa không có mùa trước)
  - mùa 10 (không có mùa sau)
- **Đợt B, xem đủ 10 sự kiện**, đủ 5 dạng.
- Mở đường dẫn `?tran=vl`, `?tran=bk2`, `?tran=ck`: cuộn đúng chỗ, đầu mục không bị header hay thanh chip che, có hiệu ứng nổi.
- Ở 1440, 1024, 768, 390px, **cả sáng và tối**:
  - tên không bị cắt
  - bảng vuốt ngang được trên điện thoại
  - chữ trên hàng huy chương đọc rõ
- Bàn phím: chip mục lục, ⓘ, ảnh trận, ô chuyển trang đều tới được, có vòng focus. Giảm chuyển động: cuộn tức thì.
- Console không có lỗi.
- Báo Kit: đã kiểm những gì, chỗ nào tự quyết khác brief và vì sao.
