// Danh sách ảnh có sẵn trong public/ (sinh tự động bởi scripts/gen-image-manifest.mjs).
// Mọi component ảnh chỉ gọi tải ảnh có trong danh sách; không có thì dùng ảnh giữ chỗ luôn.
import manifest from "../data/generated/images.json";
import focusJson from "../data/tieu-diem-anh.json";
import variantsJson from "../data/generated/anh-nho.json";
import { asset } from "./format";

const available = new Set((manifest as string[]).map((p) => p.replace(/^\//, "")));

/** Ảnh có trong public/ không (đường dẫn tính từ public/, vd "images/thi-sinh/le-tra-my.jpg"). */
export function hasImage(path: string | undefined | null): path is string {
  return !!path && available.has(path.replace(/^\//, ""));
}

/** Ảnh đầu tiên có thật trong danh sách ứng viên (vd .svg rồi .png), không có thì undefined. */
export function pickImage(candidates: string[]) {
  return candidates.find((c) => hasImage(c));
}

/** Mọi ảnh có thật có đường dẫn bắt đầu bằng `prefix` (vd "images/thu-vien/mua-10/"), sắp theo tên file kiểu tự nhiên (2.jpg trước 10.jpg). */
export function listImages(prefix: string) {
  const pre = prefix.replace(/^\//, "");
  return [...available]
    .filter((p) => p.startsWith(pre))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** Tiêu điểm riêng từng ảnh: { "thi-sinh/s8-ten-ss.jpg": "50% 10%" } (đường dẫn tính từ images/). */
const focusOverrides = focusJson as Record<string, string>;

export type ImageKind = "person" | "wide";

/**
 * `object-position` cho ảnh cắt bằng object-fit: cover. Ưu tiên: tuỳ chỉnh trong src/data/tieu-diem-anh.json →
 * ảnh người (thi-sinh, human-of-oss, nhan-xet) `50% 25%` → ảnh ngang / còn lại `50% 35%`.
 * `kind` ghi đè theo thư mục khi cần. Giá trị thứ hai nhỏ hơn = lấy phần cao hơn của ảnh.
 */
export function imageFocus(path: string | undefined | null, kind?: ImageKind): string {
  const key = (path ?? "").replace(/^\//, "").replace(/^images\//, "");
  if (focusOverrides[key]) return focusOverrides[key];
  const person = kind ? kind === "person" : /^(thi-sinh|human-of-oss|nhan-xet)\//.test(key);
  return person ? "50% 25%" : "50% 35%";
}

// ===== Ảnh nhỏ theo cỡ hiển thị (v0.32, scripts/tao-anh-nho.mjs) =====

/** { "images/x.jpg": [rộng gốc, cao gốc, [các cỡ bản nhỏ WebP có sẵn]] } */
const variants = variantsJson as unknown as Record<string, [number, number, number[]]>;
const norm = (path: string) => path.replace(/^\//, "");
const variantPath = (path: string, w: number) => `anh-nho/${norm(path).replace(/\.[^.]+$/, "")}-${w}.webp`;

/** Kích thước gốc của ảnh (đã tính xoay EXIF), không biết thì undefined. */
export function imageSize(path: string | undefined | null) {
  const v = path ? variants[norm(path)] : undefined;
  return v ? { width: v[0], height: v[1] } : undefined;
}

/** `srcset` gồm các bản nhỏ và ảnh gốc (cỡ lớn nhất); ảnh không có bản nhỏ nào thì undefined. */
export function srcSetOf(path: string | undefined | null) {
  const v = path ? variants[norm(path)] : undefined;
  if (!path || !v || !v[2].length) return undefined;
  return [...v[2].map((w) => `${asset(variantPath(path, w))} ${w}w`), `${asset(path)} ${v[0]}w`].join(", ");
}

/**
 * Địa chỉ ảnh đủ nét cho khung rộng `cssWidth` px (mặc định tính màn hình 2x): bản nhỏ nhỏ nhất đủ rộng, không có thì ảnh gốc.
 * Dùng khi tải trước bằng `new Image()` hoặc khung cỡ cố định (dải ảnh nhỏ của Lightbox).
 */
export function imageFor(path: string, cssWidth = Infinity, dpr = 2) {
  const v = variants[norm(path)];
  const need = cssWidth * dpr;
  const w = v?.[2].find((x) => x >= need);
  return asset(w ? variantPath(path, w) : path);
}

/**
 * Bề ngang (px CSS) ảnh thật sự chiếm khi phủ khung `box` theo `fit`: `cover` với ảnh khác tỉ lệ khung thì ảnh rộng hơn khung
 * (phần thừa bị cắt), `contain` thì có thể hẹp hơn khung.
 */
export function renderedWidth(path: string, box: { width: number; height: number }, fit: "cover" | "contain" | "width") {
  const s = imageSize(path);
  if (!s || fit === "width" || !box.height) return box.width;
  const byHeight = box.height * (s.width / s.height);
  return fit === "cover" ? Math.max(box.width, byHeight) : Math.min(box.width, byHeight);
}

/** Đường dẫn tính từ public/ của một địa chỉ đã qua `asset()` (vd "./images/x.jpg" → "images/x.jpg"). */
export function pathFromUrl(url: string) {
  const base = import.meta.env.BASE_URL;
  return url.startsWith(base) ? url.slice(base.length) : url.replace(/^\.?\//, "");
}
