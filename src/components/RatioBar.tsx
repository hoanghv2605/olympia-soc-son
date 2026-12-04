import { useEffect, useRef, useState } from "react";
import { useChartTooltip } from "./ChartTooltip";
import { percent } from "../lib/format";
import type { RatioSegment } from "../lib/ratio";

/** Đoạn hẹp hơn mức này (px) thì không ghi % trong đoạn. */
const MIN_LABEL_WIDTH = 28;

/**
 * Thanh 100% chia đoạn theo số lượt. Rê chuột / chạm / Tab vào từng đoạn thì hiện hộp số.
 * Chú thích màu do nơi dùng đặt một lần cho cả nhóm thanh. `title` là tên chặng.
 * `showPercent` (v0.28): ghi % ngay trong đoạn (chữ trắng 12px, đoạn cuối canh phải, đoạn hẹp dưới 28px bỏ chữ);
 * các số % của một thanh cộng đúng 100 (đoạn cuối = 100 − tổng các đoạn trước).
 */
export default function RatioBar({ title, segments, showPercent = false }: { title: string; segments: RatioSegment[]; showPercent?: boolean }) {
  const { bind, tooltip } = useChartTooltip();
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!showPercent || !el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [showPercent]);

  const shown = segments.filter((s) => s.count > 0);
  const total = shown.reduce((sum, s) => sum + s.count, 0);
  let used = 0;
  const shares = shown.map((s, i) => {
    const p = i === shown.length - 1 ? 100 - used : percent(s.count, total);
    used += p;
    return p;
  });
  const gaps = Math.max(0, shown.length - 1) * 2;

  return (
    <div ref={ref} role="group" aria-label={title} className="flex h-7 min-w-0 gap-[2px]">
      {shown.map((s, i) => {
        const share = `${shares[i]}%`;
        const last = i === shown.length - 1 && shown.length > 1;
        const fits = showPercent && width > 0 && ((width - gaps) * s.count) / total >= MIN_LABEL_WIDTH;
        return (
          <span
            key={s.key}
            role="img"
            aria-label={`${title}, ${s.label}: ${s.count} lượt, ${share}`}
            {...bind({ title: `${title} · ${s.label}`, lines: [`${s.count} lượt · ${share}`] })}
            className={`flex min-w-[5px] basis-0 items-center overflow-hidden first:rounded-l-md last:rounded-r-md ${last ? "justify-end" : "justify-start"}`}
            style={{ flexGrow: s.count, backgroundColor: s.color }}
          >
            {fits && (
              <span aria-hidden className="ratio-bar-label">
                {share}
              </span>
            )}
          </span>
        );
      })}
      {tooltip}
    </div>
  );
}
