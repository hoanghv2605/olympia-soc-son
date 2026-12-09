// Liệt kê ảnh còn thiếu theo từng nhóm. Chỉ đọc, không sửa file nào.
// Chạy: npm run anh-con-thieu
import { expectedImageGroups } from "./lib/expected-images.mjs";
import { read } from "./lib/read-data.mjs";
import { scanImages } from "./lib/scan-images.mjs";

const have = new Set(scanImages());

const groups = expectedImageGroups(have);
const site = read("site");
const events = read("events").sort((a, b) => a.stt - b.stt);

// ===== In kết quả =====
let totalHave = 0;
let totalAll = 0;
for (const g of groups) {
  const missing = g.items.filter((i) => !i.options.some((o) => have.has(o)));
  const done = g.items.length - missing.length;
  totalHave += done;
  totalAll += g.items.length;
  console.log(`\n## ${g.title}: đã có ${done} / ${g.items.length}`);
  for (const i of missing) {
    const [first, ...rest] = i.options;
    console.log(`  - public/${first}${rest.length ? ` (hoặc ${rest.map((r) => `public/${r}`).join(", ")})` : ""}  ← ${i.label}`);
  }
}
console.log(`\nTổng: đã có ${totalHave} / ${totalAll} ảnh.`);

// Tùy chọn (không bắt buộc, không tính vào tổng)
const heroMain = site.images.heroMain;
console.log(
  `\n## Tùy chọn: ảnh lớn dự phòng trang chủ (chỉ dùng khi chưa mùa nào có ảnh Chung kết): ${
    have.has(heroMain) ? "đã có" : "chưa có"
  } public/${heroMain}`,
);

// Thông tin: Thư viện ảnh theo mùa (public/images/thu-vien/mua-{n}/, tên file tùy ý). Không tính là thiếu.
const seasonNums = [...new Set(read("seasons").map((s) => s.season))].sort((a, b) => a - b);
console.log("\n## Thư viện (thông tin, không tính là thiếu): số ảnh trong public/images/thu-vien/mua-{n}/");
for (const n of seasonNums) {
  const dir = `images/thu-vien/mua-${n}/`;
  const c = [...have].filter((p) => p.startsWith(dir)).length;
  console.log(`  - Mùa ${n}: ${c} ảnh`);
}

// Thông tin: Thư viện ảnh theo sự kiện (public/images/thu-vien/su-kien/{id}/, tên file tùy ý). Không tính là thiếu.
console.log("\n## Thư viện sự kiện (thông tin, không tính là thiếu): số ảnh trong public/images/thu-vien/su-kien/{id}/");
for (const e of events) {
  const dir = `images/thu-vien/su-kien/${e.id}/`;
  const c = [...have].filter((p) => p.startsWith(dir)).length;
  console.log(`  - ${e.name}: ${c} ảnh`);
}
