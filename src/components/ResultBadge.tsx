import { MEDAL_BADGE, type Medal } from "../lib/medal";

const SIZE = {
  xs: "h-[21px] px-2 text-[11.5px]",
  sm: "h-[22px] px-2 text-xs",
  md: "h-[26px] px-2.5 text-sm",
};

/**
 * Nhãn kết quả (v0.27): bo tròn, nền đặc vàng / bạc / đồng (`--badge-*`), chữ trắng đậm; cỡ `md` cao 26px.
 * `medal="top12"` (v0.28): nền đặc tím, chỉ dùng ở thẻ thí sinh và thẻ xem nhanh (bảng không dùng).
 * Không có huy chương (Hạng 4 trở xuống, kết quả khác) thì chỉ chữ đậm màu `ink`, không nhãn.
 * Chữ đã nói kết quả nên không cần thêm chữ sr-only.
 */
export default function ResultBadge({
  medal,
  children,
  size = "md",
}: {
  medal: Medal | "top12" | null;
  children: React.ReactNode;
  size?: keyof typeof SIZE;
}) {
  if (!medal) return <span className="font-bold text-ink">{children}</span>;
  return (
    <span
      className={`inline-flex items-center rounded-full border whitespace-nowrap ${SIZE[size]} ${medal === "top12" ? "result-badge is-top12" : MEDAL_BADGE[medal]}`}
    >
      {children}
    </span>
  );
}
