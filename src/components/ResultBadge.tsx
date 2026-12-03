import { MEDAL_BADGE, type Medal } from "../lib/medal";

/**
 * Nhãn kết quả (v0.27): bo tròn, nền đặc vàng / bạc / đồng (`--badge-*`), chữ trắng đậm; cỡ `md` cao 26px.
 * Không có huy chương (Hạng 4 trở xuống, kết quả khác) thì chỉ chữ đậm màu `ink`, không nhãn.
 * Chữ đã nói kết quả nên không cần thêm chữ sr-only.
 */
export default function ResultBadge({ medal, children, size = "md" }: { medal: Medal | null; children: React.ReactNode; size?: "sm" | "md" }) {
  if (!medal) return <span className="font-bold text-ink">{children}</span>;
  return (
    <span
      className={`inline-flex items-center rounded-full border ${size === "sm" ? "h-[22px] px-2 text-xs" : "h-[26px] px-2.5 text-sm"} whitespace-nowrap ${MEDAL_BADGE[medal]}`}
    >
      {children}
    </span>
  );
}
