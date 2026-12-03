# Yêu cầu v0.30 (Kit đã duyệt): Về chúng tôi, Thư viện, trang 404 và 2 lỗi trang mùa

Làm trên nhánh `redesign` như v0.25–v0.29. Đẩy lên nhánh này không làm site thay đổi; chỉ gộp vào `main` khi xong toàn bộ.

Brief này viết tiếp sau v0.29. Trước khi làm, code phải có sẵn:
- cỡ tiêu đề lớn của OSSPEDIA và ô tìm kiếm cỡ lớn `SearchTrigger` (v0.28 mục 4.1);
- 3 viên số và thẻ mùa chỉ có ảnh bìa (v0.28 mục 6.1, 6.2);
- kiểu tiêu đề mục có icon của Bảng vàng (v0.29 mục 1).

Đọc `CLAUDE.md` trước. Bản mẫu và ảnh chụp:

| Trang | Bản mẫu | Ảnh chụp trong `docs/redesign/v0.30/` |
|---|---|---|
| Về chúng tôi: Giới thiệu (`AboutLayout`, `IntroPage`, `Timeline`) | `ban-mau-gioi-thieu.dc.html` | `gioi-thieu-*.jpg` |
| Về chúng tôi: Cơ cấu tổ chức (`StructurePage`, `OrgDiagram`) | `ban-mau-co-cau-to-chuc.dc.html` | `co-cau-to-chuc-*.jpg` |
| Thư viện (`LibraryPage`) | `ban-mau-thu-vien.dc.html` | `thu-vien-*.jpg` |
| Album mùa / sự kiện (`LibrarySeasonPage`, `LibraryEventPage`, `PhotoGrid`, `Lightbox`) | `ban-mau-album-thu-vien.dc.html` | `album-*.jpg` |
| 404 (`NotFound`) | `ban-mau-404.dc.html` | `404-*.jpg` |

Bản mẫu nằm trong `docs/redesign/`.

File `.dc.html` là mã bản mẫu Kit đã duyệt. Không mở trực tiếp được; dùng để tra màu, cỡ chữ, khoảng cách. Xem hình thì xem ảnh chụp.
- Số liệu thật lấy từ dữ liệu, không chép từ bản mẫu.
- Phần `<script>` của bản mẫu không dùng lại.
- Ảnh người, ảnh trận và ảnh ban trong bản mẫu là ô màu giữ chỗ có icon máy ảnh; site thật dùng ảnh có sẵn. Bìa mùa và bìa sự kiện trong bản mẫu là ảnh thật.
- Ảnh chụp dùng phông thay thế; site thật giữ phông hiện nay.
- Trong bản mẫu: `--accent` = `oss`, `--accent-soft` = `oss-soft`, `--ink-2` = `ink-soft`, `--ink-3` = `ink-muted`, `--bg` = `mist`.

**Cách làm:** bước 0 (commit ảnh mới và brief), rồi 2 đợt. Xong mỗi đợt: chạy phần kiểm tra cuối brief, commit, **dừng, báo Kit**. Mọi thứ đều commit; **không push** (Kit tự push).

---

# Bước 0: commit ảnh mới của Kit và brief

Kit đã thêm ảnh win mùa 1, mùa 5 và cập nhật một số ảnh trong `public/images/thi-sinh/`, `public/images/tran-dau/`. Các ảnh này chưa commit.

1. `git status`: phải đang ở nhánh `redesign`.
2. `node scripts/gen-image-manifest.mjs` để sinh lại `src/data/generated/images.json` theo ảnh mới.
3. Chỉ thêm đúng các đường dẫn sau:
   ```
   git add public/images/thi-sinh public/images/tran-dau src/data/generated/images.json docs/brief-v0.30.md docs/redesign/ban-mau-gioi-thieu.dc.html docs/redesign/ban-mau-co-cau-to-chuc.dc.html docs/redesign/ban-mau-thu-vien.dc.html docs/redesign/ban-mau-album-thu-vien.dc.html docs/redesign/ban-mau-404.dc.html docs/redesign/v0.30
   ```
   - `git add` thư mục lấy cả ảnh thêm, sửa và xoá trong thư mục đó.
   - Hook pre-commit tự thu nhỏ ảnh. Để hook chạy, không dùng `--no-verify`.
4. Trước khi commit, xem `git diff --cached --stat`:
   - Không được có `du-lieu-rieng/`, `.env*`, file `.csv` ngân hàng câu hỏi hay khoá Supabase. Có thì gỡ khỏi lần commit và báo Kit.
5. Commit "Thêm brief v0.30, ảnh win mùa 1 và 5, cập nhật ảnh thí sinh và trận đấu".
6. Nếu `git status` còn file đã sửa ngoài các đường dẫn trên (kể cả ảnh ở thư mục khác trong `public/images/`) thì không tự thêm. Ghi danh sách vào báo cáo cho Kit.

---

# Đợt A: 2 lỗi trang mùa, Về chúng tôi

## 1. Sửa trang mùa (Kit thấy sau v0.29)

### 1.1 Đoạn dưới "Vòng loại" xuống dòng giữa cụm
Đoạn nằm trong `CompetitionSections.tsx` và dùng chung cho mọi mùa, nên sửa một chỗ là đủ. Hiện chữ bị ngắt giữa cụm, ví dụ "nhóm 4" ở cuối dòng và "hạng 10–12." ở dòng sau.

- **Chia đoạn thành 3 phần.** Từ `sm` trở lên, mỗi phần là một dòng riêng (`sm:block`). Dưới `sm`, các phần nối nhau bằng dấu cách.
  1. "{n} thí sinh có kết quả cao nhất vào vòng Bán kết."
  2. Chỉ khi `seededDraw`: "Các thí sinh được chia vào 3 trận Bán kết bằng bốc thăm theo nhóm hạt giống:"
  3. Chỉ khi `seededDraw`: "nhóm 1 gồm hạng 1–3, nhóm 2 hạng 4–6, nhóm 3 hạng 7–9, nhóm 4 hạng 10–12."
- **Chỉ được ngắt giữa các cụm sau.** Mỗi cụm là một `span` `whitespace-nowrap`; giữa các cụm là dấu cách thường.
  - Phần 1: "{n} thí sinh có kết quả cao nhất" | "vào vòng Bán kết."
  - Phần 2: "Các thí sinh được chia vào 3 trận Bán kết" | "bằng bốc thăm theo nhóm hạt giống:"
  - Phần 3: "nhóm 1 gồm hạng 1–3," | "nhóm 2 hạng 4–6," | "nhóm 3 hạng 7–9," | "nhóm 4 hạng 10–12."
- Giữ `max-w-[820px]` và `text-ink-soft`. Chỗ này bỏ `noBreakRange`, vì cụm `nowrap` đã giữ "10–12" liền nhau.
- Có thể viết một component nhỏ nhận mảng cụm rồi render như trên.

### 1.2 Ảnh Quán quân ở khung thông tin trang mùa
Kit đã thêm ảnh win cho mùa 1 và mùa 5 (bước 0), nên giờ mùa nào cũng có ảnh `s{n}-…-win.jpg`.

- **Hàm mới `championSeasonPhoto(personId, season)` trong `data.ts`:**
  - lấy ảnh `kind === "win"` có `season` đúng mùa đó và có thật (`hasImage`);
  - không có thì dùng `personPhoto(personId, { season })` như hiện nay.
- `InfoChampion` thêm `photo?: string`. `SeasonDetail` truyền `photo: championSeasonPhoto(id, season)`.
- `SeasonInfobox` dùng `c.photo ?? comp.avatar(c.id, c.season)`. Không sửa `ossCompetition.avatar`, vì bảng trận đang dùng hàm này.
- Ảnh tròn giữ tiêu điểm `imageFocus` (ảnh người `50% 25%`), để vòng nguyệt quế trên đầu không bị cắt.
- **Sửa `championPhoto`** (Hall of Fame, trang chủ):
  - hàm đang lấy ảnh win đầu tiên tìm thấy, nhưng Chu Đức Huy và Nguyễn Việt Thành giờ có 2 ảnh win;
  - sửa để lấy ảnh win của **mùa lớn nhất**, đúng như chú thích của hàm.

## 2. Về chúng tôi: khung chung (`AboutLayout`)
Xem `gioi-thieu-sang.jpg`.

- **Bỏ thanh tab dính** ở góc phải trên cùng.
- **`h1` "Về chúng tôi":** cỡ lớn như OSSPEDIA (`clamp(3.2rem, 7vw, 5.6rem)`, đậm 800).
- **Dòng mô tả:** 18px `ink-soft`, chỉ xuống dòng giữa 2 cụm (`span` `inline-block`): "Câu chuyện, chặng đường" | "và bộ máy tổ chức của Olympia Sóc Sơn."
- **2 tab dạng viên** ngay dưới mô tả, cách 28px (`nav aria-label="Về chúng tôi"`):
  - **Khung ngoài:** `inline-flex`, khoảng cách 4px, đệm 4px, bo tròn, viền `line-2`, nền `surface`.
  - **Mỗi tab** là một `NavLink`:
    - cao 40px, đệm ngang 20px, bo tròn;
    - 15px đậm 600 `ink-soft`; rê chuột chữ `oss`;
    - tab đang chọn: nền `ink`, chữ `surface`.
  - Không dính khi cuộn.
- **Nội dung trang con** cách tab 48px.

## 3. Giới thiệu (`IntroPage`, `Timeline`)
Xem `ban-mau-gioi-thieu.dc.html` và `gioi-thieu-*.jpg`. Thứ tự mới: khối giới thiệu → Những con số ấn tượng → Những cột mốc đáng nhớ. Bỏ cả 2 dải nền đen (`paper-dark`).

### 3.1 Khối giới thiệu
- **Lưới 2 cột** `380px minmax(0, 1fr)`, khoảng cách 40px, 2 cột cao bằng nhau. Dưới 960px: 1 cột.
- **Thẻ thương hiệu (trái):**
  - **Khung:** nền `#17162B`, chữ trắng, bo 24px, đệm 40px 32px. Mọi thứ căn giữa cả dọc lẫn ngang, cách nhau 18px.
    - Chế độ tối: nền `#1B1A34` và viền trong `inset 0 0 0 1px rgb(255 255 255 / .08)`.
  - **Logo:** giữ `Logo` và dòng `site.name` tô chuyển màu như hiện nay; logo rộng khoảng 168px.
  - **Khẩu hiệu** `site.slogan`: 25px đậm 700, `line-height: 1.3`.
    - Chỉ xuống dòng sau dấu phẩy: "Tri thức ở đâu," | "chúng tôi vươn cao tới đó".
  - **Ngày thành lập:** "Thành lập 26/07/2017" từ `site.foundedDate`, 14px `#C9C6E0`, `tabular-nums`.
- **Cột phải**, căn giữa dọc, các phần cách nhau 18px:
  - 2 đoạn `site.intro`: 17px, `line-height: 1.75`, `ink`, không căn đều hai bên;
  - bên dưới là 2 ảnh `aboutTop`, `aboutBottom` cạnh nhau, khoảng cách 16px (điện thoại 10px):
    - ảnh tỉ lệ 4:3, bo 18px;
    - chú thích "Tập thể Olympia Sóc Sơn" và "Các thành viên Olympia Sóc Sơn": 13,5px `ink-muted`, cách ảnh 8px.

### 3.2 Tiêu đề 2 mục (kiểu dùng chung cho trang này)
"Những con số ấn tượng" và "Những cột mốc đáng nhớ" dùng cùng một kiểu. Kit muốn tiêu đề căn giữa và nổi bật hơn.

- **Khối tiêu đề:** căn giữa, xếp dọc.
- **Khối lập phương 3 màu** (`aria-hidden`), cao khoảng 29px, rộng 26px, cách tiêu đề 14px. Đây là SVG `viewBox="0 0 30 34"` gồm 3 mặt:
  - `<polygon points="15,1 29,9 15,17 1,9" fill="#7CC6F4"/>`
  - `<polygon points="1,9 15,17 15,33 1,25" fill="#7A52E0"/>`
  - `<polygon points="29,9 15,17 15,33 29,25" fill="#D6336C"/>`
- **`h2`:**
  - `clamp(2.1rem, 3.6vw, 2.9rem)`, đậm 800, `letter-spacing: -0.03em`, `line-height: 1.1`;
  - `padding-bottom: .06em` để dấu và chân chữ không bị cắt.
- **Chữ tô chuyển màu ngang:** `bg-clip-text text-transparent`.
  - Sáng: `linear-gradient(90deg, #4B32C8 0%, #7A52E0 45%, #D6336C 100%)`.
  - Tối: `linear-gradient(90deg, #B3A8FF 0%, #C9A6FF 45%, #FF86B4 100%)`.
- **Khoảng cách các mục:** mỗi mục cách mục trước 80px (điện thoại 64px).

### 3.3 Những con số ấn tượng
- **Lưới 2 ô** `2fr 3fr`, khoảng cách 16px, cách tiêu đề 32px. Dưới 960px: 1 cột.
- **Mỗi ô** (`section`): nền `surface`, viền `line`, bo 20px, đệm 24px 24px 26px. **Mọi thứ căn giữa.**
  - Tên nhóm (`h3`): 14px đậm 650 `ink-muted`.
  - Danh sách cách tên nhóm 18px; số cột bằng số chỉ số trong nhóm; khoảng cách 12px.
- **Mỗi chỉ số** xếp dọc, căn giữa, cách nhau 4px:
  - **Icon:** trong vòng tròn 44px nền `oss-soft`; icon 24px màu `oss`, cách số 8px;
  - **Số:** giữ `CountUp`, `font-display` 46px đậm 800, `letter-spacing: -0.02em`, `ink`, `tabular-nums`;
  - **Nhãn:** 14,5px `ink-soft`.
- **Dưới 640px:** số 36px; danh sách tối đa 2 cột, nên nhóm 3 chỉ số xếp thành 2 + 1.

### 3.4 Những cột mốc đáng nhớ
**Chú giải:** 2 viên căn giữa dưới tiêu đề, cách 20px, khoảng cách 10px:
- mỗi viên: cao 34px, đệm ngang 14px, bo tròn, viền `line`, nền `surface`, 14px `ink-soft`;
- chấm 10px: `oss` và `cube-pink`.

**Dòng thời gian:** viết lại nhánh đầy đủ của `Timeline` (trang Giới thiệu). **Nhánh `compact`** (hồ sơ thí sinh) và CSS của nó **giữ nguyên**.

- **Nhóm theo năm.** Danh sách cách chú giải 36px; các năm cách nhau 8px.
  - Mỗi năm là một `section aria-label="Năm 2017"`:
    - lưới `120px minmax(0, 1fr)`, khoảng cách cột 20px;
    - đệm trên 12px, viền trên `line`.
  - **Năm** (`h3`): `font-display` 30px đậm 800 `oss`, `letter-spacing: -0.02em`, cách trên 6px.
    - Dính khi cuộn: `position: sticky; top: calc(var(--header-h) + 20px); align-self: start`.
- **Mỗi cột mốc** (`li`):
  - **Lưới:** `56px 22px minmax(0, 1fr) auto`, khoảng cách cột 10px, đệm dọc 10px.
  - **Cột ngày:** "dd/mm", không có năm, vì năm đã ở cột trái.
    - `<time dateTime>`, 13,5px đậm 600 `ink-muted`, `tabular-nums`, cách trên 3px.
  - **Chấm:** tròn 12px, nằm giữa cột 22px, cách trên 6px, viền `0 0 0 3px` màu nền trang.
    - Màu `oss`; Đường lên đỉnh Olympia: `cube-pink`; giữ màu hiện nay cho kiểu `event`.
  - **Đường dọc** 2px `line-2` đi qua tâm các chấm. Trong mỗi năm, đường bắt đầu ở chấm đầu và dừng ở chấm cuối.
  - **Chữ:** giữ `Text` (tên là link, hành động, phần nổi bật), 15,5px, `line-height: 1.45`.
    - Tên đậm 650 `ink`. Dòng phụ 13,5px `ink-muted`.
    - **Phần nổi bật:** cột mốc OSS màu `oss`; cột mốc Đường lên đỉnh Olympia màu `#C2255C` (tối: `#F27AA6`).
  - **Ảnh nhỏ** ở cuối dòng, chỉ khi có ảnh thật:
    - `button` 64×48px, bo 10px; ảnh `object-cover` theo `imageFocus`;
    - `aria-label="Xem ảnh cột mốc dd/mm/yyyy"`, con trỏ `zoom-in`, rê chuột có vòng 2px `oss`;
    - bấm thì mở `Lightbox` ở đúng ảnh đó (giữ `gallery` hiện nay).
- **Bỏ:** ảnh xem trước khi rê chuột, nút máy ảnh cạnh ngày, bấm vùng trống của dòng để mở ảnh, trạng thái `has-active` / `is-active`, bố cục so le trái / phải. Xoá CSS của nhánh đầy đủ không còn dùng.
- **Dưới 640px:**
  - năm nằm trên danh sách, không dính, 24px, cách danh sách 4px;
  - lưới `48px 18px minmax(0, 1fr) auto`, khoảng cách 8px;
  - ảnh nhỏ 52×40px.

## 4. Cơ cấu tổ chức (`StructurePage`, `OrgDiagram`)
Xem `ban-mau-co-cau-to-chuc.dc.html` và `co-cau-to-chuc-*.jpg`. Muốn xem chuyển động thì mở bản mẫu trên canvas.

Kit muốn chuyển động hiện đại và mượt hơn. Giữ cách làm hiện nay: sơ đồ toả, bấm một ban thì chuyển sang bố cục chi tiết bằng FLIP (`element.animate`), bấm logo hoặc Esc để quay về. Bản mẫu mô phỏng FLIP bằng `transition` của `left` / `top`; site thật vẫn dùng FLIP.

- **Easing chung:** `cubic-bezier(.2, .7, .2, 1)`.
- **Giảm chuyển động** (`prefersReducedMotion`): không có chuyển động nào ở mục này.
- **`StructurePage`:** `h2` "Cơ cấu tổ chức" chỉ cho trình đọc màn hình (`sr-only`), vì tab đã ghi tên trang.

### 4.1 Ô ban
- **Kích thước:** 336×72px, bo 20px, viền `line`, nền `surface`, `box-shadow: 0 12px 30px -24px rgb(26 27 58 / .5)`.
- **Bên trong:** đệm `0 18px 0 14px`, khoảng cách 14px, chữ căn trái.
  - **Icon:** trong vòng tròn 44px nền `oss-soft`; icon 22px màu `oss`.
  - **Tên ban:** 17px đậm 700.
  - **Dòng trưởng ban** "Trưởng ban: Anh Nguyễn Việt Thành" (`leaderTitle` + `leader`): 13px `ink-muted`, không xuống dòng. Ban chưa có trưởng ban thì bỏ dòng này.
- **Sơ đồ** (từ `lg`):
  - lưới cột `336px 200px 336px`, giữ `justify-content: space-between`;
  - hàng `72px 40px 1fr 1fr`, cao tối thiểu 560px.
- **Bố cục chi tiết** (từ `lg`):
  - lưới cột `150px 336px minmax(0, 1fr)`, khoảng cách cột 40px;
  - hàng `1fr repeat(5, 72px) 1fr`, khoảng cách hàng 10px.

### 4.2 Lúc hiện ra
Chạy một lần, khi sơ đồ vào màn hình (`useInViewOnce` đang có).

- **Logo:** mờ → rõ, phóng từ 0.82 lên 1, 700ms.
- **5 ô:** bay từ phía logo ra chỗ của mình.
  - Bắt đầu ở 40% quãng đường từ chỗ của ô về tâm logo, scale .94, mờ.
  - Mỗi ô 700ms. Ô đầu trễ 150ms, mỗi ô sau trễ thêm 80ms.
- **Đường nối:** tự vẽ từ logo ra (`stroke-dashoffset` 1 → 0 với `pathLength="1"`), 800ms.
  - Đường đầu trễ 450ms, mỗi đường sau trễ thêm 70ms. Thay cho `transition` 600ms hiện nay.

### 4.3 Rê chuột / focus một ban ở sơ đồ
- **Ô:** nhấc 3px, viền `oss`, `box-shadow: 0 18px 34px -22px rgb(75 50 200 / .55)`.
- **Đường nối của ban đó:** `stroke-opacity` .85, dày 2px.
- **Đốm sáng chạy từ logo ra ô:** thêm một `path` thứ hai cùng `d`, `pathLength="1"`.
  - Nét `oss` dày 3px, `stroke-linecap: round`, `stroke-dasharray: .07 2`.
  - Chỉ hiện khi đang rê hoặc focus ô đó.
  - `stroke-dashoffset` chạy từ .07 về −1 trong 1,3s, `linear`, lặp lại.
  - Gợi ý cách làm: state `hoverIndex`, hoặc `:has()`.

### 4.4 Bấm một ban: chuyển sang bố cục chi tiết
- **Thời gian:** FLIP 600ms (đổi `FLIP_MS`).
  - Đi sang chi tiết: ô thứ i trễ `i × 35ms`.
  - Quay về: ô thứ i trễ `(4 − i) × 35ms`.
- **Logo:** nhỏ từ 200px xuống 150px. FLIP phải tính cả `scale` (`from.width / to.width`), không chỉ dịch.
- **Đường nối:** mờ đi trong 150ms lúc bắt đầu trượt.
- **Ô ở bố cục chi tiết:**
  - nền, viền và bóng trong suốt (chuyển 300ms);
  - rê chuột: nền `oss` 7%.
- **Thanh chọn:** một phần tử nằm sau cột ô (`aria-hidden`), cùng cột 2, cao 72px.
  - Bo 20px, viền `oss`, nền `oss-soft`, `box-shadow: 0 14px 30px -22px rgb(75 50 200 / .6)`.
  - Nằm đúng hàng của ban đang chọn.
  - Đổi ban thì trượt dọc tới hàng mới trong 450ms.
  - Khi mới vào bố cục chi tiết: hiện dần 300ms sau khi FLIP xong (trễ 500ms).
- **Icon của ban đang chọn:** nền `oss`, chữ `on-oss`, chuyển 300ms.
- **Khung chi tiết:**
  - Lần đầu mở: hiện dần và trượt từ phải 28px về 0; 600ms, trễ 300ms (thay `org-panel-in`).
  - **Đổi ban (theo hướng):**
    - ban mới nằm dưới ban cũ: nội dung đi lên từ 20px phía dưới;
    - ban mới nằm trên: đi xuống từ 20px phía trên.
    - 450ms, hiện dần. Ảnh ban thu từ 1.04 về 1 trong 900ms.
  - **Bố cục khung:**
    - ảnh tỉ lệ 16:10 (thay 4:3), bo 20px;
    - thẻ chữ đè lên đáy ảnh 44px (`-mt-11`), cách 2 bên 18px.
    - Giữ viền trái 4px `oss`, tên ban, dòng trưởng ban (có link hồ sơ nếu có `leaderPerson`) và danh sách nhiệm vụ như hiện nay.
- **Quay về:**
  - Dưới logo thêm chữ "← Về sơ đồ" (13,5px đậm 600 `oss`, `aria-hidden`, vì nút logo đã có `aria-label`).
    - Hiện dần sau khi trượt xong. Rê vào logo thì viền ngoài chuyển sang `oss` 18%.
  - Giữ cách quay về bằng logo, bằng Esc, và trả focus về ô ban vừa chọn.
  - **Khi về sơ đồ:** ô trượt về chỗ cũ, rồi đường nối **vẽ lại** từ logo ra (như mục 4.2).
- **Câu gợi ý** dưới sơ đồ: "Bấm vào một ban để xem trưởng ban và nhiệm vụ." (14px `ink-muted`, căn giữa, cách 22px). Ẩn khi đang ở bố cục chi tiết.

### 4.5 Dưới `lg`
- Giữ như hiện nay: Ban Tổ chức một hàng, 4 ban còn lại lưới 2×2 (dưới 560px: 1 cột); khung chi tiết nằm dưới lưới.
- Ô ban có nội dung mới (mục 4.1), rộng hết ô lưới. Dưới 560px dòng trưởng ban được xuống dòng, 12,5px.
- Ô đang chọn: viền `oss`, nền `oss-soft`.
- Khung chi tiết hiện dần như mục 4.4. Không có thanh chọn, không có đường nối.

## 5. Ghi lại vào `CLAUDE.md` (phần đợt A)
- Trang mùa:
  - đoạn Vòng loại chỉ ngắt giữa các cụm;
  - ảnh Quán quân ở khung thông tin là ảnh win đúng mùa (`championSeasonPhoto`);
  - `championPhoto` lấy ảnh win mùa lớn nhất.
- Về chúng tôi:
  - tab dạng viên dưới mô tả;
  - không còn dải nền đen;
  - tiêu đề mục căn giữa, chữ chuyển màu, có khối lập phương;
  - dòng thời gian nhóm theo năm, ảnh nhỏ bấm mở hộp xem ảnh.
- Cơ cấu tổ chức: các chuyển động ở mục 4 và thời gian của chúng.
- Sửa các đoạn mô tả cũ mâu thuẫn (thanh tab dính, dòng thời gian so le, ảnh xem trước khi rê chuột).

## Kết thúc đợt A
Chạy kiểm tra, commit "v0.30 đợt A", **dừng, báo Kit**.

---

# Đợt B: Thư viện, album, hộp xem ảnh, 404

## 6. Thư viện (`LibraryPage`)
Xem `ban-mau-thu-vien.dc.html` và `thu-vien-*.jpg`.

### 6.1 Đầu trang
- **`h1` "Thư viện":** cỡ lớn như OSSPEDIA.
- **Mô tả:** 2 cụm "Ảnh qua các mùa Olympia Sóc Sơn" | "và các sự kiện khác."
- **3 viên số** (kiểu v0.28 mục 6.1), cách mô tả 28px:
  - "**10** mùa", "**10** sự kiện";
  - "**n** ảnh" = tổng `libraryCount` mọi mùa + `eventLibraryCount` mọi sự kiện.

### 6.2 Hai mục
- **Tiêu đề mục:** kiểu tiêu đề mục của Bảng vàng (`clamp(1.7rem, 2.8vw, 2.3rem)`, đậm 750, icon 28px `oss`).
  - "Các mùa Olympia Sóc Sơn": icon cúp.
  - "Các sự kiện khác": icon máy ảnh.
- **Khoảng cách:** mục đầu cách viên số 52px; mục sau cách 64px. Lưới cách tiêu đề 20px.
- **Lưới:** 5 cột, khoảng cách 16px. Dưới 1100px: 4 cột. Dưới 768px: 3 cột, khoảng cách 12px. Dưới 640px: 2 cột.

### 6.3 Ô mùa
Cùng kiểu thẻ mùa v0.28 mục 6.2 (dùng lại component nếu tách được). Khác ở 3 điểm:
- **Link:** cả ô là link tới `libraryPath(n)`, `aria-label="Thư viện ảnh mùa n, năm học 2020–2021, 5 ảnh"`.
- **Ảnh bìa:** `SeasonCover` vuông của mùa (logo mùa), không lấy ảnh đầu của album.
- **Viên phải:** icon máy ảnh 14px + "n ảnh", thay cho năm học.
  - Mùa chưa có ảnh: ô không phải link, mờ `opacity: .55`, viên phải ghi "Chưa có ảnh".

### 6.4 Ô sự kiện
- **Link:** cả ô là link tới `eventLibraryPath(id)`.
- **Ảnh bìa:** `EventCover` vuông, bo 20px, viền trong 1px `line`.
  - Viên phải dưới: icon máy ảnh + "n ảnh", cùng kiểu ô mùa.
- **Dưới ảnh:**
  - tên sự kiện 15px đậm 700, `line-height: 1.35`, cách ảnh 10px;
  - ngày (`eventTimeLabel`) 13px `ink-muted`, `tabular-nums`, cách tên 2px.
- **Rê chuột:** ảnh nhấc 3px, bóng như ô mùa, tên đổi `oss`. Giảm chuyển động thì không nhấc.
- Sự kiện chưa có ảnh: như ô mùa.

### 6.5 Khối fanpage
- **Vị trí:** cách lưới sự kiện 64px.
- **Khung:** `flex-wrap`, 2 phần đẩy ra 2 bên (`justify-between`), khoảng cách 16px, đệm 22px 26px, bo 20px, nền `surface`, viền `line`.
- **Trái:**
  - vòng tròn 44px nền `#1877F2`, icon Facebook trắng 22px;
  - cạnh vòng tròn là câu "Xem thêm ảnh và video trên fanpage Olympia Sóc Sơn" (16px đậm 600 `ink`), cách 14px.
- **Phải:** nút "Mở fanpage" (`site.facebook`, mở tab mới, `rel="noreferrer"`).
  - Cao 44px, đệm ngang 20px, bo tròn.
  - Nền `oss`, chữ `on-oss` 15px đậm 650.

## 7. Album mùa / sự kiện và hộp xem ảnh
Xem `ban-mau-album-thu-vien.dc.html`, `album-*.jpg`. Hộp xem ảnh: `album-hop-xem-anh*.jpg`.

### 7.1 Đầu trang (`LibrarySeasonPage`, `LibraryEventPage`)
- Giữ vụn bánh mì.
- **`h1`:** cỡ `lg` (`clamp(2.2rem, 4.2vw, 3.4rem)`, đậm 750).
- **Dòng phụ** "2020–2021 · 5 ảnh": 16px `ink-soft`, `tabular-nums`.
- **Các nút viên** nằm dưới dòng phụ, cách 20px, khoảng cách 8px. Không đặt bên phải tiêu đề như hiện nay.
  - **Kiểu nút:** cao 38px, đệm ngang 15px, bo tròn, viền `line-2`, nền `surface`, `ink` 14px đậm 600.
    - Rê chuột: viền và chữ `oss`.
  - **Mũi tên** là icon caret 16px màu `oss`.
  - **Mùa:** "Trang mùa 4", "‹ Mùa 3", "Mùa 5 ›".
  - **Sự kiện:** "Trang sự kiện", "‹ Sự kiện trước", "Sự kiện sau ›"; giữ `title` là tên sự kiện.
  - Giữ cách tìm mùa / sự kiện liền kề có ảnh như hiện nay.

### 7.2 Lưới ảnh kiểu bento (`PhotoGrid`)
- **Lưới:** 4 cột, mỗi hàng 220px, khoảng cách 12px, `grid-auto-flow: dense`, cách nút 32px.
  - **Từ 4 ảnh:** ảnh đầu 2 cột × 2 hàng; các ảnh sau 1×1.
  - **3 ảnh:** ảnh đầu 2×2; 2 ảnh còn lại mỗi ảnh 2 cột × 1 hàng.
  - **2 ảnh:** mỗi ảnh 2 cột × 2 hàng.
  - **1 ảnh:** 4 cột × 2 hàng.
  - **Dưới 900px:** 2 cột, mỗi hàng 160px. Ảnh đầu 2×2, các ảnh sau 1×1; nếu số ảnh sau là số lẻ thì ảnh cuối rộng 2 cột.
- **Mỗi ô:**
  - là `button` lấp kín ô, bo 18px, `overflow: hidden`, con trỏ `zoom-in`;
  - ảnh `object-cover` theo `imageFocus`, rê chuột phóng 1.03 (giữ như hiện nay);
  - rê chuột: vòng `0 0 0 3px` `oss`; focus: `outline` 3px `oss`, cách 3px.
- **Viên chú thích** ở góc trái dưới, cách mép 10px:
  - nền `rgb(15 16 34 / .62)`, chữ trắng 13px đậm 600, cao 28px, đệm ngang 11px, bo tròn;
  - không xuống dòng; rộng tối đa `calc(100% - 20px)`, dài quá thì cắt bằng dấu "…".
- **Nhãn ngắn `label`:** thêm vào phần tử của `libraryPhotos` và `eventPhotos`. `alt` giữ như cũ.
  - Mùa: "Ảnh bìa", "Bán kết 1"…, "Chung kết", ảnh thêm trong `thu-vien/` là "Ảnh 1", "Ảnh 2"…
  - Sự kiện: "Ảnh bìa", ảnh trao giải dùng `caption`, ảnh thêm là "Ảnh 1"…
- Ô trống (chưa có ảnh) giữ như hiện nay.

### 7.3 Hộp xem ảnh (`Lightbox`, dùng chung)
Giữ toàn bộ cách hoạt động của `<dialog>`: focus giữ trong hộp và trả về chỗ đã mở, Esc, phím ← →, vuốt, tải trước ảnh liền kề, bấm nền để đóng.

- **Nền** đặc `#0A0A18` (không trong suốt), hiện dần 160ms.
- **Lưới 4 hàng:** thanh trên | ảnh | chú thích | dải ảnh nhỏ.
  - **Thanh trên** (đệm 14px 18px):
    - trái: bộ đếm "2 / 5" (14px đậm 600, trắng 80%, `tabular-nums`);
    - phải: nút đóng.
  - **Giữa:** lưới `64px minmax(0, 1fr) 64px`: nút ‹ | ảnh | nút ›.
    - Ảnh `object-contain`, rộng tối đa 100%, cao tối đa `min(70vh, 720px)`, bo 10px.
  - **Chú thích** (`caption`, không có thì `alt`): 15px trắng 85%, căn giữa, cách ảnh 14px.
  - **Dải ảnh nhỏ** (chỉ khi có từ 2 ảnh): hàng ngang căn giữa, khoảng cách 8px, đệm 14px 18px 18px.
    - Nhiều ảnh thì cuộn ngang (`overflow-x: auto`, `justify-content: safe center`).
    - **Mỗi ảnh nhỏ:** `button` 72×48px, bo 8px, `object-cover`, mờ `opacity: .55`, `aria-label="Ảnh 3: …"`.
    - **Ảnh đang xem:** `opacity: 1`, vòng `0 0 0 2px` trắng, `aria-current="true"`. Tự cuộn vào khung nhìn (`scrollIntoView({ block: "nearest", inline: "nearest" })`).
    - Bấm ảnh nhỏ thì chuyển tới ảnh đó.
- **Nút** đóng / ‹ / ›: tròn 44px, nền trắng 10%, rê chuột 20%, icon trắng.
- **1 ảnh** (ảnh trận `MatchCard`): không có bộ đếm, nút chuyển hay dải ảnh nhỏ, như hiện nay.
- **Dưới 640px:**
  - ẩn 2 nút ‹ › (vuốt để chuyển);
  - ảnh rộng hết;
  - ảnh nhỏ 56×38px.
- **Giảm chuyển động:** không hiện dần.
- Dòng thời gian (mục 3.4) dùng chung hộp này, nên có dải ảnh nhỏ cuộn ngang.

## 8. Trang 404 (`NotFound`)
Xem `ban-mau-404.dc.html` và `404-*.jpg`. Bỏ `PageHeader`.

- **Khung:** rộng tối đa 1200px, đệm 72px 24px 96px.
  - Lưới `minmax(0, 1.1fr) minmax(0, .9fr)`, khoảng cách 48px, căn giữa dọc.
- **Cột trái:**
  - "Lỗi 404": 15px đậm 650 `ink-muted`.
  - **`h1` "Không tìm thấy trang này":** cách dòng trên 10px.
    - `clamp(2.6rem, 5vw, 4.2rem)`, đậm 800, `letter-spacing: -0.03em`, `line-height: 1.02`, `text-wrap: balance`.
  - **Đoạn giải thích:** cách 18px; 17px, `line-height: 1.65`, `ink-soft`, rộng tối đa 34em.
    - Nội dung: "Đường dẫn có thể đã thay đổi hoặc nội dung chưa được đăng. Bạn thử tìm, hoặc đi tới một mục dưới đây."
  - **Ô tìm kiếm:** `SearchTrigger` cỡ lớn, cách 28px, rộng tối đa 560px, cao 56px.
  - **5 nút viên**, cách 22px, khoảng cách 8px:
    - **Kiểu nút:** cao 40px, đệm ngang 15px, bo tròn, viền `line-2`, nền `surface`, 14,5px đậm 600. Rê chuột: viền và chữ `oss`.
    - **Nút "Về trang chủ":** nền và viền `oss`, chữ `on-oss`, icon nhà 18px.
    - **4 nút còn lại:** OSSPEDIA, Bảng vàng, Human of OSS, Thư viện.
- **Cột phải** (`aria-hidden`):
  - **Chữ "404":** `font-display` `clamp(9rem, 17vw, 15rem)`, đậm 800, `letter-spacing: -0.06em`, `line-height: .9`.
    - Tô chuyển màu: `linear-gradient(135deg, #7CC6F4 0%, #7A52E0 52%, #D6336C 100%)`, `bg-clip-text text-transparent`.
  - **Khối lập phương** (SVG ở mục 3.2), rộng 78px:
    - đặt ở `right: 6%; top: -8%`, xoay 12°;
    - `drop-shadow(0 14px 22px rgb(75 50 200 / .35))`.
- **Dưới 860px:**
  - 1 cột, đệm trên 40px, khoảng cách 20px;
  - phần "404" lên trước, căn trái, chữ 7rem;
  - khối lập phương 48px, đặt ở `left: 250px; top: -6px`.
- Giữ `usePageTitle`.

## 9. Ghi lại vào `CLAUDE.md` (phần đợt B)
- Thư viện:
  - ô mùa cùng kiểu thẻ mùa, ảnh bìa là logo mùa, viên số ảnh;
  - ô sự kiện có tên và ngày dưới ảnh;
  - khối fanpage.
- Album:
  - lưới bento theo số ảnh;
  - nhãn ngắn `label`;
  - nút viên dưới tiêu đề.
- `Lightbox`: nền đặc, bộ đếm trái trên, dải ảnh nhỏ.
- Trang 404 mới.
- Sửa các đoạn mô tả cũ mâu thuẫn.

## Kết thúc đợt B
1. Chạy kiểm tra, commit "v0.30 đợt B".
2. `git status` phải sạch, trừ file bị `.gitignore` và các file đã báo Kit ở bước 0.
3. **Không push.** Báo Kit `git log --oneline -4` và nhắc Kit chỉ cần chạy `git push origin redesign`.

---

## Kiểm tra trước khi báo xong (mỗi đợt)
- `npm run build`, `npm run typecheck`, `npm run kiem-tra-du-lieu` đều qua.
- **Bước 0:**
  - ảnh win mùa 1 và mùa 5 có trong `images.json`;
  - lần commit không có file riêng tư.
- **Đợt A:**
  - **Trang mùa:**
    - mở đủ 10 mùa: đoạn Vòng loại không ngắt giữa cụm ở 1440, 1024, 768, 390px;
    - mùa 3 chỉ có câu đầu;
    - khung thông tin của cả 10 mùa là ảnh win đúng mùa;
    - Hall of Fame và trang chủ: Huy dùng ảnh win mùa 2, Thành dùng ảnh win mùa 6.
  - **Giới thiệu:**
    - tab đổi trang đúng, tab đang chọn nền `ink`;
    - 2 tiêu đề mục căn giữa, chữ chuyển màu rõ ở cả sáng và tối;
    - 2 ô số căn giữa;
    - dòng thời gian đủ 25 cột mốc, nhóm đúng năm, năm dính khi cuộn;
    - bấm ảnh nhỏ mở đúng ảnh trong hộp xem ảnh.
  - **Cơ cấu tổ chức:**
    - lúc hiện ra chạy 1 lần;
    - rê từng ban có đốm sáng trên đúng đường nối;
    - bấm ban → trượt sang chi tiết, thanh chọn nằm đúng ban;
    - đổi ban: thanh trượt dọc, nội dung vào đúng hướng;
    - bấm logo và Esc đều quay về, đường nối vẽ lại, focus về ô vừa chọn;
    - đổi cỡ cửa sổ khi đang ở sơ đồ: đường nối vẫn khớp;
    - dưới 1024px không có đường nối, chạm mở / đóng khung.
- **Đợt B:**
  - **Thư viện:**
    - 10 ô mùa đúng số ảnh, 10 ô sự kiện có tên và ngày;
    - tổng số ảnh ở viên số bằng tổng các ô;
    - khối fanpage mở đúng link.
  - **Album:**
    - thử mùa có 2, 3, 5 ảnh và sự kiện có 1–2 ảnh: lưới không có ô trống;
    - viên chú thích đúng nhãn;
    - nút ‹ › mùa / sự kiện đúng.
  - **Hộp xem ảnh:**
    - bộ đếm đúng;
    - bấm ảnh nhỏ chuyển đúng, ảnh đang xem tự cuộn vào khung;
    - ← →, vuốt, Esc, bấm nền đều chạy, focus trả về chỗ đã mở;
    - ảnh trận (1 ảnh) không có dải ảnh nhỏ.
  - **404:** vào một đường dẫn không có (vd `#/khong-co`); ô tìm kiếm mở hộp tìm kiếm; 5 nút đi đúng trang.
- **Ở 1440, 1024, 768, 390px, cả sáng và tối:**
  - chữ không bị cắt;
  - không có thanh cuộn ngang ngoài ý muốn (trừ dải ảnh nhỏ trong hộp xem ảnh).
- Bàn phím đi được mọi link và nút, đều có vòng focus. Giảm chuyển động: không có chuyển động.
- Console không có lỗi.
- **Báo Kit:**
  - đã kiểm những gì;
  - chỗ nào tự quyết khác brief và vì sao;
  - các file chưa commit (nếu có).
