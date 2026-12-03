# Yêu cầu v0.25 (Kit đã duyệt): giao diện mới, bước 1: nền chung, chế độ tối, trang chủ

Đọc `CLAUDE.md` trước. **Trình bày kế hoạch trước khi sửa.**

**Làm trên nhánh `redesign`** (Kit đã tạo sẵn). Không merge vào `main`, không push lên `main`. Trang thật trên GitHub Pages giữ giao diện cũ cho tới khi Kit gộp nhánh. Đây là bước 1 trong chuỗi nâng cấp giao diện; các trang khác có brief riêng sau.

Làm **2 đợt, mỗi đợt một commit**:
- **Đợt A** (mục 1–7): nền chung cho mọi trang. Commit "v0.25 đợt A", rồi **dừng lại báo Kit kiểm tra**.
- **Đợt B** (mục 8–16): trang chủ theo bản mẫu. Chỉ làm khi Kit bảo làm tiếp. Commit "v0.25 đợt B".

Mỗi đợt xong phải chạy `npm run build`, `npm run typecheck`, `npm run kiem-tra-du-lieu`.

Không thêm thư viện npm. Giữ router (`#/`), dữ liệu và mọi chức năng hiện có (tìm kiếm, xem nhanh, hộp số liệu nổi, Lightbox, đường dẫn `?tran=` / `?muc=`…).

**Tài liệu tham khảo** (trong `docs/redesign/`):
- `ban-mau-trang-chu.dc.html`: mã bản mẫu trang chủ Kit đã duyệt. File này chạy trong công cụ dựng mẫu nên **không mở trực tiếp bằng trình duyệt được**. Dùng để tra đúng mã màu (khối `.t-light` / `.t-dark` trong thẻ `<style>`), kích thước, đường SVG.
- `trang-chu-sang.jpg`, `trang-chu-toi.jpg`, `trang-chu-sang-dien-thoai.jpg`, `trang-chu-toi-dien-thoai.jpg`: ảnh chụp bản mẫu (máy tính 1440px, điện thoại 390px).
  - Phông chữ trong ảnh là phông thay thế. Phông thật vẫn là Bricolage Grotesque / Be Vietnam Pro.
  - Bản mẫu dùng ảnh tạm và chữ viết tắt thay ảnh người, nhãn "Ảnh tạm" chỉ có trong bản mẫu. Web thật dùng ảnh thật như hiện nay.
- Brief này là chuẩn. Chỗ nào ảnh và brief lệch nhau thì theo brief.

---

# Đợt A: nền chung (áp dụng cho mọi trang)

## 1. Bảng màu mới

Giữ tên token cũ để ít phải sửa component, chỉ đổi giá trị; thêm vài token mới. Mọi màu khai báo một chỗ trong `src/index.css`.

| Token (`--color-…`) | Sáng | Tối | Dùng cho |
|---|---|---|---|
| `mist` | `#F6F7FB` | `#0F1022` | nền trang (giữ tên cũ) |
| `surface` *(mới)* | `#FFFFFF` | `#181A33` | nền thẻ, ô, bảng, hộp nổi |
| `surface-2` *(mới)* | `#EEF0F8` | `#22254A` | nền phụ: ô tìm kiếm, ô trường khi chưa có logo, dòng bảng xen kẽ |
| `line` *(mới)* | `#E1E3EE` | `#2A2D52` | viền thẻ, đường kẻ bảng |
| `line-2` *(mới)* | `#D9DCEB` | `#363A6B` | viền nút, ô nhập |
| `ink` | `#1A1B3A` | `#ECEBFA` | chữ chính |
| `ink-soft` | `#55577A` | `#B4B3D3` | chữ phụ |
| `ink-muted` *(mới)* | `#6B6E8F` | `#9493B6` | chữ nhỏ xám: nhãn, ngày, trục biểu đồ |
| `oss` | `#4B32C8` | `#B3A8FF` | tím chủ đạo: link, icon, viền nhấn, nền nút chính |
| `oss-deep` | `#3A25A8` | `#CFC7FF` | hover của nút nền `oss` |
| `oss-soft` | `#F1EEFD` | `#262350` | nền nhạt tím |
| `on-oss` *(mới)* | `#FFFFFF` | `#15142B` | chữ trên nền `oss` |
| `band` *(mới)* | `#1A1B3A` | `#2C236E` | khối nền tối tràn ngang (`paper-dark`) |
| `foot` *(mới)* | `#15142B` | `#0A0B18` | chân trang |
| `contour` *(mới)* | `#E3E1F2` | `#1C1E3E` | họa tiết đường đồng mức (mục 4) |

- **Giữ nguyên ở cả 2 chế độ**, vì là cặp nền + chữ tự đủ: huy chương `gold-*`, `silver-*`, `bronze-*`; `gold-text`; `cube-blue`, `cube-pink`, `teal`; các biến `--ratio-*`, `--stage-*` của biểu đồ.
- **`paper-dark`** dùng nền `band` (giữ lớp vân nhẹ), chữ trắng ở cả 2 chế độ.
- **Chân trang** dùng nền `foot`, không dùng `paper-dark` nữa.
- **`.section-title`** đổi sang màu `ink` như bản mẫu, áp dụng mọi trang. Tiêu đề mục không còn màu tím.

## 2. Chế độ tối

**Cơ chế**
- Thuộc tính `data-theme="light" | "dark"` trên `<html>`.
- Giá trị token cho chế độ tối đặt trong `:root[data-theme="dark"] { … }`. Tailwind 4 sinh tiện ích từ biến CSS nên đổi biến là đủ. **Không dùng `@theme inline`** cho các màu này.
- Khai báo `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));` để dùng `dark:` ở chỗ thật sự cần.
- Đặt `color-scheme: light` / `dark` theo chế độ (thanh cuộn, ô nhập đổi theo).

**Chọn chế độ**
- Mặc định **theo máy** (`prefers-color-scheme`). Máy đổi thì web đổi theo, khi người xem chưa tự chọn.
- Người xem bấm nút thì đổi và nhớ bằng `localStorage` khóa `oss-theme` (`"light"` / `"dark"`), bọc try/catch.
- **Không nháy màu khi tải trang:** script nhỏ trong `<head>` của `index.html` đặt `data-theme` trước khi React chạy (đọc `localStorage`, không có thì theo `matchMedia`).
- `<meta name="theme-color">`: 2 thẻ có `media` theo `prefers-color-scheme` (`#F6F7FB` / `#0F1022`); khi bấm đổi thì cập nhật bằng JS.
- Logic gom vào `src/lib/theme.ts` (hook `useTheme()`: chế độ hiện tại + hàm đổi).

**Nút đổi chế độ trên header**
- Icon tròn cùng kiểu nút tìm kiếm, đặt **giữa nút tìm kiếm và nút menu**, hiện cả máy tính lẫn điện thoại.
- Đang sáng: icon mặt trăng (`PiMoon`), `aria-label="Chuyển sang giao diện tối"`. Đang tối: icon mặt trời (`PiSun`), `aria-label="Chuyển sang giao diện sáng"`.
- Đổi chế độ: chỉ nền và chữ của `body` chuyển dần 250ms. Giảm chuyển động thì đổi tức thì.

## 3. Rà màu viết cứng để chế độ tối không vỡ

Hiện có khoảng 73 chỗ `bg-white`, 63 chỗ `text-white`, 34 mã hex trong `.tsx/.ts` và 42 trong `index.css`. Rà từng chỗ theo quy tắc:

- **`bg-white` là nền thẻ / ô / hộp** → `bg-surface`, giữ độ trong (`bg-white/80` → `bg-surface/80`). Header: `bg-white/60`, `bg-white/85` → `bg-surface/…`; `border-white/70` → `border-line`.
- **`bg-white` / `text-white` nằm trên ảnh, trên khối `paper-dark` hoặc chân trang** → giữ trắng. Ví dụ: nút trên ảnh lớn, chữ trong Hall of Fame.
- **Chữ trên nền `oss`** (`bg-oss text-white`: nút chính, dòng Nhất trận Bán kết…) → `text-on-oss`.
- **Ô logo đối tác và logo trường** giữ nền trắng ở cả 2 chế độ (logo làm cho nền trắng).
- **Màu trong SVG** (vd `ClimbChart`: `#5a5670`, `#1f1b2e`, `fill="#fff"`): SVG không nhận `var()` trong thuộc tính, nên dùng class Tailwind (`fill-ink-muted`, `stroke-ink/25`, `fill-surface`) hoặc `style={{ fill: "var(--color-…)" }}`.
- **Hex trong `index.css`**: đổi sang token, trừ chỗ cố ý (vân `paper-dark`, gradient ảnh giữ chỗ).
- Bóng đổ tím (`rgba(109,40,217,…)`) đổi theo `oss` mới hoặc dùng bóng trung tính.

Mục tiêu đợt A: **mọi trang đọc rõ và hài hòa ở cả 2 chế độ** với màu mới. Bố cục riêng từng trang làm ở các brief sau.

Kiểm tra cả 2 chế độ ở:
- Trang chủ
- Về chúng tôi (Giới thiệu, Cơ cấu tổ chức)
- OSSPEDIA: `/wiki`, danh sách thí sinh (Thẻ và Bảng), hồ sơ, trang mùa (bảng, donut, biểu đồ, ⓘ), các mùa (Thẻ, Bảng, Toàn cảnh), trang trường, sự kiện, DOC
- Bảng vàng (cả 4 mục), Human of OSS (danh sách và bài), Thư viện (2 trang), 404
- Hộp tìm kiếm, thẻ xem nhanh, hộp số liệu nổi, Lightbox, menu điện thoại

## 4. Họa tiết chìm: đường đồng mức

- File **`src/assets/duong-dong-muc.svg`** đã có trong gói Kit chép vào. **Không vẽ lại, không sửa file này.**
  - Đây là một ô lặp 2560 × 2400, nét đen trên nền trong suốt, dùng làm **mask**.
  - Có 2 cụm vòng đồng mức: cụm phải ở trên, cụm trái ở dưới. Lặp theo chiều dọc thì hai bên xen kẽ.
- Bỏ lớp nền màu nước (`body::before` với 3 `radial-gradient`). Nền trang giờ là `mist` phẳng cộng họa tiết này.
- Cách làm trong `SiteLayout`:
  - Khung ngoài cùng thêm `relative isolate`.
  - Thêm một `div` con `aria-hidden`, `absolute inset-0 -z-10 pointer-events-none`, lớp `.topo-bg`:
    ```css
    .topo-bg {
      background-color: var(--color-contour);
      -webkit-mask-image: url("./assets/duong-dong-muc.svg");
      mask-image: url("./assets/duong-dong-muc.svg");
      -webkit-mask-size: 2560px auto; mask-size: 2560px auto;
      -webkit-mask-repeat: repeat-y; mask-repeat: repeat-y;
      -webkit-mask-position: top center; mask-position: top center;
    }
    ```
  - Đường dẫn `url()` tính từ `src/index.css` để Vite tự xử lý. Kiểm tra trên `npm run dev` và bản build; mask cần tải qua http, mở file trực tiếp sẽ không thấy.
- Họa tiết **cuộn theo trang** (không cố định). Chỉ lộ ở phần nền trống, thẻ và khối nền màu che lên.
- Rất nhạt: phải nhìn kỹ mới thấy. Thấy rõ như hoa văn là sai màu.

## 5. Nút lên đầu trang (`BackToTop`, đã có)

- Hiện khi đã cuộn quá **1 lần** chiều cao màn hình (hiện là 1,5 lần).
- **Hiện ra từ từ:** luôn nằm trong DOM. Hiện: `opacity` 0 → 1 và trượt lên 10px trong 200ms. Ẩn: ngược lại, rồi `visibility: hidden`, `tabIndex={-1}`, `aria-hidden`.
- Giảm chuyển động: chỉ mờ dần, không trượt.
- Kiểu mới: tròn 46px, nền `surface`, viền `line-2`, icon màu `ink`, bóng nhẹ. Rê chuột: nền `oss-soft`, icon `oss`. Giữ vị trí góc dưới phải và khoảng an toàn iPhone. Giữ nhãn "Lên đầu trang".

## 6. Phông chữ trích dẫn

- Thêm **Newsreader** nghiêng (400, 500) vào thẻ Google Fonts trong `index.html`.
- Token `--font-quote: "Newsreader", Georgia, serif`, lớp `.font-quote` (kèm `font-style: italic`).
- Dùng cho câu trích ở ô Human of OSS và khối Cảm nhận trên trang chủ (đợt B). Trang bài Human of OSS để brief sau.

## 7. Ghi lại vào `CLAUDE.md`

Sửa mục **Thiết kế**: bảng token mới, quy tắc `bg-surface` / `text-on-oss` / màu trong SVG, chế độ tối (cơ chế, khóa `oss-theme`), họa tiết đường đồng mức, nút lên đầu trang. Bỏ mô tả "nền màu nước".

Xong đợt A: build, typecheck, kiểm tra dữ liệu. Tự xem các trang ở mục 3 cả 2 chế độ ở 1440px và 390px. Commit "v0.25 đợt A". **Dừng, báo Kit** những gì đã làm và chỗ nào còn lấn cấn.

---

# Đợt B: trang chủ theo bản mẫu

Thứ tự mới:
1. Ảnh lớn
2. Chân dung những nhà vô địch
3. OSSPEDIA | Human of OSS
4. Chung kết mùa n
5. Bạn có biết?
6. Cảm nhận
7. Đồng hành
8. Tìm đến

**Khoảng cách giữa các khối đều nhau: 64px từ `md`, 48px trên điện thoại.** Khối nằm cạnh nhau cách 20px. Khung nội dung giữ `max-w-6xl px-5`.

## 8. Bỏ khối giới thiệu ngắn

Bỏ `h2` "Sân chơi kiến thức của học sinh Sóc Sơn từ năm …" và đoạn giới thiệu. Link "Tìm hiểu về Olympia Sóc Sơn" chuyển thành nút nhỏ trong ảnh lớn (mục 9).

## 9. Ảnh lớn

**Bỏ:** 3 chữ O, S, S lồng ảnh (và CSS `.photo-letter`, `.letter-tip`, `.letter-wrap` nếu không còn dùng); `HeroTiles` (xóa component nếu không còn dùng); dòng chú thích "Chung kết Olympia Sóc Sơn mùa n"; link phủ cả ảnh.

**Khung**
- Bo 24px, `overflow: hidden`.
- Cao tối thiểu `clamp(440px, 44vw, 600px)`, nội dung dài thì khung cao thêm.

**Ảnh chuyển dần**
- Danh sách ảnh: ảnh Chung kết thật của **tối đa 4 mùa gần nhất có ảnh**, mới trước. Bắt đầu từ `heroSeason()` rồi lùi dần, bỏ qua mùa chưa có ảnh.
- Mỗi ảnh `object-fit: cover`, `imageFocus`, giữ `saturate(0.85)`.
- Ảnh đang hiện có `alt="Chung kết Olympia Sóc Sơn mùa {n}"`, các ảnh còn lại `aria-hidden`. Ảnh đầu tải ngay, các ảnh sau tải trước khi tới lượt.
- Tự chuyển **mỗi 6 giây**, mờ dần chéo 900ms.
- Dừng tự chuyển khi: rê chuột lên ảnh, focus trong ảnh, tab bị ẩn, hoặc người xem bấm tạm dừng.
- Giảm chuyển động: không tự chuyển, bấm chấm thì đổi tức thì.
- 1 ảnh thì không có chấm, không tự chuyển.
- 0 ảnh thì dùng nền dự phòng như hiện nay (`hero/hero-main.jpg` hoặc nền chuyển màu + khối lập phương).

**Điều khiển** (góc trên phải, cách mép 16–18px)
- Các chấm: chấm đang chọn là viên dài 26px trắng, còn lại 8px trắng 45%, cao 6px.
- Mỗi chấm là nút có `aria-label="Chung kết mùa {n}"` và `aria-pressed`. Rê hoặc focus hiện "Chung kết mùa {n}" bằng `useChartTooltip`, không dùng `title`.
- Nút tạm dừng / chạy tiếp: tròn 32px, nền tối trong, viền trắng 40%, `aria-label` đổi theo trạng thái.
- Nhóm có `role="group" aria-label="Chọn ảnh"`.

**Lớp phủ:** `linear-gradient(180deg, rgba(12,12,30,.6) 0%, rgba(12,12,30,.3) 45%, rgba(12,12,30,0) 70%)`. Bỏ lớp phủ cũ.

**Chữ** (góc trên trái, căn trái)
- Khoảng đệm: trên 64px (cả điện thoại, để chữ không đụng các chấm); trái phải `clamp(28px, 4vw, 52px)`; dưới `calc(14% + 16px)` để chữ không chạm dãy núi.
- Slogan giữ cách chọn ngẫu nhiên của v0.24 (`heroSloganLines`, `isLongSlogan`), ngoặc kép quanh cả câu, `sr-only` đọc liền một câu.
- Kiểu chữ: trắng, `font-display`, đậm 750, `line-height: 1.04`, `letter-spacing: -0.025em`.
  - Câu ngắn: cỡ `clamp(2.4rem, 5.2vw, 4.4rem)`, khối chữ rộng tối đa 760px.
  - Câu dài: cỡ `clamp(1.6rem, 3vw, 2.6rem)`, khối chữ không giới hạn rộng.
  - **Từ `md`, mỗi phần " / " nằm đúng một dòng** (`white-space: nowrap`). Câu Thánh Gióng phải đúng 3 dòng như Kit đã thống nhất. Dưới `md` thì tự xuống dòng (`text-balance`).
- Dưới slogan, cách 18px:
  - Hàng 2 nút như cũ: "Xem kết quả mùa {latest}" (nền trắng, chữ `ink`) và "Tra cứu thí sinh" (nền tối trong, viền trắng).
  - Dòng dưới: nút nhỏ **"Tìm hiểu về Olympia Sóc Sơn"** → `/ve-chung-toi`. Chữ 14px trắng, nền trắng 14%, viền trắng 32%, có icon ⓘ (`PiInfo`) đứng trước. Đây là ngoại lệ có chủ đích của quy tắc "không icon trong nút"; ghi vào `CLAUDE.md`.

**Khung dãy núi ở mép dưới ảnh**
- SVG nằm trong khung ảnh, sát đáy (`absolute left-0 -bottom-px w-full h-auto`), `aria-hidden`, `viewBox="0 0 1200 200"`. Chép đúng đường vẽ dưới đây (lấy từ bản mẫu).
- Lớp trước cùng tô **đúng màu nền trang**, nên mép dưới ảnh thành viền núi lượn sóng như khung tranh. Dãy núi chỉ chiếm phần đáy, không đè chữ hay nút.

```html
<!-- lớp xa (mtn-1) + mặt khuất (mtn-1s) -->
<path d="M0,200 C50,186 120,128 180,108 Q250,86 320,106 C380,122 430,130 500,128 L640,128 C760,126 860,114 930,98 Q1010,70 1090,94 C1140,110 1175,150 1200,190 L1200,200 Z" fill="mtn-1"/>
<path d="M250,96.5 Q285,96 320,106 C380,122 430,130 500,128 L420,200 L300,200 L270,140 Z" fill="mtn-1s"/>
<path d="M1010,82.5 Q1050,82 1090,94 C1140,110 1175,150 1200,190 L1200,200 L1070,200 L1036,140 Z" fill="mtn-1s"/>
<!-- núi chính (mtn-2) + mặt khuất (mtn-2s) -->
<path d="M0,200 C80,192 140,176 210,166 C290,154 350,140 420,128 C480,118 540,106 590,92 L690,60 Q740,40 790,58 L880,92 C930,106 980,116 1040,128 C1100,140 1160,160 1200,196 L1200,200 Z" fill="mtn-2"/>
<path d="M740,49.5 Q765,49 790,58 L880,92 C930,106 980,116 1040,128 C1100,140 1160,160 1200,196 L1200,200 L820,200 L800,150 L776,100 Z" fill="mtn-2s"/>
<!-- đường leo chấm chấm -->
<path d="M600,186 L706,164 L640,140 L716,116 L676,92 L734,70 L740,50" fill="none" stroke="oss" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.5 8"/>
<!-- lớp trước cùng = màu nền trang -->
<path d="M0,200 C70,196 130,178 210,174 C300,170 370,184 450,190 C520,194 580,195 660,195 L760,195 C860,195 940,176 1030,170 C1100,166 1160,180 1200,200 Z" fill="mist"/>
<!-- cờ trên đỉnh -->
<line x1="740" y1="49" x2="740" y2="22" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
<polygon points="740,22 760,27.5 740,33" fill="#D9A93A"/>
```

- Chữ `mtn-1`, `oss`, `mist`… ở trên chỉ là tên token màu. Viết thật bằng `style={{ fill: "var(--color-…)" }}` hoặc class Tailwind, vì SVG không nhận `var()` trong thuộc tính.
- Màu các lớp núi, thêm vào bảng token (chỉ dùng ở đây):

| Token | Sáng | Tối |
|---|---|---|
| `mtn-1` | `#E8E5F7` | `#171936` |
| `mtn-1s` | `#DDD8F3` | `#13152E` |
| `mtn-2` | `#D3CCF1` | `#21235A` |
| `mtn-2s` | `#C3B9EB` | `#1A1C4A` |

- **Chuyển động** (điểm nhấn duy nhất của trang chủ, thay cho lật ô ảnh):
  - Chỉ chạy **lần đầu trong phiên** (cờ `sessionStorage`, giống `HeroTiles` cũ).
  - 3 lớp núi mọc lên lần lượt: `scaleY` 0 → 1 từ đáy (`transform-box: fill-box; transform-origin: 50% 100%`), 900ms `cubic-bezier(.2,.8,.2,1)`, trễ 0 / 140 / 280ms.
  - Đường chấm hiện mờ dần lúc 900ms. Cờ dựng lên (`scaleY` từ gốc cờ) lúc 1300ms trong 400ms.
  - Giảm chuyển động: hiện thẳng trạng thái cuối.

## 10. Chân dung những nhà vô địch (thay ô Bảng vàng)

- **Một khối rộng hết khung**, mọi thứ căn giữa, bo 20px, đệm 34px trên dưới / 30px hai bên.
- **Màu theo chế độ:**
  - Sáng: nền tối `#17162B`, chữ vàng (như ô Bảng vàng cũ).
  - Tối: nền **vàng kim** `#D9B45A`, chữ nâu đậm, để nổi bật giữa trang tối.

  Token riêng:

  | Token | Sáng | Tối |
  |---|---|---|
  | `hof` (nền) | `#17162B` | `#D9B45A` |
  | `hof-line` (viền) | `#17162B` | `#E8C976` |
  | `hof-ink` (tiêu đề, tên) | `#E6C36F` | `#241A05` |
  | `hof-text` (chữ phụ) | `#C9C6E0` | `#3A2C0A` |
  | `hof-ring` (vòng ngoài ảnh) | `#C9A24C` | `#241A05` |

- **Tiêu đề** `h2` **"Chân dung những nhà vô địch"**: cỡ `clamp(1.7rem, 2.8vw, 2.3rem)`, `font-display` đậm, màu `hof-ink`, icon cúp `PiTrophy` đứng trước. Tiêu đề là link `/bang-vang`.
- **Bỏ** câu mô tả và dòng "8 nhà vô địch OSS · 9 vòng nguyệt quế…".
- **Lưới nhà vô địch:**
  - Thứ tự như `championCards()`.
  - Từ `md` mỗi người rộng 1/8 hàng, `flex-wrap`, căn giữa (nhiều hơn 8 người thì xuống hàng, hàng cuối căn giữa). Dưới `md` mỗi người 1/4 hàng.
  - Mỗi người là một link tới hồ sơ, `aria-label="{Tên} · Quán quân mùa {các mùa}"`. Bỏ hộp tên nổi, vì tên đã hiện sẵn.
  - Ảnh: `championPhoto` như v0.24, tròn 64px (dưới `md` 50px). Vòng `0 0 0 3px hof, 0 0 0 5px hof-ring`.
  - Tên dưới ảnh, 15px đậm 600, màu `hof-ink`, chia 2 dòng:
    - **Tên 3 chữ:** dòng 1 là họ, dòng 2 là tên đệm + tên ("Chu" / "Đức Huy").
    - **Tên 4 chữ trở lên:** 2 chữ đầu / phần còn lại ("Phạm Ngô" / "Bảo Minh").
    - Viết hàm `nameLines(name)` trong `format.ts`.
  - Dòng 3: "Mùa 1, 2", 13px màu `hof-text`.
- **Nút "Vào Bảng vàng"** căn giữa dưới lưới: viền `hof-ring`, chữ `hof-ink`, bo tròn.

## 11. OSSPEDIA | Human of OSS

- Từ `md` hai ô **rộng bằng nhau, cao bằng nhau** (2 cột, cách 20px); điện thoại xếp dọc.
- Cả 2 ô: nền `surface`, viền `line`, bo 20px, đệm 28px / 30px. Rê chuột chỉ đổi viền sang `oss` như v0.23.
- Tiêu đề `h3` cỡ 28px `font-display`, **bỏ icon** trước tiêu đề.

**OSSPEDIA**
- Bỏ dòng số liệu "10 mùa · … thí sinh · … trường · … sự kiện".
- Dải bìa mùa (`SeasonStrip`): **10 ô vuông lấp đầy bề ngang ô**.
  - Lưới 10 cột bằng nhau, cách 8px, ô vuông (`aspect-ratio: 1`), bo 10px. Dưới 760px thì 5 cột.
  - Mùa mới nhất viền `oss` 2px cách 2px.
- Dải logo trường (`SchoolStrip`): **dùng đúng lưới đó** (10 cột, 5 cột dưới 760px), nên 5 logo thẳng cột với 5 mùa đầu. Logo tròn, lấp ô.
- Giữ nhãn "Mùa giải" / "Trường", 2 chip "Danh sách thí sinh" / "Sự kiện khác", ô tìm kiếm ở đáy ô.

**Human of OSS** (`StoryEntry`)
- Bỏ "{n} câu chuyện".
- Hàng trên: trái là tên (18px đậm, màu `oss`) và vai trò (14px `ink-soft`); phải là ảnh tròn 88px, vòng `0 0 0 3px surface, 0 0 0 5px oss`.
- Dưới: câu trích rộng hết ô, `font-quote` nghiêng, 22px, `line-height` 1.45, tối đa 4 dòng.
- Rồi "Tập n · dd/mm/yyyy", 13px `ink-muted`.
- 2 nút ở đáy ô: "Đọc câu chuyện" (nền `oss`, chữ `on-oss`), "Tất cả câu chuyện" (viền).

## 12. Chung kết mùa n (`LatestSeason`)

- **Hàng tiêu đề:** trái là `h2` "Chung kết mùa {n}". Phải là "Ngày dd/mm/yyyy · **Xem toàn bộ mùa {n}**" (link), canh theo chân chữ, xuống dòng được trên điện thoại. Bỏ link "Xem toàn bộ mùa" ở cuối khối.
- **Từ `lg`, 2 cột tỉ lệ khoảng 1 : 1,8.** Hai cột cao bằng nhau, dưới `lg` xếp dọc.
- **Cột trái: 4 hàng bằng nhau**, kéo giãn cho bằng chiều cao biểu đồ, cách nhau 10px. Thứ tự: Quán quân rồi những người còn lại như hiện nay.
  - Mỗi hàng: ảnh tròn 52px (`personPhoto(id, { season: n })`, chưa có ảnh thì chữ viết tắt) với vòng trắng 2px.
  - Tên (`PersonLink`, 16px đậm 600), dưới là danh hiệu (13px đậm, mờ 75%). Điểm `font-display` 26px đậm, `tabular-nums`, sát phải.
  - **Tô theo huy chương:** Quán quân vàng, Á quân bạc, Quý quân đồng. Biến CSS mới (gradient nên không vào `@theme`):

    | Biến | Sáng | Tối |
    |---|---|---|
    | `--fill-gold` | `linear-gradient(135deg,#F8EABB,#E5C468)`, viền `#D6B04F`, chữ `#3A2905` | `linear-gradient(135deg,#EBD283,#C59C3D)`, viền `#E8C976`, chữ `#241A05` |
    | `--fill-silver` | `linear-gradient(135deg,#F4F5F8,#CBD0DA)`, viền `#BCC2CF`, chữ `#1E2333` | `linear-gradient(135deg,#DCE0E8,#A4ABB9)`, viền `#CBD0DB`, chữ `#161A26` |
    | `--fill-bronze` | `linear-gradient(135deg,#F6DDC8,#D29C70)`, viền `#C68A5B`, chữ `#3A1E0A` | `linear-gradient(135deg,#E6BA95,#AA6C40)`, viền `#D9A57C`, chữ `#2A1405` |

  - Bỏ thẻ Quán quân to có ảnh 3:4 hiện nay.
- **Cột phải:** `ClimbChart compact` trong một thẻ nền `surface`, viền `line`, bo 20px. Không có tiêu đề hay dòng chú thích trên biểu đồ, không tô vùng dưới đường. Giữ hiệu ứng vẽ dần khi cuộn tới.

## 13. Bạn có biết?

Giữ bố cục v0.23. Đổi màu theo token: nền `surface`, viền `line`, bo 18px.

## 14. Cảm nhận

- **Bỏ tiêu đề** "Cảm nhận về Olympia Sóc Sơn". Khối giữ `aria-label="Cảm nhận về Olympia Sóc Sơn"`.
- Dải nền `paper-dark`: sáng `band` xanh than, tối `band` tím đậm. Đệm gọn hơn `section-band`: **36px trên, 26px dưới**.
- Thẻ trích: nền `surface`, chữ `ink`, bo 18px, đệm 22px / 24px, rộng tối đa 760px.
  - Hàng trên: ảnh tròn **76px** (vòng `0 0 0 3px surface, 0 0 0 5px oss`), tên (17px đậm) + vai trò. Link "Đọc bài phỏng vấn" chuyển lên **cuối hàng này**, sát phải.
  - Câu trích: `font-quote` nghiêng, 19px, `line-height` 1.55. Giữ chiều cao bằng câu dài nhất như hiện nay.
- Chấm chuyển và nút tạm dừng dưới thẻ, như cũ. Chấm đang chọn trắng 24px, còn lại `#6E6C99` (sáng) / `#7066BE` (tối).
- Giữ tự chuyển 7 giây và các điều kiện dừng hiện có.

## 15. Đồng hành và Tìm đến

- **Đồng hành:** tiêu đề, dòng "{n} đơn vị…" và các nhóm **căn giữa**. Ô logo nền trắng ở cả 2 chế độ.
- **Tìm đến:** giữ bố cục, đổi màu theo token.

## 16. Ghi lại vào `CLAUDE.md` và `README.md`

- **Trang chủ:** thứ tự khối mới, ảnh lớn chuyển dần 4 mùa, khung dãy núi, khối Chân dung những nhà vô địch, Chung kết mùa n kiểu mới, Cảm nhận không tiêu đề.
- **Chuyển động:** bỏ `HeroTiles`, thêm dãy núi mọc và ảnh chuyển dần 6 giây.
- **Slogan:** căn trái, kích thước mới; câu dài hơn câu Thánh Gióng thì kiểm lại ở 768px.
- **Ngoại lệ icon:** nút "Tìm hiểu về Olympia Sóc Sơn".

---

## Kiểm tra trước khi báo xong (mỗi đợt)

- `npm run build`, `npm run typecheck`, `npm run kiem-tra-du-lieu` đều qua.
- Xem ở 1440, 1024, 768, 390px, **cả sáng và tối**. Không có chữ chìm vào nền, viền trắng lạc, ô trắng chói ở chế độ tối.
- Bật "giảm chuyển động" của máy: không có hiệu ứng chạy, ảnh lớn không tự chuyển.
- Chỉ dùng bàn phím: tới được và dùng được nút đổi chế độ, các chấm ảnh, nút tạm dừng, nút lên đầu trang. Vòng focus thấy được ở cả 2 chế độ.
- Tải lại trang ở chế độ tối: không nháy trắng.
- Console không có lỗi.
- Báo Kit: đã kiểm những gì, chỗ nào phải tự quyết khác brief và vì sao.
