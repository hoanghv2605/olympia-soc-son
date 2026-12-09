import { Link } from "react-router";
import type { TimelineItem } from "../types";
import { formatDate, yearOf } from "../lib/format";

const DOT: Record<TimelineItem["kind"], string> = {
  oss: "is-oss",
  round: "is-oss",
  olympia: "is-olympia",
  event: "is-event",
};

/** Viết hoa chữ cái đầu ("giành" → "Giành"). */
const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase("vi") + s.slice(1);

/**
 * Dòng thời gian ở hồ sơ thí sinh (v0.27): trong ô `surface`, nhóm theo năm; mỗi mục ngày | chấm | câu.
 * Câu không lặp tên người (đã ở đầu trang): "Giành **giải Ba**". Chấm: tím OSS, xanh dương Đường lên đỉnh Olympia,
 * xanh lục sự kiện khác. Mục Quán quân OSS (`featured`) nền vàng, chấm vàng to hơn, dòng phụ tím đậm ở cả 2 chế độ.
 */
export default function ProfileTimeline({ items }: { items: TimelineItem[] }) {
  const years: { year: string; items: TimelineItem[] }[] = [];
  for (const m of items) {
    const y = yearOf(m.date);
    const last = years.at(-1);
    if (last && last.year === y) last.items.push(m);
    else years.push({ year: y, items: [m] });
  }
  return (
    <div className="rounded-[20px] border border-line bg-surface px-4 pt-2 pb-5 sm:px-6">
      {years.map((g) => (
        <section key={g.year} aria-label={`Năm ${g.year}`}>
          <p className="ptl-year font-display text-lg font-bold text-ink">{g.year}</p>
          <ol className="ptl">
            {g.items.map((m, i) => {
              const verb = m.action ? capitalize(m.action) : "";
              const what = m.action ? m.highlight : capitalize(m.highlight);
              return (
                <li key={`${m.date}-${i}`} className={`ptl-item${m.featured ? " is-featured" : ""}`}>
                  <time dateTime={m.date} className="ptl-date">
                    {formatDate(m.date)}
                  </time>
                  <span className={`ptl-dot ${m.featured ? "is-gold" : DOT[m.kind]}`} aria-hidden />
                  <div className={`ptl-body${m.featured ? " medal-row on-light" : ""}`} data-medal={m.featured ? "gold" : undefined}>
                    <p className="text-[15px] leading-snug">
                      {verb && `${verb} `}
                      <strong className="font-bold">{what}</strong>
                    </p>
                    {m.detail &&
                      (m.detailTo ? (
                        <Link to={m.detailTo} className="ptl-sub">
                          {m.detail}
                        </Link>
                      ) : (
                        <span className="ptl-sub text-ink-muted">{m.detail}</span>
                      ))}
                    {m.note && <p className="mt-1 text-sm font-semibold text-cube-pink-ink">{m.note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
