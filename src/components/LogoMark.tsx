import { LOGO_FILE } from "./Logo";
import FitImg from "./FitImg";
import { pickImage } from "../lib/images";

/** File logo không chữ (chỉ phần khối, 256×256, nền trong suốt); thiếu file thì lùi về logo đầy đủ. */
export const MARK_FILE = pickImage(["logo-oss-mark.png"]) ?? LOGO_FILE;

/**
 * Logo OSS không chữ cho chỗ nhỏ: header, favicon, tiêu đề mục trang Giới thiệu, trang 404.
 * Logo đầy đủ có chữ (`Logo`) giữ ở chân trang, thẻ thương hiệu và sơ đồ Cơ cấu tổ chức.
 * Mặc định trang trí (`alt=""`, `aria-hidden`); truyền `alt` khi cần đọc ra.
 */
export default function LogoMark({ className = "", alt = "" }: { className?: string; alt?: string }) {
  return <FitImg path={MARK_FILE} fit="contain" alt={alt} aria-hidden={alt ? undefined : true} className={className} />;
}
