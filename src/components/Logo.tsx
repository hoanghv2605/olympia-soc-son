import FitImg from "./FitImg";
import { pickImage } from "../lib/images";

/**
 * Logo OSS: dùng file đầu tiên có trong public/ theo thứ tự dưới đây (theo danh sách ảnh có sẵn).
 * Thả logo thật tên `logo-oss.svg` HOẶC `logo-oss.png` vào public/ là xong; `logo-oss-tam.svg` là logo tạm.
 * Favicon dùng cùng file (đặt trong src/main.tsx).
 */
const LOGO_CANDIDATES = ["logo-oss.svg", "logo-oss.png", "logo-oss-tam.svg"];

/** File logo đang dùng: file đầu tiên có trong danh sách ảnh có sẵn (mặc định logo tạm). */
export const LOGO_FILE = pickImage(LOGO_CANDIDATES) ?? "logo-oss-tam.svg";

export default function Logo({ className = "", alt = "" }: { className?: string; alt?: string }) {
  return <FitImg path={LOGO_FILE} fit="contain" alt={alt} className={className} />;
}
