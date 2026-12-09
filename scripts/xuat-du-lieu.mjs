// Xuất dữ liệu đang có ra file Excel đúng mẫu (v0.32), để sửa dữ liệu cũ theo cùng một đường với dữ liệu mới.
// Chạy: npm run xuat-du-lieu -- mua-10   → du-lieu-rieng/mua-10.xlsx
//       npm run xuat-du-lieu -- doc4     → du-lieu-rieng/doc4.xlsx (sự kiện dạng mùa thi)
//       thêm --ghi-de để ghi đè file đã có.
import { existsSync, mkdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { eventToSheets, seasonToSheets } from "./lib/excel-chuyen-doi.mjs";
import { PRIVATE_DIR, buildWorkbook } from "./lib/excel-du-lieu.mjs";
import { root } from "./lib/scan-images.mjs";

const target = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!target) {
  console.error("Cách dùng: npm run xuat-du-lieu -- mua-10   hoặc   npm run xuat-du-lieu -- doc4");
  process.exit(1);
}
const season = /^mua-(\d+)$/.exec(target);
let data;
try {
  data = season ? seasonToSheets(Number(season[1])) : eventToSheets(target);
} catch (e) {
  console.error(`Không xuất được: ${e.message}`);
  process.exit(1);
}
mkdirSync(PRIVATE_DIR, { recursive: true });
const out = process.argv.find((a) => a.startsWith("--ra="))?.slice(5);
const file = out ? resolve(root, out) : join(PRIVATE_DIR, `${target}.xlsx`);
if (existsSync(file) && !process.argv.includes("--ghi-de")) {
  console.error(`Đã có ${relative(root, file)}. Xoá file đó hoặc thêm --ghi-de.`);
  process.exit(1);
}
await buildWorkbook(season ? "mua" : "su-kien", data, file);
console.log(`Đã xuất ${relative(root, file)}.`);
