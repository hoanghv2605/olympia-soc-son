import type { ReactNode } from "react";
import Breadcrumb from "./Breadcrumb";
import { hasImage, imageFocus } from "../lib/images";
import { asset } from "../lib/format";

interface Crumb {
  to?: string;
  label: string;
}

interface Props {
  /** Dòng chỉ đường (OSSPEDIA / Các mùa giải / ...) */
  breadcrumb?: Crumb[];
  title: ReactNode;
  /** 1 dòng mô tả ngắn dưới tiêu đề */
  description?: ReactNode;
  /** Nội dung bên phải tiêu đề (vd nút chuyển mùa) */
  actions?: ReactNode;
  /** Nội dung đứng trước tiêu đề trên cùng hàng (vd huy hiệu trường) */
  leading?: ReactNode;
  /** "dark" chỉ dùng ở Bảng vàng (nối liền khối Hall of Fame nền tối) */
  tone?: "light" | "dark";
  /** Cho dòng mô tả trải hết bề ngang trên màn hình lớn (vd trang chủ OSSPEDIA) */
  wideDescription?: boolean;
  /** Ảnh làm nền mờ cho vùng đầu trang (đường dẫn trong public/); chỉ hiện khi ảnh có thật. Chỉ dùng với tông light. */
  backdrop?: string;
  /** "lg" (v0.26, trang mùa / sự kiện): h1 `clamp(2.2rem, 4.2vw, 3.4rem)` đậm 750 */
  titleSize?: "md" | "lg";
  /** Nội dung ngay dưới h1, trước dòng mô tả (vd nhãn loại sự kiện) */
  below?: ReactNode;
}

/**
 * Đầu trang dùng chung: dòng chỉ đường, h1, 1 dòng mô tả; khoảng cách trên/dưới cố định.
 * Tông "light" mặc định; "dark" có nền giấy đen.
 */
export default function PageHeader({
  breadcrumb,
  title,
  description,
  actions,
  leading,
  tone = "light",
  wideDescription = false,
  backdrop,
  titleSize = "md",
  below,
}: Props) {
  const dark = tone === "dark";
  const inner = (
    <div className="mx-auto max-w-6xl px-5 pt-12 pb-8 md:pt-16 md:pb-10">
      {breadcrumb && <Breadcrumb items={breadcrumb} tone={tone} />}
      <div className={`flex flex-wrap items-center justify-between gap-4 ${breadcrumb ? "mt-4" : ""}`}>
        <div className="flex min-w-0 items-center gap-4">
          {leading}
          <h1 className={`${titleSize === "lg" ? "h1-lg" : "h1"} ${dark ? "text-white" : "text-ink"}`}>{title}</h1>
        </div>
        {actions}
      </div>
      {below}
      {description && (
        <p
          className={`mt-3 max-w-[64ch] text-[17px] text-balance ${wideDescription ? "lg:max-w-none" : ""} ${dark ? "text-white/75" : "text-ink-soft"}`}
        >
          {description}
        </p>
      )}
    </div>
  );
  if (dark) return <header className="paper-dark text-white">{inner}</header>;
  if (!hasImage(backdrop)) return <header>{inner}</header>;
  return (
    <header className="relative isolate">
      {/* Ảnh nền (v0.26): cao 320px (điện thoại 220px), đậm ~0,42 (tối ~0,28), mờ dần từ trên xuống (.page-backdrop) */}
      <div aria-hidden className="page-backdrop pointer-events-none absolute inset-x-0 top-0 -z-10 h-[220px] overflow-hidden md:h-[320px]">
        <img src={asset(backdrop)} alt="" style={{ objectPosition: imageFocus(backdrop) }} className="size-full object-cover blur-[2px]" />
      </div>
      {inner}
    </header>
  );
}
