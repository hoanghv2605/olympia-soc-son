# Yêu cầu v0.28 (Kit đã duyệt): OSSPEDIA, các trang danh sách, hộp tìm kiếm, thẻ xem nhanh thí sinh

Làm trên nhánh `redesign` như v0.25–v0.27. Đẩy lên nhánh này không làm site thay đổi; chỉ gộp vào `main` khi xong toàn bộ.

Brief này viết tiếp sau v0.27. Nhãn kết quả nền đặc vàng / bạc / đồng (v0.27 mục 2) phải có sẵn trong code trước khi làm.

Đọc `CLAUDE.md` trước. Bản mẫu và ảnh chụp:

| Trang | Bản mẫu | Ảnh chụp trong `docs/redesign/v0.28/` |
|---|---|---|
| OSSPEDIA (`WikiHome`) | `ban-mau-osspedia.dc.html` | `osspedia-*.jpg` |
| Thí sinh (`ContestantList`) | `ban-mau-thi-sinh.dc.html` | `thi-sinh-*.jpg` |
| Các mùa giải (`SeasonList`) | `ban-mau-cac-mua-giai.dc.html` | `cac-mua-giai-*.jpg` |
| Các trường (`SchoolList`) | `ban-mau-cac-truong.dc.html` | `cac-truong-*.jpg` |
| Sự kiện khác (`EventList`) | `ban-mau-su-kien-khac.dc.html` | `su-kien-khac-*.jpg` |
| Hộp tìm kiếm (`SearchDialog`) | `ban-mau-tim-kiem.dc.html` | `tim-kiem-*.jpg` |
| Thẻ xem nhanh (`PersonPreview`) | `ban-mau-xem-nhanh.dc.html` | `xem-nhanh-*.jpg` |

Bản mẫu nằm trong `docs/redesign/`.

File `.dc.html` là mã bản mẫu Kit đã duyệt. Không mở trực tiếp được; dùng để tra màu, cỡ chữ, khoảng cách. Xem hình thì xem ảnh chụp.
- Số liệu thật lấy từ dữ liệu, không chép từ bản mẫu.
- Phần `<script>` của bản mẫu không dùng lại.
- Trong bản mẫu: `--accent` = `oss`, `--accent-soft` = `oss-soft`, `--ink-2` = `ink-soft`, `--ink-3` = `ink-muted`, `--bg` = `mist`.

Làm 3 đợt. Xong mỗi đợt: chạy phần kiểm tra cuối brief, commit, **dừng, báo Kit**.

---

# Đợt A: thành phần chung, OSSPEDIA, danh sách thí sinh

## 1. Sửa từ v0.27

Kit đã duyệt v0.27, không có gì cần sửa.

## 2. Nhãn "Top 12" (nền đặc tím)

Thí sinh vào top 12 nhưng chưa có danh hiệu thì có nhãn "Top 12", cùng kiểu với nhãn vàng / bạc / đồng của v0.27.

- Token mới `--badge-top12: linear-gradient(135deg, #5B3FD4, #4B32C8)`, dùng cho cả 2 chế độ.
- Chữ trắng, đậm 700, cùng `box-shadow` và `text-shadow` với nhãn huy chương.
- Thêm vào `ResultBadge` một giá trị cho kiểu này, ví dụ `medal="top12"`. Không viết một nhãn riêng.
- **Chỉ dùng ở:** thẻ thí sinh (mục 5.3) và thẻ xem nhanh (mục 10). Bảng không dùng: ô không có danh hiệu vẫn là "–".

## 3. Đầu trang 4 trang danh sách

Áp cho Thí sinh, Các mùa giải, Các trường, Sự kiện khác.

- `h1` dùng cỡ `lg` của `PageHeader`: `clamp(2.2rem, 4.2vw, 3.4rem)`, đậm 750.
- **Bỏ dòng mô tả** ở Các mùa giải và Các trường.
- Giữ dòng mô tả ở Thí sinh và Sự kiện khác.

## 4. OSSPEDIA (`WikiHome`)

Xem `ban-mau-osspedia.dc.html` và `osspedia-*.jpg`.

### 4.1 Đầu trang
- **`h1` "OSSPEDIA":**
  - `clamp(3.2rem, 7vw, 5.6rem)`, đậm 800;
  - `letter-spacing: -0.035em`, `line-height: .95`.
  - Thêm một cỡ `xl` cho `PageHeader`, hoặc viết đầu trang riêng trong `WikiHome`.
- **Dòng mô tả:**
  - 18px, `line-height: 1.6`, màu `ink-soft`, rộng tối đa 780px.
  - Chỉ được xuống dòng giữa 3 cụm. Mỗi cụm là một `span` `inline-block`:
    1. "Bách khoa thư về Olympia Sóc Sơn:"
    2. "các mùa giải, thí sinh, trường, sự kiện"
    3. "và thành tích tại Đường lên đỉnh Olympia."
  - Giữa các cụm là dấu cách thường.
- **Ô tìm kiếm lớn:** thêm cỡ `lg` cho `SearchTrigger`.
  - Rộng tối đa 720px, cao 64px (điện thoại 56px), bo tròn.
  - Viền `line-2`, nền `surface`, `box-shadow: 0 1px 0 var(--color-line), 0 10px 30px -18px rgb(26 27 58 / .35)`.
  - Chữ 17px `ink-muted` (điện thoại 15,5px). Icon kính lúp 20px màu `oss`.
  - Phím "/" bên phải: ô 30×30px, bo 9px, nền `surface-2`, viền `line-2`, chữ 14px đậm 600. Ẩn trên điện thoại.
  - Rê chuột: viền `oss`.
  - Nhãn: "Tìm thí sinh, mùa giải, trường, sự kiện…".
- **Dòng gợi ý** dưới ô: 14px `ink-muted`, lề trái 22px.
  - Nội dung: Gõ không dấu cũng được, ví dụ “tra my” hay “mua 7”.

### 4.2 Bốn ô, lưới 2×2
- **Thứ tự:** hàng 1 là Mùa giải | Trường; hàng 2 là Thí sinh | Sự kiện khác.
- **Lưới:** 2 cột, khoảng cách 20px, cách ô tìm kiếm 52px. Dưới 860px: 1 cột, cách 40px.
- **Mỗi ô:**
  - nền `surface`, viền `line`, bo 24px, đệm 26px 28px (dưới 860px: 22px);
  - các phần cách nhau 22px.
  - Rê chuột: viền `oss`, `box-shadow: 0 18px 40px -30px rgb(75 50 200 / .6)`. Không nhấc ô.
- **Hàng trên của ô:**
  - **Trái:**
    - `h2` `clamp(1.9rem, 2.8vw, 2.4rem)`, đậm 750, `letter-spacing: -0.02em`.
    - Dưới `h2` là dòng số 15px, đậm 600, `ink-muted`, `tabular-nums`. Lấy từ dữ liệu:
      - Mùa giải: `{số mùa} mùa · 2017–2026`;
      - Trường: `{số trường} trường`;
      - Thí sinh: `{people.length} thí sinh`;
      - Sự kiện khác: `{số sự kiện} sự kiện · 2023–2026`.
  - **Phải:** vòng tròn 52px (dưới 860px: 44px), nền `oss-soft`, icon 26px màu `oss`. Giữ 4 icon đang dùng.
- **Cả ô bấm được:**
  - Link nằm ở chữ `h2`.
  - `::after` của link phủ cả ô (`position: absolute; inset: 0`, bo 24px).
  - Vòng focus vẽ ở `::after`.
- **Bỏ** đoạn mô tả và phần xem trước cũ: ảnh quán quân, chip loại sự kiện, ô số mùa đầu/cuối.

**Ô Mùa giải: 10 ô tròn**
- Lưới 10 cột, khoảng cách 8px. Dưới 860px: 5 cột, tức 2 hàng × 5.
- **Mỗi ô tròn:**
  - là link tới trang mùa (`seasonPath`), `aria-label="Mùa n"`;
  - `aspect-ratio: 1`, rộng tối đa 52px;
  - nền `oss-soft`, chữ `oss` 17px đậm 700.
  - Rê chuột: nền `oss`, chữ `on-oss`, nhấc 2px. Giảm chuyển động thì không nhấc.
- Bấm vào chỗ khác của ô thì tới `/wiki/cuoc-thi`.

**Ô Trường: 5 ô tròn**
- Lưới 5 cột, khoảng cách 12px (điện thoại 6px), theo thứ tự `schools`.
- **Mỗi trường:**
  - `SchoolBadge` rộng tối đa 60px, là link tới trang trường, `aria-label` = tên đầy đủ;
  - dưới là tên ngắn: bỏ "THPT ", ví dụ "Sóc Sơn". Chữ 13px đậm 600 `ink-soft` (điện thoại 11,5px), `aria-hidden`.
- Bấm vào chỗ khác của ô thì tới `/wiki/truong`.

**Ô Thí sinh, ô Sự kiện khác:** chỉ có hàng trên, không có phần dưới.

**Không lồng link trong link.** Các ô tròn là link riêng, đặt `position: relative; z-index` cao hơn lớp `::after`.

## 5. Danh sách thí sinh (`ContestantList`)

Xem `ban-mau-thi-sinh.dc.html` và `thi-sinh-*.jpg`.

### 5.1 Số thí sinh
- `people` trong `data.ts` đã chỉ gồm thí sinh OSS, hiện là 91 người. Giữ nguyên.
- 3 người chỉ dự Đường lên đỉnh Olympia (`dang-hong-thai`, `nguyen-hoang-phi`, `ha-viet-hoang`):
  - không có trong danh sách và các con số đếm;
  - hồ sơ của họ vẫn mở từ Bảng vàng và hộp tìm kiếm (mục 9.1).
- Dòng mô tả giữ: "{n} thí sinh từng lọt vào top 12 qua các mùa."

### 5.2 Thanh công cụ
- **Khối:** một khối dính dưới header (`position: sticky; top: calc(var(--header-h) + 8px)`, `z-index` dưới header).
  - Nền `surface` 92% + `backdrop-filter: blur(8px)`.
  - Viền `line`, bo 20px, đệm 12px.
  - `flex-wrap`, khoảng cách 10px.
- **Hàng 1: ô tìm**, rộng hết.
  - Cao 44px, bo tròn, viền `line-2`, nền `mist`.
  - Icon `oss`. Chữ 15px.
  - Focus: viền `oss`.
- **Hàng 2: 4 ô chọn dạng viên thuốc**, theo thứ tự Trường | Mùa | Giải | Sắp xếp.
  - Mỗi viên:
    - cao 44px, bo tròn, viền `line-2`, nền `surface`, chữ 14px;
    - bên trong: nhãn (`ink-muted`) rồi `select` (đậm 600, `ink`).
    - Không có nhãn riêng phía trên.
  - `select` bỏ giao diện gốc (`appearance: none`), có `field-sizing: content` (trình duyệt không hỗ trợ thì thôi).
  - Mũi tên tự vẽ ở bên phải viên.
  - **Viên đang lọc** (Trường / Mùa / Giải khác "Tất cả", Sắp xếp khác "Tên A–Z"): nền `oss-soft`, viền `oss`, chữ của `select` màu `oss`.
  - Chế độ tối: `option` có nền `surface`, chữ `ink`.
- **Nút Thẻ | Bảng** ở cuối hàng 2, đẩy sang phải (`margin-left: auto`).
  - Khung ngoài: viền `line-2`, đệm 4px, bo tròn.
  - Mỗi nút cao 34px, đệm ngang 16px, 14px đậm 600, chữ `ink-soft`.
  - Nút đang chọn: nền `ink`, chữ `surface`.
- **Dưới 768px:**
  - thanh không dính;
  - hiện nút "Bộ lọc (n)";
  - 4 viên ẩn cho tới khi bấm nút. Mở ra thì xếp 1 cột, mỗi viên rộng hết.
- **Dòng dưới thanh:** "Hiển thị **n** / 91 thí sinh" (14px, số đậm `ink`). Có lọc thì thêm nút chữ "Xoá bộ lọc".
- Giữ nguyên logic lọc, sắp xếp, tham số trên địa chỉ và lựa chọn Thẻ / Bảng lưu ở `localStorage`.

### 5.3 Thẻ
- **Lưới:** 8 cột, khoảng cách 12px. Dưới 1100px: 6 cột. Dưới 768px: 3 cột, khoảng cách 8px.
- **Không chia nhóm theo chữ cái.** Lưới là một khối liền.
- **Thẻ:**
  - nền `surface`, viền `line`, bo 14px, `overflow: hidden`;
  - cả thẻ là 1 link.
  - Rê chuột: viền `oss`, nhấc 2px, tên đổi màu `oss`. Giảm chuyển động thì không nhấc.
- **Ảnh:** 3:4, `PersonPhoto` (ảnh giữ chỗ khi chưa có ảnh).
- **Phần chữ:** **căn giữa**, đệm 10px 8px 11px (dưới 768px: 7px 8px 8px).
  - **Tên 2 dòng** theo `nameLines` (như khối Chân dung nhà vô địch ở trang chủ):
    - 3 chữ: họ ở dòng 1, tên đệm và tên ở dòng 2;
    - từ 4 chữ: 2 chữ trên, phần còn lại dưới.
    - Chữ 13,5px (dưới 768px: 12,5px), đậm 700, `line-height: 1.3`.
  - Trường, rồi "Mùa 6, 7": 12px `ink-muted`.
  - **Nhãn cuối thẻ:**
    - đẩy xuống đáy (`margin-top: auto; padding-top: 8px`), căn giữa;
    - nhãn đặc cao 21px, chữ 11,5px.
    - Danh hiệu cao nhất trong phạm vi đang lọc (`topTitle(r, mua)`): Quán quân / Á quân / Quý quân.
    - Không có danh hiệu thì nhãn "Top 12" (mục 2).
- Đang lọc mùa n thì ảnh lấy ảnh mùa n như hiện nay.

### 5.4 Bảng
- **Khung:** bảng nằm trong ô `surface`, viền `line`, bo 20px. Điện thoại vuốt ngang.
- **Cột:** Thí sinh | Trường | Mùa tham dự | Danh hiệu OSS.
  - **Thí sinh:** ảnh tròn 36px + tên link (đậm 600).
  - **Trường:** dưới 768px ẩn cột này. Tên trường xuống dòng dưới tên thí sinh (12,5px `ink-muted`).
  - **Mùa tham dự:** mỗi mùa một chip link "Mùa n" tới trang mùa:
    - cao 28px, bo tròn, viền `line-2`;
    - 13px đậm 600;
    - rê chuột: viền và chữ `oss`.
  - **Danh hiệu OSS:** nhãn đặc theo `describeTitles`, ví dụ "Quán quân mùa 7".
    - Mỗi loại một nhãn, `flex-wrap`, khoảng cách 6px.
    - Không có thì "–".
- Rê chuột vào hàng: nền `surface-2`.

## Kết thúc đợt A
Chạy kiểm tra, commit "v0.28 đợt A", **dừng, báo Kit**.

---

# Đợt B: Các mùa giải, Các trường, Sự kiện khác

## 6. Các mùa giải (`SeasonList`, `SeasonCard`, `RegistrationOverview`)

Xem `ban-mau-cac-mua-giai.dc.html` và `cac-mua-giai-*.jpg`.

### 6.1 Dải số và nút Thẻ | Bảng
- Không có dòng mô tả (mục 3).
- **Bên trái:** 3 viên số.
  - Mỗi viên: cao 36px, bo tròn, nền `surface`, viền `line`.
  - Số dùng `font-display` 17px `ink`; chữ 14px `ink-soft`.
  - Nội dung: "**10** mùa", "**91** thí sinh", "**9** Quán quân" (`championCards().length`).
- **Bên phải:** nút Thẻ | Bảng, cùng kiểu mục 5.2.

### 6.2 Thẻ mùa: chỉ ảnh bìa, số mùa và năm học
Kit muốn thẻ chỉ là ảnh bìa của mùa. Viết lại `SeasonCard`:

- **Cả thẻ là 1 link** tới trang mùa, `aria-label="Olympia Sóc Sơn mùa n, năm học 2017–2018"`.
- **Ảnh:** `SeasonCover` vuông 1:1, ảnh `coverPhoto(n)`.
  - Ảnh bìa gốc vuông, nên logo hiện đủ.
  - Chưa có ảnh thì dùng kiểu giữ chỗ có sẵn.
- **Khung:** bo 20px, viền trong 1px `line`.
  - Rê chuột: nhấc 3px, `box-shadow: 0 16px 32px -18px rgb(26 27 58 / .55)`.
  - Giảm chuyển động thì không nhấc.
- **2 viên đè lên góc dưới ảnh**, cách mép 10px:
  - **Trái, "Mùa n":**
    - nền `surface`, chữ `ink` 15px đậm 750, cao 30px, đệm ngang 12px;
    - `box-shadow: 0 4px 14px -6px rgb(0 0 0 / .35)`.
  - **Phải, năm học "2017–2018":**
    - nền `rgb(15 16 34 / .62)`, chữ trắng 13px đậm 600, cao 28px, đệm ngang 11px;
    - `tabular-nums`.
  - Cả 2 viên `white-space: nowrap`.
  - **"Mùa n" phải là một chuỗi liền** (`` `Mùa ${n}` ``). Không để chữ và số thành 2 phần tử con của một khối `flex`, vì khoảng trắng giữa chúng sẽ mất ("Mùa1").
- **Bỏ khỏi thẻ:** tên Quán quân / Á quân / Quý quân, điểm, ngày Chung kết, link Thư viện ảnh. Những thứ này còn ở bảng và trang mùa.
- **Lưới:**
  - 5 cột, khoảng cách 16px, để 10 mùa nằm đúng 2 hàng;
  - dưới 1100px: 4 cột;
  - dưới 768px: 3 cột, khoảng cách 12px;
  - dưới 640px: 2 cột. Viên nhỏ lại: "Mùa n" cao 26px chữ 13,5px; năm học cao 24px chữ 11,5px; cách mép 8px.

### 6.3 Bảng
- Giữ các cột: Mùa | Năm học | Chung kết | Quán quân | Á quân | Quý quân.
- Bảng nằm trong ô `surface`, viền `line`, bo 20px.
- Trước mỗi tên ở 3 cột cuối có chấm huy chương 10px (`MEDAL_DOT`). Quán quân đậm 700, 2 cột kia đậm 500.

### 6.4 Toàn cảnh 10 mùa
- Tiêu đề `h2` "Toàn cảnh {n} mùa", cách phần trên 72px.
- **2 ô cạnh nhau:** `grid-template-columns: minmax(0,1.25fr) minmax(0,1fr)`, khoảng cách 20px. Dưới 1000px xếp dọc.
  - Mỗi ô: nền `surface`, viền `line`, bo 20px, đệm 22px 24px.
- **Ô trái:**
  - `h3` "Thí sinh đăng kí qua các mùa";
  - dòng "**492** lượt đăng kí cho **120** suất vào Bán kết." (số màu `oss`, lấy từ dữ liệu);
  - `SeasonColumnChart` giữ như hiện nay.
- **Ô phải:**
  - `h3` "Từ đơn đăng kí tới ngôi Quán quân";
  - 4 thanh Nam / Nữ; cột nhãn rộng 112px; dưới 640px nhãn nằm trên thanh;
  - chú thích Nam / Nữ;
  - ghi chú "Tính theo lượt…".
- **Thanh trong ô phải ghi % ngay trong từng đoạn.** Thêm tuỳ chọn cho `RatioBar`:
  - chữ trắng 12px đậm 700;
  - đoạn Nữ canh phải;
  - đoạn hẹp dưới 28px thì không ghi.
  - 2 số % của một thanh cộng lại đúng 100: đoạn sau = 100 − đoạn trước.
  - Giữ hộp số khi rê chuột.

## 7. Các trường (`SchoolList`)

Xem `ban-mau-cac-truong.dc.html` và `cac-truong-*.jpg`.

- Không có dòng mô tả (mục 3).
- Thứ tự theo `schoolStats()`.
- **Mỗi trường một hàng.** Cả hàng là 1 link: link ở tên trường, `::after` phủ cả hàng.
  - `grid-template-columns: 64px minmax(0,1.1fr) minmax(0,1fr) auto`, khoảng cách 22px, đệm 18px 22px.
  - Nền `surface`, viền `line`, bo 20px.
  - Rê chuột: viền `oss`, tên đổi màu `oss`.
- **Các phần của hàng:**
  1. `SchoolBadge` 64px.
  2. Tên trường 20px đậm 700. Dưới tên là dòng 14px `ink-muted`: "**67** thí sinh · **92** lượt top 12" (số đậm, màu `ink-soft`).
  3. **Thanh lượt vào top 12:**
     - hàng nhãn: "Lượt vào top 12" (13px `ink-muted`) bên trái, "77%" (đậm, `ink`) bên phải;
     - thanh cao 8px, bo tròn, nền `oss-soft`, phần đầy màu `oss`.
  4. **3 vòng huy chương** Quán quân / Á quân / Quý quân, mỗi vòng trong ô rộng 72px:
     - vòng 42px, nền đặc `--badge-gold` / `--badge-silver` / `--badge-bronze`;
     - số trắng 16px đậm 750, cùng `text-shadow` và `box-shadow` với nhãn đặc;
     - nhãn 12px `ink-muted` dưới vòng;
     - chữ đọc màn hình: "10 Quán quân".
- **Ô huy chương bằng 0 thì ẩn**, kể cả với trình đọc màn hình.
  - Máy tính: ẩn nhưng giữ chỗ (`visibility: hidden`), để Á quân của các trường luôn thẳng một cột.
  - Trường không có huy chương nào thì phần huy chương để trống.
- **Dưới 900px:**
  - lưới `56px minmax(0,1fr)`, logo 56px;
  - thanh và huy chương xuống thành 2 hàng riêng, rộng hết;
  - ô bằng 0 thì `display: none` (không giữ chỗ). Các vòng còn lại xếp từ trái, khoảng cách 18px;
  - trường không có huy chương nào thì ẩn cả hàng huy chương.

## 8. Sự kiện khác (`EventList`, `EventCard`)

Xem `ban-mau-su-kien-khac.dc.html` và `su-kien-khac-*.jpg`.

- Giữ dòng mô tả. Thứ tự theo `stt`.
- **Lưới:** 5 cột, khoảng cách 16px. Dưới 1100px: 4 cột. Dưới 768px: 2 cột, khoảng cách 12px.
- **Thẻ:** nền `surface`, viền `line`, bo 18px.
  - Cả thẻ là 1 link (link ở tên, `::after` phủ thẻ).
  - Rê chuột: viền `oss`, nhấc 2px.
- **Ảnh bìa vuông:** `EventCover` kiểu `square`. Ảnh bìa sự kiện là ảnh vuông.
- **Phần chữ:** đệm 12px 13px 13px, các dòng cách 6px.
  - chip loại sự kiện: cao 24px, nền `oss-soft`, chữ `oss` 12px đậm 700;
  - tên 15px đậm 700 (điện thoại 14px);
  - ngày: `eventDateLabel(e)`, ví dụ "19/05/2024 – 25/05/2024". Chưa có ngày thì `eventTimeLabel(e)`. Chữ 13px `ink-muted`;
  - link "Thư viện ảnh (n)" 13px, nằm trên lớp `::after`, đẩy xuống đáy thẻ.
- **Bỏ dòng phạm vi** (`scope`, "THPT Sóc Sơn, THPT Đa Phúc…") cho thẻ gọn.

## Kết thúc đợt B
Chạy kiểm tra, commit "v0.28 đợt B", **dừng, báo Kit**.

---

# Đợt C: hộp tìm kiếm, thẻ xem nhanh thí sinh

## 9. Hộp tìm kiếm (`search.ts`, `SearchDialog`)

Xem `ban-mau-tim-kiem.dc.html` và `tim-kiem-*.jpg`.

### 9.1 Dữ liệu tìm kiếm (`search.ts`)
Giữ cách tìm hiện có: 6 nhóm, mỗi nhóm tối đa 6 dòng, Bảng vàng tối đa 10 dòng, thứ tự xếp thí sinh như cũ. Thêm:

- **Người chỉ dự Đường lên đỉnh Olympia** (3 người) vào nhóm Thí sinh.
  - Thêm vào `data.ts` danh sách người có trong `people.json` nhưng không phải thí sinh OSS và có dòng trong `olympia.json`.
  - Dòng phụ: "{trường} · Đường lên đỉnh Olympia năm 17" (các năm nối bằng ", ").
  - Xếp như thí sinh chưa có danh hiệu.
- **Thông tin để vẽ hình đầu dòng.** Mỗi kết quả cho biết nó ứng với thí sinh (id), mùa (số), trường (id), sự kiện (id), Human of OSS hay Bảng vàng.
- **Thí sinh:** thêm danh hiệu cao nhất (`Placement`) nếu có.
- **Dòng phụ:**
  - Mùa: "2020–2021 · Quán quân Nguyễn Thùy Dương" (thêm năm học);
  - Sự kiện: "Giao lưu · Năm học 2022–2023" (loại, rồi thời gian);
  - Human of OSS: "Tập 2 · {tiêu đề bài}".
- Gõ đúng "mua" hoặc "oss": hiện 6 mùa **mới nhất trước**.
- **Hàm tô chữ khớp** `highlightParts(title, query)`:
  - trả về các đoạn `{ text, hit }`, chỉ tô lần khớp đầu tiên;
  - chuẩn hoá từng ký tự (như `normalize`), để vị trí khớp trên chuỗi không dấu ứng đúng chữ có dấu. Ví dụ "huy" tô "Huy" trong "Chu Đức Huy", "mua 4" tô cả "Mùa 4";
  - không khớp trong tên (ví dụ khớp ở chữ viết tắt của trường) thì không tô gì.

### 9.2 Khung hộp
Giữ `dialog` + `showModal`, ↑ ↓ Enter Esc, combobox / listbox / `aria-activedescendant`, cuộn dòng đang chọn vào tầm nhìn.

- **Kích thước:** rộng tối đa 680px, cách trên 11vh, cao tối đa `min(660px, 80vh)`.
- **Khung:** bo 20px, viền `line-2`, `box-shadow: 0 36px 90px -36px rgb(15 16 34 / .7)`.
- **Nền phía sau:** `rgb(15 16 34 / .44)` + `backdrop-filter: blur(3px)`. Chế độ tối: `rgb(4 5 16 / .66)`.
- **Khi mở:** hiện dần 160ms (từ `opacity: 0; transform: translateY(-8px) scale(.985)`). Giảm chuyển động thì không.
- **Đầu hộp:**
  - cao 66px, viền dưới `line`;
  - icon kính lúp 20px `oss`;
  - ô nhập 18px, placeholder "Tìm thí sinh, mùa giải, trường, sự kiện…";
  - nút đóng tròn 40px; rê chuột nền `oss-soft`, chữ `oss`.
  - Ẩn nút xoá mặc định của `input[type=search]`.
- **Nhãn nhóm:** 12,5px đậm 650 `ink-muted`, đệm 12px 12px 6px. Không viết hoa.

### 9.3 Dòng kết quả
- **Khung dòng:** cao tối thiểu 58px, đệm 8px 12px, bo 12px, khoảng cách 12px.
- **Thứ tự các phần:** hình đầu dòng | chữ | nhãn | phím ↵.
- **Hình đầu dòng:**
  - Thí sinh: `PersonPhoto` 32×42px, bo 7px, lề ngang 4px để thẳng hàng với hình 40px.
  - Mùa: `SeasonCover` vuông 40px, bo 10px.
  - Trường: `SchoolBadge` 40px.
  - Sự kiện: `EventCover` vuông 40px, bo 10px.
  - Human of OSS: vòng 40px nền `oss-soft`, icon báo 20px màu `oss`.
  - Bảng vàng: vòng 40px, nền `color-mix(in srgb, var(--color-gold) 20%, var(--color-surface))`, icon cúp 20px màu `gold-ink` (tối `#E6C36F`).
- **Chữ:**
  - tên 15,5px đậm 650;
  - dòng phụ 13,5px `ink-muted`;
  - cả 2 dòng một dòng, dài thì "…".
  - **Phần khớp:** chữ `oss`, nền `color-mix(in srgb, var(--color-oss) 13%, transparent)`, bo 3px. Chế độ tối chữ `#C4B5FD`.
- **Nhãn (chỉ thí sinh có danh hiệu):**
  - nhãn đặc nhỏ, cao 22px, 11,5px;
  - chỉ ghi "Quán quân" / "Á quân" / "Quý quân", không ghi mùa.
  - Không có danh hiệu thì không có nhãn (không dùng "Top 12" ở đây).
- **Phím ↵:** ô 26×24px, viền `line-2`, nền `surface`. Chỉ hiện ở dòng đang chọn, `aria-hidden`.
- **Dòng đang chọn:** nền `oss-soft`. Rê chuột thì chọn dòng đó, như hiện nay.

### 9.4 Ô trống, không có kết quả, chân hộp
- **Chưa gõ gì:**
  - câu "Gõ tên thí sinh, mùa, trường hoặc sự kiện. **Không cần gõ dấu.**" (14,5px `ink-soft`);
  - dưới là 5 nút gợi ý: cao 36px, bo tròn, viền `line-2`, 14px; rê chuột viền và chữ `oss`.
    - Các nút: "mùa {mùa mới nhất}" (lấy từ dữ liệu), "Sóc Sơn", "kỷ lục", "Gặp nhau", "Huy".
    - Bấm: điền vào ô nhập, chọn dòng đầu, focus lại ô nhập.
- **Không có kết quả** (`role="status"`):
  - dòng 1: "Không tìm thấy “{từ khoá}”."
  - dòng 2: "Thử gõ ngắn hơn, ví dụ chỉ tên gọi."
- **Chân hộp:**
  - viền trên `line`, đệm 10px 20px, 12,5px `ink-muted`;
  - **bên trái:** ↑ ↓ "chọn", ↵ "mở", Esc "đóng".
    - Mỗi phím là `kbd` cao 22px, bo 6px, viền `line-2`, viền dưới 2px, 12px đậm 600.
  - **bên phải:** "n kết quả" (`aria-live="polite"`), chưa gõ thì trống.

### 9.5 Điện thoại (dưới 768px)
- **Khung:** toàn màn hình như hiện nay; đầu hộp cao 60px; ô nhập 16px.
- **Không tô dòng đang chọn**, vì không có bàn phím; chỉ tô khi đang chạm (`:active`).
- Không có phím ↵, không có chân hộp.
- Dòng kết quả cao tối thiểu 60px.

## 10. Thẻ xem nhanh thí sinh (`PersonPreview`)

Xem `ban-mau-xem-nhanh.dc.html` và `xem-nhanh-*.jpg`. Trên bản mẫu, rê chuột vào tên ở bảng Chung kết, Bán kết. Phần "Các kiểu thẻ xem nhanh" chỉ để duyệt, không làm.

### 10.1 Khung thẻ
- Rộng 300px (hiện là 280px).
- Bo 16px, đệm 14px, viền `line-2`, nền `surface`.
- `box-shadow: 0 22px 48px -20px rgb(26 27 58 / .5)`. Chế độ tối: `rgb(0 0 0 / .8)`.
- Hiện dần 120ms (từ `translateY(-4px)`); giảm chuyển động thì không.

### 10.2 Nội dung
- **Phần trên:** ảnh 54×72px bo 10px | chữ.
  - Tên 16,5px đậm 750.
  - Trường 13,5px `ink-soft`.
  - "Mùa 6, 7" 13px `ink-muted`. Không có mùa OSS thì bỏ dòng.
- **Phần dưới** chỉ có khi có ít nhất 1 nhãn.
  - Vạch `line` ở trên, cách 12px trên và dưới vạch; các nhãn `flex-wrap`, cách nhau 6px.
  - **Nhãn danh hiệu:** nhãn đặc, ghi đủ danh hiệu cao nhất, ví dụ "Quán quân mùa 7".
    - Có mùa OSS mà không có danh hiệu thì nhãn "Top 12" (mục 2).
  - **Nhãn Đường lên đỉnh Olympia:** "Đường lên đỉnh Olympia năm 24" (nhiều năm: "năm 23, 24").
    - Viên cao 24px, bo tròn;
    - nền `color-mix(in srgb, var(--color-cube-pink) 13%, var(--color-surface))`;
    - chữ `#B42A5C` (tối `#F59AB9`), 12,5px đậm 650.
    - Thay cho dòng chữ hồng "Olympia năm thứ …" hiện nay.
- `personPreview` trả thêm loại danh hiệu cao nhất (`Placement`) để chọn màu nhãn.

### 10.3 Giữ nguyên
- hiện sau 350ms, ẩn sau 150ms;
- rê chuột vào thẻ thì thẻ ở lại;
- chỉ bật với chuột, `aria-hidden`;
- vị trí dưới link (cách 8px), không đủ chỗ thì lật lên trên, không tràn mép.

## 11. Ghi lại vào `CLAUDE.md`
- Nhãn "Top 12" nền đặc tím và chỗ được dùng.
- Đầu trang OSSPEDIA và 4 trang danh sách; trang nào có / không có dòng mô tả.
- Thẻ mùa chỉ còn ảnh bìa; thẻ thí sinh tên 2 dòng căn giữa.
- Quy tắc "chữ + số trong khối `flex` phải là một chuỗi liền".
- Hộp tìm kiếm có hình đầu dòng, tô chữ khớp, gồm cả người chỉ dự Đường lên đỉnh Olympia.
- Sửa các đoạn mô tả cũ mâu thuẫn.

---

## Kiểm tra trước khi báo xong (mỗi đợt)
- `npm run build`, `npm run typecheck`, `npm run kiem-tra-du-lieu` đều qua.
- **Đợt A:**
  - **OSSPEDIA:**
    - dòng mô tả chỉ xuống dòng giữa 3 cụm, ở 1440, 1024, 768, 390px;
    - mỗi ô tròn mở đúng mùa / trường;
    - bấm chỗ khác của ô mở trang tổng hợp;
    - Tab đi qua tiêu đề ô rồi từng ô tròn, đều có vòng focus.
  - **Thí sinh:**
    - 91 thẻ;
    - tên 3 chữ và tên 4 chữ chia dòng đúng;
    - lọc Mùa 7 + Giải Quán quân, rồi Xoá bộ lọc;
    - sắp xếp Thành tích;
    - chuyển Bảng và tải lại trang vẫn giữ Bảng;
    - điện thoại: nút Bộ lọc mở / đóng;
    - thanh dính không che header.
- **Đợt B:**
  - **Các mùa giải:**
    - 10 thẻ, logo không bị cắt;
    - chữ "Mùa 10" có dấu cách;
    - bảng và phần Toàn cảnh đúng số;
    - % trong mỗi thanh Nam / Nữ cộng đúng 100.
  - **Các trường:**
    - Đa Phúc không có vòng Quán quân nhưng vòng Á quân vẫn thẳng cột với Sóc Sơn;
    - Xuân Giang không có vòng nào;
    - điện thoại: các vòng xếp từ trái, Xuân Giang không có hàng huy chương.
  - **Sự kiện khác:** 10 thẻ, ảnh bìa vuông, ngày đúng.
- **Đợt C:**
  - **Tìm kiếm** gõ lần lượt "huy", "tra my", "mua 4", "oss", "soc son", "ky luc", "400", "ha viet hoang", "xyzw":
    - đúng nhóm, đúng hình đầu dòng, đúng phần tô;
    - Hà Việt Hoàng có dòng phụ Đường lên đỉnh Olympia.
  - Phím ↑ ↓ Enter Esc. Nút gợi ý điền đúng và giữ focus.
  - Điện thoại toàn màn hình, không tô dòng đầu.
  - **Thẻ xem nhanh** ở trang mùa 7 (Lê Trà My, Nguyễn Tạ Tuấn Minh, Lê Tuấn Tú) và Bảng vàng (Hà Việt Hoàng): đúng nhãn, đúng màu.
- Ở 1440, 1024, 768, 390px, cả sáng và tối:
  - chữ không bị cắt;
  - nhãn không tràn thẻ;
  - không có thanh cuộn ngang ngoài ý muốn.
- Bàn phím đi được mọi link và nút mới, đều có vòng focus. Giảm chuyển động: không có chuyển động.
- Console không có lỗi.
- Báo Kit: đã kiểm những gì, chỗ nào tự quyết khác brief và vì sao.
