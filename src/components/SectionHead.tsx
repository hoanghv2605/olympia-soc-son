import type { ReactNode } from "react";
import LegendPopover from "./LegendPopover";

/**
 * Hàng tiêu đề mục lớn (v0.26): trái là `h2` lớn cùng nút ⓘ (nếu có); phải, canh theo chân chữ, là ngày diễn ra.
 */
export default function SectionHead({
  title,
  legend,
  date,
}: {
  title: ReactNode;
  /** Nút ⓘ: nhãn cho trình đọc màn hình + nội dung hộp chú thích */
  legend?: { label: string; body: ReactNode };
  /** Chữ ngày đã định dạng, vd "Ngày 11/10/2026" */
  date?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <div className="relative flex items-center gap-1">
        <h2 className="section-h2 text-ink">{title}</h2>
        {legend && <LegendPopover label={legend.label}>{legend.body}</LegendPopover>}
      </div>
      {date && <p className="text-[15px] text-ink-muted">{date}</p>}
    </div>
  );
}
