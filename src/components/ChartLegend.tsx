import type { CSSProperties, ReactNode } from "react";

export interface LegendEntry {
  key: string;
  label: ReactNode;
  /** Màu ô (chuỗi màu / `var(--…)`) hoặc style đầy đủ (vd gradient + viền) */
  swatch: string | CSSProperties;
}

/**
 * Chú thích biểu đồ (v0.27): hàng `flex-wrap`, mỗi mục là khối `inline-flex` (ô màu + chữ) không ngắt dòng,
 * hết chỗ thì cả mục xuống dòng. Chỉ ô màu có lớp riêng (`.legend-swatch`); không CSS nhắm `span` chung.
 */
export default function ChartLegend({
  items,
  className = "",
  label,
}: {
  items: LegendEntry[];
  /** Khoảng cách, cỡ chữ, căn hàng (vd `gap-x-4 gap-y-1.5 text-sm justify-center`) */
  className?: string;
  /** `aria-label` của danh sách */
  label?: string;
}) {
  return (
    <ul aria-label={label} className={`chart-legend ${className}`}>
      {items.map((it) => (
        <li key={it.key} className="legend-item">
          <span aria-hidden className="legend-swatch" style={typeof it.swatch === "string" ? { backgroundColor: it.swatch } : it.swatch} />
          {it.label}
        </li>
      ))}
    </ul>
  );
}
