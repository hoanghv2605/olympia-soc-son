# Yêu cầu v0.29 (Kit đã duyệt): Bảng vàng và Human of OSS

Làm trên nhánh `redesign` như v0.25–v0.28. Đẩy lên nhánh này không làm site thay đổi; chỉ gộp vào `main` khi xong toàn bộ.

Brief này viết tiếp sau v0.28. Trước khi làm, code phải có sẵn:
- nhãn đặc vàng / bạc / đồng (v0.27) và nhãn "Top 12" (v0.28);
- cỡ tiêu đề lớn của trang OSSPEDIA (v0.28 mục 4.1).

Đọc `CLAUDE.md` trước. Bản mẫu và ảnh chụp:

| Trang | Bản mẫu | Ảnh chụp trong `docs/redesign/v0.29/` |
|---|---|---|
| Bảng vàng (`HallOfFamePage`) | `ban-mau-bang-vang.dc.html` | `bang-vang-*.jpg` |
| Human of OSS (`HumanOfOssPage`) | `ban-mau-human-of-oss.dc.html` | `human-of-oss-*.jpg` |
| Bài Human of OSS (`HumanStoryPage`) | `ban-mau-bai-human-of-oss.dc.html` | `bai-human-of-oss-*.jpg` |

Bản mẫu nằm trong `docs/redesign/`.

File `.dc.html` là mã bản mẫu Kit đã duyệt. Không mở trực tiếp được; dùng để tra màu, cỡ chữ, khoảng cách. Xem hình thì xem ảnh chụp.
- Số liệu thật lấy từ dữ liệu, không chép từ bản mẫu.
- Phần `<script>` của bản mẫu không dùng lại.
- Ảnh người trong bản mẫu là chữ tắt; site thật dùng ảnh có sẵn (`championPhoto`, `personPhoto`, `humanImage`).
- Trong bản mẫu: `--accent` = `oss`, `--accent-soft` = `oss-soft`, `--ink-2` = `ink-soft`, `--ink-3` = `ink-muted`, `--bg` = `mist`, `--hof*` = `hof*`.

Làm 2 đợt. Xong mỗi đợt: chạy phần kiểm tra cuối brief, commit, **dừng, báo Kit**.

---

# Đợt A: Bảng vàng (`HallOfFamePage`)

Xem `ban-mau-bang-vang.dc.html` và `bang-vang-*.jpg`.

## 1. Đầu trang
- Bỏ đầu trang tối (`tone="dark"`). Trang nền sáng như các trang khác.
- **`h1` "Bảng vàng"** dùng cỡ lớn như OSSPEDIA: `clamp(3.2rem, 7vw, 5.6rem)`, đậm 800.
- **Dòng mô tả:** 18px `ink-soft`, rộng tối đa 780px, chỉ xuống dòng giữa 3 cụm (mỗi cụm một `span` `inline-block`):
  1. "Quán quân các mùa,"
  2. "thành tích tại Đường lên đỉnh Olympia"
  3. "và các kỷ lục điểm số."
- **4 nút nhảy tới mục** (`nav aria-label="Các mục của Bảng vàng"`), cách mô tả 28px, khoảng cách 8px:
  - "Hall of Fame", "Đường lên đỉnh Olympia", "Kỷ lục", "Chung kết 2 năm liên tiếp";
  - mỗi nút có icon của mục (cùng icon tiêu đề mục), là link neo tới `#hall-of-fame`, `#olympia`, `#ky-luc`, `#chung-ket-lien-tiep`;
  - cao 40px, bo tròn, viền `line-2`, nền `surface`, 14,5px đậm 600; icon 17px màu `oss`;
  - rê chuột: viền và chữ `oss`.
- **Khoảng cách các mục:** Hall of Fame cách nút 48px; các mục sau cách nhau 80px (điện thoại 64px).
- Giữ `?muc=` và `?muc=ky-luc&o=…` (`useDeepLink`) như hiện nay.
- **Tiêu đề mục** (`h2`): `clamp(1.7rem, 2.8vw, 2.3rem)`, đậm 750, icon 28px `oss` bên trái. Không viết hoa.

## 2. Hall of Fame: xếp theo dòng 10 mùa
Ý chính: mỗi người vô địch đứng trên đúng các mùa họ vô địch. Người vô địch 2 mùa liền chiếm 2 cột (hiện có Chu Đức Huy mùa 1–2, Nguyễn Việt Thành mùa 5–6), nên chỉ nhìn là thấy ai vô địch 2 năm liền.

### 2.1 Khung
- Thẻ nền `hof`, viền `hof-line`, bo 24px, đệm 38px 30px 34px, giống khối "Chân dung nhà vô địch" ở trang chủ. Chế độ tối dùng màu `hof` của chế độ tối (nền vàng, chữ nâu).
- `h2` "Hall of Fame" căn giữa, chữ `hof-ink`, icon cúp 30px cùng màu. Bỏ kiểu chữ in hoa và 2 gạch ngang hiện nay.

### 2.2 Dữ liệu
- Đi lần lượt mùa 1 → mùa cuối, lấy Quán quân Chung kết.
- Các mùa liền nhau cùng một người thì gộp làm một ô.
- Mỗi ô biết mùa đầu và số mùa (để đặt `grid-column`).
- Viết hàm mới trong `data.ts`, ví dụ `championRuns()`. Không sửa `championCards()`, vì trang khác đang dùng.

### 2.3 Lưới
- `grid-template-columns: repeat({số mùa}, minmax(0,1fr))`, ô đặt `grid-column: {mùa đầu} / span {số mùa}`.
- **Mỗi ô** là 1 link tới hồ sơ, căn giữa, các phần cách nhau 10px:
  - **Vòng nguyệt quế** 96×96px (`Laurel`) có ảnh tròn ở trong (`inset: 19%`), viền 2px `hof-ring`.
    - Rê chuột: ảnh phóng 1.04, vòng nguyệt quế phát sáng nhẹ (`drop-shadow`).
    - Giảm chuyển động thì không phóng.
  - **Tên 2 dòng** theo `nameLines`: 14,5px đậm 650, `hof-ink`; mỗi dòng không xuống dòng (`white-space: nowrap`).
  - Các ô trong lưới cao bằng nhau (ô kéo hết chiều cao hàng) để gạch dưới ô của mọi người nằm trên cùng một đường.
  - Chữ đọc màn hình: "Quán quân mùa 1, 2".
  - **Gạch dưới ô:** cao 2px, màu `hof-ink` 40%, cách 2 mép ô 16px. Gạch dài theo độ rộng ô nên người vô địch 2 mùa có gạch dài gấp đôi.
- **Hàng số mùa** ngay dưới lưới (cách 16px, `aria-hidden`):
  - cùng số cột với lưới;
  - mỗi cột một vòng tròn 30px ở giữa: nền `hof`, viền trong 1px `hof-ink`, số 13px đậm 700 `hof-ink`;
  - một đường 1px `hof-ink` 30% nối các vòng (từ giữa cột đầu tới giữa cột cuối).
  - Dưới cùng: chữ "Mùa giải" 13px `hof-text`, căn giữa.

### 2.4 Màu vòng nguyệt quế theo chế độ
- `Laurel` hiện tô cứng `#F2D27A → #B8860B`, nên trên nền vàng của chế độ tối sẽ không thấy. Đổi 2 màu thành biến CSS:
  - **sáng:** `#F2D27A → #B8860B`;
  - **tối:** `#4A3A12 → #241A05`.
- Khối "Chân dung nhà vô địch" ở trang chủ không dùng `Laurel`, không ảnh hưởng.

### 2.5 Dưới 1100px và dưới 900px
- **Dưới 1100px:** vòng nguyệt quế 80px, tên 13px, đệm ngang thẻ 20px (vẫn 10 cột).
- **Lưới:** 4 cột. Dưới 520px: 2 cột, vòng nguyệt quế 88px.
- Bỏ `grid-column` (mỗi người một ô như nhau).
- Bỏ gạch dưới ô, hàng số mùa và chữ "Mùa giải".
- Dưới tên thêm dòng "Mùa 1, 2" (12,5px `hof-text`).

## 3. THPT Sóc Sơn tại Đường lên đỉnh Olympia: bảng "Đường lên đỉnh"
Thay lưới thẻ ảnh và hộp nổi (`Modal`) bằng một bảng. Mỗi hàng là một người trong một năm thi; 4 cột là 4 chặng.

### 3.1 Thanh trên bảng
- **Trái:** 3 viên số, cùng kiểu viên số trang Các mùa giải (v0.28 mục 6.1):
  - "**10** thí sinh", "**9** vòng nguyệt quế", "**2** cầu truyền hình";
  - số lấy từ `olympiaContestantCount` / `olympiaLaurelCount` / `olympiaTvBridgeCount`, đổi theo phạm vi;
  - `aria-live="polite"`;
  - giữa số và chữ là dấu cách thật, không chỉ `gap`.
- **Phải:** nút "Toàn bộ | Từ OSS", cùng kiểu nút Thẻ | Bảng (v0.28 mục 5.2), `aria-pressed`.
  - Đổi chữ "Toàn bộ thí sinh" / "Các thí sinh từ OSS" thành "Toàn bộ" / "Từ OSS".

### 3.2 Bảng
- **Khung:** bảng nằm trong ô `surface`, viền `line`, bo 20px.
  - `table-layout: fixed`.
  - `caption` ẩn (sr-only): "Kết quả cao nhất ở từng chặng của thí sinh THPT Sóc Sơn tại Đường lên đỉnh Olympia".
- **Cột:** Thí sinh (34%) | Tuần | Tháng | Quý | Chung kết năm. Đầu cột 13px đậm 600 `ink-muted`, căn giữa (cột Thí sinh căn trái).
- **Hàng:**
  - Dữ liệu: từ `olympiaPeople("soc-son", period)`, tách theo từng năm trong `years`. Người dự 2 năm thì 2 hàng.
  - Thứ tự: năm tăng dần.
  - Kẻ ngang `line`, đệm 14px.
- **Ô Thí sinh:** `th scope="row"`, là link tới hồ sơ.
  - Ảnh tròn 40px (`personPhoto(id, { olympia: true })`).
  - Tên 15,5px đậm 650.
  - Dòng phụ 13px `ink-muted`: "Năm thứ 19 · OSS mùa 1, 2" (`ossSeasonsOf`). Không thi OSS thì chỉ "Năm thứ 7".
  - Rê chuột: tên đổi màu `oss` và gạch chân.
- **Ô chặng:** chặng có kết quả trong năm đó thì hiện nhãn đặc, cao 26px, 12,5px.
  - **Màu:** Giải Nhất / Quán quân vàng; Giải Nhì / Á quân bạc; Giải Ba / Quý quân đồng (`medalOf`).
  - Chữ là kết quả nguyên văn ("Giải Nhất", "Quý quân").
  - Một chặng có nhiều dòng (ít gặp) thì lấy kết quả cao nhất.
  - Chặng chưa thi: chấm tròn rỗng 8px viền `line-2`, `role="img" aria-label="Chưa thi chặng này"`.
  - **Không ghi "Cầu truyền hình" trong ô.** Giải Nhất Quý đã là cầu truyền hình; con số ở viên số là đủ.
- **Vệt nối các chặng:** từ chặng đầu tới chặng cuối có kết quả, một vệt cao 6px nối ngang qua giữa ô, dưới nhãn.
  - Màu `oss-soft`; chế độ tối dùng `chip` (hoặc `oss` 20%).
  - Ô đầu vệt bắt đầu từ giữa ô; ô cuối dừng ở giữa ô; các ô giữa vệt chạy hết ô.
  - Chỉ có 1 chặng thì không có vệt.
  - Vẽ bằng `::before` của `td`; nhãn đặt `position: relative; z-index: 1` để nằm trên vệt.
- **Không có dòng chú thích dưới bảng.**

### 3.3 Bỏ hộp nổi
- Bấm tên mở thẳng hồ sơ: hồ sơ đã có bảng Đường lên đỉnh Olympia đầy đủ từ v0.27, kể cả 3 người chỉ dự Olympia.
- Xoá `Modal`, `cardRefs`, `selected` khỏi trang này. Không xoá component `Modal` nếu nơi khác còn dùng.
- Thông tin trong hộp nổi cũ đã có ở hồ sơ: năm, ngày, ghi chú, "trước khi dự thi OSS".

### 3.4 Dưới 768px
- Bỏ phần đầu bảng. Mỗi hàng thành một khối:
  - hàng trên là ô Thí sinh (rộng hết);
  - hàng dưới là 4 ô chặng chia đều (`grid-template-columns: repeat(4, 1fr)`, khoảng cách 10px 6px).
- Mỗi ô chặng có nhãn chặng ở trên: "Tuần", "Tháng", "Quý", "Chung kết" (11,5px `ink-muted`, `data-label` + `::after`).
- Nhãn đặc nhỏ lại: cao 22px, 11px.
- Không có vệt nối.

## 4. Kỷ lục
- Dòng dưới tiêu đề: "Bấm vào từng ô để xem top 10. Bằng điểm thì cùng hạng." (15px `ink-muted`).
- **6 ô một hàng:** `repeat(6, minmax(0,1fr))`, khoảng cách 12px. Dưới 1100px: 3 cột. Dưới 640px: 2 cột, khoảng cách 10px.
- **Ô:** nền `surface`, viền `line`, bo 18px, đệm 16px 16px 15px. Rê chuột: viền `oss`.
  - Hàng nhãn: icon 20px `oss` + tên 13,5px đậm 600 `ink-soft`, cao tối thiểu 35px để số của 6 ô thẳng hàng khi có tên xuống dòng.
  - Số: `font-display` 40px (điện thoại 34px), đậm 800, `oss`, `tabular-nums`.
  - Người giữ: 13px `ink`, tối đa 2 tên + "+n".
  - Ô đang mở: nền `oss`, viền `oss`, toàn bộ chữ và icon màu `on-oss` (cả 2 chế độ).
- **Mở sẵn ô Tổng điểm** khi vào trang không có `?o=`. Bấm ô đang mở thì đóng như hiện nay.
- **Bảng top 10:**
  - nằm trong ô `surface`, viền `line`, bo 20px, cách 6 ô 16px;
  - tiêu đề 17px đậm 700: "Top 10: Tổng điểm";
  - cột: Hạng (76px) | Thí sinh | Mùa (16%) | Trận (20%) | Điểm (90px, căn phải, đậm 750, 16px).
  - **Hạng 1–3:** vòng tròn đặc 28px vàng / bạc / đồng, số trắng (cùng `box-shadow` và `text-shadow` với nhãn đặc). Hạng khác: số `ink-soft` trong ô cùng cỡ để thẳng cột.
  - Bỏ tô nền hàng huy chương (`MEDAL_ROW`).
  - Trận là link `oss` đậm 600.
  - Dưới 640px: giữ cách điện thoại hiện nay (Mùa · Trận thành dòng nhỏ dưới tên); cột Hạng 44px, cột Điểm 56px, đệm ô 10px.

## 5. Chung kết 2 năm liên tiếp
- Giữ `FinalistStrips` (dải ảnh nghiêng).
- **Chú thích của dải đang mở:** tên (20px đậm 750) rồi 2 nhãn đặc nối bằng mũi tên → (16px trắng 80%):
  - mỗi nhãn ghi "Mùa 3 · Quý quân", màu theo kết quả;
  - mùa không có danh hiệu thì nhãn "Mùa n · Chung kết" nền `ink-muted`.
- Dải đang mở rộng gấp 4 dải khác; các dải còn lại tối đi (`brightness(.62) saturate(.8)`) như hiện nay.
- Giữ cách bật bằng rê chuột / focus, chạm trên điện thoại, và cuộn ngang trên điện thoại.

## Kết thúc đợt A
Chạy kiểm tra, commit "v0.29 đợt A", **dừng, báo Kit**.

---

# Đợt B: Human of OSS

## 6. Danh sách (`HumanOfOssPage`): dạng trò chuyện
Xem `ban-mau-human-of-oss.dc.html` và `human-of-oss-*.jpg`.

Kit muốn giữ câu trích và giữ cách xếp xen kẽ trái / phải của trang cũ, nhưng làm cho gần gũi như một cuộc trò chuyện. **Không làm dạng lưới thẻ.**

### 6.1 Đầu trang
- `h1` "Human of OSS" cỡ lớn như OSSPEDIA.
- Dòng mô tả 2 cụm: "Những con người và câu chuyện" / "phía sau Olympia Sóc Sơn."

### 6.2 Hàng
- **Danh sách:** các hàng cách nhau 28px, cách đầu trang 44px.
- **Mỗi hàng** rộng 86%: hàng lẻ sát trái, hàng chẵn sát phải.
  - Cả hàng là 1 link tới bài.
  - Lưới 2 cột: cột người 168px | bong bóng (khoảng cách 22px). Hàng chẵn đảo: bong bóng | cột người.
- **Cột người** (căn giữa):
  - **Ảnh tròn** 128px (`humanImage`), viền tím: `box-shadow: 0 0 0 3px var(--color-mist), 0 0 0 5px var(--color-oss)`.
  - **Nhãn "Tập n"** đè lên đáy ảnh (lệch xuống 10px):
    - nền `oss`, chữ `on-oss` 12,5px đậm 750, cao 26px, bo tròn;
    - viền 3px màu nền trang.
  - Tên 16px đậm 750 (cách ảnh 20px), vai trò 13px `ink-muted` dưới tên.
- **Bong bóng lời nói:**
  - **Khung:** nền `surface`, viền `line`, bo 24px; góc phía ảnh (trên-trái ở hàng lẻ, trên-phải ở hàng chẵn) bo 8px.
    - `box-shadow: 0 10px 30px -22px rgb(26 27 58 / .45)`.
    - Đệm 22px 26px 18px.
  - **Đuôi nhọn chỉ vào ảnh:** hình vuông 16px xoay 45°, cách mép trên 22px, nhô ra 9px về phía ảnh. Cùng nền và viền với bong bóng; 2 cạnh phía trong trong suốt để liền với bong bóng.
  - **Dấu “ lớn:** `font-quote` 58px màu `oss`, khung cao 30px.
  - **Câu trích** (`quote`): `font-quote` nghiêng 21px, `line-height: 1.55`, `ink`.
  - **Chân bong bóng:** viền trên `line`, cách câu trích 16px, đệm trên 12px.
    - **Trái:** ngày đăng `formatDate` (13,5px `ink-muted`, `tabular-nums`). Không có ngày thì để trống.
    - **Phải:** tiêu đề bài (`headline`) 14,5px đậm 650 `oss` + mũi tên → 17px.
    - 2 phần xuống dòng được (`flex-wrap`).
- **Rê chuột / focus:**
  - bong bóng (cả đuôi) viền `oss`, nhấc 2px;
  - mũi tên dịch phải 3px;
  - ảnh thêm bóng `0 10px 24px -10px rgb(75 50 200 / .55)`.
  - Giảm chuyển động: không nhấc, không dịch.
- **Ô sắp ra mắt** (đủ `HUMAN_SLOTS`), `aria-hidden`, không phải link, cùng kiểu hàng và tiếp tục xen kẽ:
  - ảnh nền `surface-2` có icon bút (`PiPenNib`) `ink-muted`, viền xám `line-2`;
  - nhãn "Tập n" nền `ink-muted`;
  - tên "Sắp ra mắt";
  - bong bóng: nền trong suốt, viền nét đứt 1,5px `line-2`, không đuôi, không bóng, chỉ có câu "Một gương mặt của Olympia Sóc Sơn sẽ xuất hiện tại đây." màu `ink-muted`.
- Giữ dòng sr-only "Còn n câu chuyện sắp ra mắt."

### 6.3 Dưới 900px và dưới 640px
- **Dưới 900px:** hàng rộng 100%.
- **Dưới 640px:**
  - mọi hàng ảnh bên trái (không xen kẽ), lưới `64px 1fr`, khoảng cách 14px;
  - ảnh 60px, viền 2px / 4px; nhãn "Tập n" cao 22px, 11px;
  - tên và vai trò chuyển vào đầu bong bóng (tên 15,5px đậm 750, vai trò 12,5px), ẩn dưới ảnh;
  - bong bóng: đệm 14px 16px 12px, bo 18px, góc trên-trái 6px, đuôi bên trái;
  - bỏ dấu “ lớn; câu trích 17px.

## 7. Trang bài (`HumanStoryPage`)
Xem `ban-mau-bai-human-of-oss.dc.html` và `bai-human-of-oss-*.jpg`.

### 7.1 Bố cục
- **Lưới 2 cột:** `minmax(0,1fr) 300px`, khoảng cách 64px, rộng tối đa 1200px.
  - Vùng: "đầu bài | thẻ nhân vật", "thân bài | thẻ nhân vật", "điều hướng" (hết 2 cột).
- Bỏ `PageHeader` hiện nay (tiêu đề là tên người). Phần đầu bài viết riêng.

### 7.2 Đầu bài
1. Vụn bánh mì: Human of OSS / {tên}.
2. Dòng "Tập 4 · 09/11/2021": 14,5px `ink-muted`, `tabular-nums`, cách vụn bánh mì 26px.
3. **`h1` là tiêu đề bài (`headline`)**, không có ngoặc kép:
   - `clamp(2.4rem, 4.6vw, 3.8rem)`, đậm 800;
   - `letter-spacing: -0.03em`, `line-height: 1.05`, `text-wrap: balance`.
4. Dòng "**Trần Hải Linh** · Quán quân OSS3": 17px `ink-soft`, tên đậm 700 `ink`.

- Tên trang (`usePageTitle`) giữ như cũ.

### 7.3 Thẻ nhân vật (cột phải)
- Dính khi cuộn: `position: sticky; top: calc(var(--header-h) + 24px)`, cách trên 26px.
- **Khung:** nền `surface`, viền `line`, bo 20px, đệm 14px.
- **Nội dung, theo thứ tự:**
  - ảnh `humanImage` tỉ lệ 4:5, bo 14px;
  - tên 18px đậm 750;
  - vai trò 14px `ink-soft`;
  - nút "Xem hồ sơ OSSPEDIA" khi bài gắn với một người (`story.person`):
    - cao 42px, rộng hết, bo tròn, viền `line-2`, 14,5px đậm 650;
    - rê chuột: viền và chữ `oss`;
  - phần "Trận đấu được nhắc tới" khi `storyMatches` có kết quả:
    - viền trên `line`, cách 16px;
    - nhãn 13px đậm 650 `ink-muted`;
    - mỗi trận một link `oss` đậm 600, ví dụ "Chung kết mùa 3".
- Thay khối "Trận đấu được nhắc tới trong bài" và dòng link hồ sơ ở cuối bài hiện nay.

### 7.4 Thân bài
- Rộng tối đa 68ch, cách đầu bài 40px.
- Chữ 18px, `line-height: 1.8`, `ink`; đoạn cách 1.1em.
- **Đoạn đầu tiên:** 20px, `line-height: 1.7`.
- **Chữ đậm** (`strong`, thường là câu hỏi phỏng vấn): đậm 700, màu `oss`.
- **Dấu `---`** (`hr`): không kẻ, thay bằng "• • •" căn giữa màu `oss` 15px, cách trên dưới 2em.
- Giữ ảnh trong markdown như hiện nay.

### 7.5 Khối trích nổi bật
- Đặt câu trích (`quote`) **ở chỗ dấu `---` đầu tiên của bài** (giữa phần mở đầu và phần phỏng vấn), thay cho dấu `---` đó.
  - Bài không có `---` thì đặt sau đoạn đầu tiên.
  - Tách markdown thành 2 phần ở `---` đầu tiên rồi render: phần 1, khối trích, phần 2.
- **Khung:** cách trên dưới 2.2em, đệm 26px 0 24px, viền trên và dưới `line-2`.
- **Dấu “:** `font-quote` 72px màu `oss`, đặt đè lên viền trên ở góc trái (`top: -30px`), có nền trùng nền trang để cắt viền.
- **Câu trích:** `font-quote` nghiêng `clamp(1.5rem, 2.4vw, 1.85rem)`, `line-height: 1.4`, `ink`.
- **Dưới câu trích:** "— {tên}" (15px đậm 600 `ink-muted`).
- Dùng `figure` > `blockquote` + `figcaption`.

### 7.6 Điều hướng cuối bài
- Viền trên `line`, cách thân bài 48px, đệm trên 28px.
- **2 thẻ cạnh nhau** (`1fr 1fr`, khoảng cách 16px):
  - **Thẻ trái:** "← Tập trước · Tập 3";
  - **Thẻ phải:** "Tập sau · Tập 5 →", căn phải.
  - Mỗi thẻ: nền `surface`, viền `line`, bo 18px, đệm 18px 20px.
    - Nhãn 13,5px `ink-muted`, mũi tên `oss`.
    - Tiêu đề bài 19px đậm 700.
    - Tên người 14px `ink-soft`.
    - Rê chuột: viền `oss`, tiêu đề đổi `oss`.
  - Không có tập trước / sau thì để ô trống.
- Dưới 2 thẻ, căn giữa: link "Tất cả bài Human of OSS" (15px đậm 650 `oss`).

### 7.7 Dưới 960px và dưới 640px
- **Dưới 960px:**
  - 1 cột, thứ tự: đầu bài, thẻ nhân vật, thân bài, điều hướng.
  - Thẻ nhân vật không dính, xếp ngang: ảnh 96px (4:5) bên trái, tên và vai trò bên phải ngay sát nhau; nút hồ sơ và phần trận rộng hết bên dưới.
  - Thân bài cách 28px.
- **Dưới 640px:** chữ thân bài 17px (đoạn đầu 18px); 2 thẻ điều hướng xếp dọc, thẻ "Tập sau" căn trái.

## 8. Ghi lại vào `CLAUDE.md`
- Bảng vàng:
  - Hall of Fame xếp theo dòng mùa, người vô địch nhiều mùa liền chiếm nhiều cột;
  - bảng "Đường lên đỉnh" thay thẻ ảnh và hộp nổi, không ghi "Cầu truyền hình" trong ô;
  - Kỷ lục mở sẵn Tổng điểm.
- Màu `Laurel` theo chế độ (biến CSS).
- Human of OSS dạng trò chuyện, giữ câu trích, không làm dạng lưới thẻ.
- Trang bài: tiêu đề là `headline`, thẻ nhân vật dính, câu trích đặt ở `---` đầu tiên.
- Sửa các đoạn mô tả cũ mâu thuẫn.

---

## Kiểm tra trước khi báo xong (mỗi đợt)
- `npm run build`, `npm run typecheck`, `npm run kiem-tra-du-lieu` đều qua.
- **Đợt A:**
  - **Hall of Fame:**
    - 8 ô trên 10 cột; Huy nằm trên mùa 1–2, Thành trên mùa 5–6;
    - các vòng số mùa thẳng giữa cột;
    - chế độ tối vòng nguyệt quế nhìn rõ trên nền vàng;
    - 1024px vẫn đủ 10 cột, vòng nguyệt quế không tràn ô; dưới 900px thành 4 cột có dòng "Mùa …".
  - **Bảng Đường lên đỉnh:**
    - Toàn bộ 10 hàng, Từ OSS 7 hàng;
    - viên số đổi đúng (10 / 9 / 2 → 7 / 6 / 1);
    - Hà Việt Hoàng và Nguyễn Việt Thành có vệt nối đủ 4 chặng;
    - bấm tên mở đúng hồ sơ (cả Đặng Hồng Thái, Nguyễn Hoàng Phi, Hà Việt Hoàng);
    - không còn hộp nổi.
  - **Kỷ lục:**
    - vào trang thấy sẵn top 10 Tổng điểm;
    - `?muc=ky-luc&o=vl` mở đúng Vòng loại;
    - hạng bằng nhau cùng số;
    - 6 ô số thẳng hàng.
  - **Chung kết 2 năm liên tiếp:** nhãn mùa đúng màu.
  - `?muc=olympia`, `?muc=chung-ket-lien-tiep` cuộn đúng mục.
- **Đợt B:**
  - **Danh sách:**
    - 9 hàng xen kẽ trái / phải + 1 ô sắp ra mắt;
    - đuôi bong bóng chỉ đúng phía ảnh;
    - bấm mở đúng bài;
    - điện thoại ảnh đều bên trái, tên trong bong bóng.
  - **Trang bài** (thử ít nhất 3 bài, có bài không gắn người nếu có):
    - khối trích nằm đúng chỗ `---` đầu tiên;
    - thẻ nhân vật dính khi cuộn, không chồng footer;
    - tập trước / sau đúng; tập đầu không có thẻ "Tập trước".
- Ở 1440, 1024, 768, 390px, cả sáng và tối:
  - chữ không bị cắt;
  - không có thanh cuộn ngang ngoài ý muốn (trừ dải nghiêng trên điện thoại).
- Bàn phím đi được mọi link và nút, đều có vòng focus. Giảm chuyển động: không có chuyển động.
- Console không có lỗi.
- Báo Kit: đã kiểm những gì, chỗ nào tự quyết khác brief và vì sao.
