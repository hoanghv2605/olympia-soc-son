// Tạo bản ảnh nhỏ (WebP) cho từng cỡ hiển thị, để web không tải ảnh gốc 1200–1600px vào khung 40–100px.
// Chạy: npm run tao-anh-nho   (tự chạy trong predev / prebuild; GitHub Actions giữ bộ nhớ tạm bằng actions/cache)
//
// - Đầu vào: mọi ảnh trong public/images/** và public/logo-oss*.png (bỏ SVG, ảnh mẫu).
// - Đầu ra: public/anh-nho/<đường dẫn gốc bỏ đuôi>-<rộng>.webp (KHÔNG commit, nằm trong .gitignore);
//   Vite tự chép public/ vào dist/ nên web dùng được.
// - Danh sách cỡ: src/data/generated/anh-nho.json = { "images/x.jpg": [rộng gốc, cao gốc, [các cỡ có sẵn]] } (commit file này).
// - Bộ nhớ tạm: public/anh-nho/.bo-nho.json (mã băm nội dung ảnh gốc, không dùng thời gian sửa vì GitHub Actions
//   checkout lại mọi file). Ảnh không đổi thì không tạo lại;
//   ảnh gốc bị xoá thì xoá các bản nhỏ của nó.
// - Không phóng to: chỉ tạo cỡ nhỏ hơn chiều rộng gốc (cỡ lớn nhất luôn là ảnh gốc, có trong srcset).
// - Không có sharp (vd chưa npm install): in cảnh báo, ghi danh sách cỡ rỗng, web dùng ảnh gốc như cũ.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { publicDir, root, scanImages } from "./lib/scan-images.mjs";

const OUT_DIR = join(publicDir, "anh-nho");
const CACHE_FILE = join(OUT_DIR, ".bo-nho.json");
const MANIFEST = join(root, "src", "data", "generated", "anh-nho.json");

/**
 * Chiều rộng bản nhỏ theo thư mục, chọn từ cỡ hiển thị thật (tính cả màn hình 2x). Web tự đo khung rồi chọn bản
 * nhỏ nhất đủ nét (`sizes` = bề ngang khung), nên chỉ cần vài nấc.
 */
function widthsOf(rel) {
  if (rel.startsWith("logo-oss")) return [96, 192, 320];
  const dir = rel.split("/")[1];
  if (["thi-sinh", "human-of-oss", "nhan-xet"].includes(dir)) return [96, 192, 480, 960];
  if (dir === "bia") return [128, 400, 960];
  if (dir === "truong") return [96, 192];
  if (dir === "doi-tac") return [160, 320];
  if (["ban", "tran-dau", "hero", "thu-vien", "cot-moc", "about"].includes(dir)) return [480, 960, 1600];
  return [];
}

const isSource = (rel) => /\.(jpe?g|png|webp)$/i.test(rel) && (rel.startsWith("images/") || /^logo-oss.*\.png$/i.test(rel));
const outRel = (rel, w) => `anh-nho/${rel.replace(/\.[^.]+$/, "")}-${w}.webp`;

const writeManifest = (data) => {
  mkdirSync(dirname(MANIFEST), { recursive: true });
  const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)));
  const text = `{\n${Object.entries(sorted)
    .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    .join(",\n")}\n}\n`;
  // Chỉ ghi khi nội dung đổi, để không làm Vite tải lại trang vô cớ
  if (!existsSync(MANIFEST) || readFileSync(MANIFEST, "utf8") !== text) writeFileSync(MANIFEST, text);
};

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn('[anh-nho] CẢNH BÁO: chưa có thư viện sharp (chạy "npm install"), web tạm dùng ảnh gốc.');
  writeManifest({});
  process.exit(0);
}

const started = Date.now();
const cache = existsSync(CACHE_FILE) ? JSON.parse(readFileSync(CACHE_FILE, "utf8")) : {};
const sources = scanImages().filter(isSource);
const manifest = {};
const nextCache = {};
let made = 0;

async function processOne(rel) {
  const file = join(publicDir, rel);
  const hash = createHash("sha1").update(readFileSync(file)).digest("hex");
  const old = cache[rel];
  const targets = widthsOf(rel);
  const fresh =
    old &&
    old.hash === hash &&
    old.targets?.join() === targets.join() &&
    old.widths.every((w) => existsSync(join(publicDir, outRel(rel, w))));
  if (fresh) {
    nextCache[rel] = old;
    manifest[rel] = [old.w, old.h, old.widths];
    return;
  }
  const meta = await sharp(file).metadata();
  // Ảnh chụp điện thoại có thể xoay bằng EXIF: dùng kích thước sau khi xoay
  const turned = (meta.orientation ?? 1) >= 5;
  const w = turned ? meta.height : meta.width;
  const h = turned ? meta.width : meta.height;
  const widths = targets.filter((t) => t < w);
  for (const t of widths) {
    const out = join(publicDir, outRel(rel, t));
    mkdirSync(dirname(out), { recursive: true });
    await sharp(file)
      .rotate()
      .resize({ width: t, withoutEnlargement: true })
      .webp({ quality: rel.endsWith(".png") ? 85 : 75, effort: 4 })
      .toFile(out);
    made++;
  }
  // Xoá bản nhỏ của cỡ không còn dùng
  for (const t of old?.widths ?? []) if (!widths.includes(t)) rmSync(join(publicDir, outRel(rel, t)), { force: true });
  nextCache[rel] = { hash, targets, w, h, widths };
  manifest[rel] = [w, h, widths];
}

// Chạy song song vừa phải (sharp tự dùng nhiều luồng cho mỗi ảnh)
const queue = [...sources];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const rel = queue.shift();
      try {
        await processOne(rel);
      } catch (e) {
        console.warn(`[anh-nho] CẢNH BÁO: không tạo được bản nhỏ cho public/${rel} (${e.message}), web dùng ảnh gốc.`);
      }
    }
  }),
);

// Ảnh gốc đã xoá: xoá luôn bản nhỏ
for (const [rel, old] of Object.entries(cache)) {
  if (!nextCache[rel]) for (const t of old.widths ?? []) rmSync(join(publicDir, outRel(rel, t)), { force: true });
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(CACHE_FILE, JSON.stringify(nextCache));
writeManifest(manifest);
console.log(`[anh-nho] ${sources.length} ảnh gốc, tạo mới ${made} bản nhỏ (${((Date.now() - started) / 1000).toFixed(1)}s) → public/anh-nho/`);
