// Tạo file Excel mẫu trống trong du-lieu-rieng/ (v0.32).
// Chạy: npm run tao-mau -- mua        → du-lieu-rieng/mau-mua.xlsx (một mùa Olympia Sóc Sơn)
//       npm run tao-mau -- su-kien    → du-lieu-rieng/mau-su-kien.xlsx (một sự kiện dạng mùa thi, vd DOC6)
//       thêm --ghi-de để ghi đè file đã có.
import { existsSync, mkdirSync } from "node:fs";
import { join, relative } from "node:path";
import { PRIVATE_DIR, buildWorkbook } from "./lib/excel-du-lieu.mjs";
import { root } from "./lib/scan-images.mjs";

const kind = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!["mua", "su-kien"].includes(kind)) {
  console.error('Cách dùng: npm run tao-mau -- mua   hoặc   npm run tao-mau -- su-kien');
  process.exit(1);
}
mkdirSync(PRIVATE_DIR, { recursive: true });
const file = join(PRIVATE_DIR, `mau-${kind}.xlsx`);
if (existsSync(file) && !process.argv.includes("--ghi-de")) {
  console.error(`Đã có ${relative(root, file)}. Xoá file đó hoặc thêm --ghi-de.`);
  process.exit(1);
}
await buildWorkbook(kind, {}, file);
console.log(`Đã tạo ${relative(root, file)}. Mở file, đọc sheet "Hướng dẫn" rồi điền.`);
