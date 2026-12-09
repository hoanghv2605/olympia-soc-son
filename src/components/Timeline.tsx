import { useMemo, useState } from "react";
import { Link } from "react-router";
import Lightbox from "./Lightbox";
import Photo from "./Photo";
import type { TimelineItem } from "../types";
import { asset, formatDate, sentenceParts, sentenceText, yearOf } from "../lib/format";
import { hasImage } from "../lib/images";
import { milestonePhoto, personPath } from "../lib/data";

const dotClass = (m: TimelineItem) => `tl-dot${m.kind === "olympia" ? " is-olympia" : m.kind === "event" ? " is-event" : ""}`;

function Text({ m }: { m: TimelineItem }) {
  const { lead } = sentenceParts(m.personName, m.action, m.highlight);
  return (
    <>
      <p className="tl-text">
        {m.personName &&
          (m.personId ? (
            <Link to={personPath(m.personId)} data-person-preview={m.personId} className="tl-name hover:text-oss hover:underline">
              {m.personName}
            </Link>
          ) : (
            <strong className="tl-name">{m.personName}</strong>
          ))}
        {lead}
        <strong className={`tl-highlight${m.kind === "olympia" ? " is-olympia" : ""}`}>{m.highlight}</strong>
      </p>
      {m.detail &&
        (m.detailTo ? (
          <p className="tl-sub">
            <Link to={m.detailTo} className="hover:text-oss hover:underline">
              {m.detail}
            </Link>
          </p>
        ) : (
          <p className="tl-sub">{m.detail}</p>
        ))}
      {m.note && <p className="mt-1 text-sm font-semibold text-cube-pink-ink">{m.note}</p>}
    </>
  );
}

function photoAlt(m: TimelineItem) {
  return `Ảnh cột mốc ${formatDate(m.date)}: ${sentenceText(m.personName, m.action, m.highlight)}`;
}

function photoCaption(m: TimelineItem) {
  return `${formatDate(m.date)} · ${sentenceText(m.personName, m.action, m.highlight)}`;
}

/** "2017-07-26" → "26/07" (năm đã ở cột trái). */
const dayMonth = (iso: string) => formatDate(iso).slice(0, 5);

/**
 * Dòng thời gian trang Giới thiệu (v0.30), cũ → mới, nhóm theo năm: mỗi năm một `section` (năm dính khi cuộn bên trái,
 * danh sách bên phải). Mỗi cột mốc: ngày "dd/mm" | chấm | câu | ảnh nhỏ (chỉ khi có ảnh thật; bấm mở `Lightbox`
 * gồm mọi ảnh cột mốc theo thứ tự thời gian). Hồ sơ thí sinh dùng `ProfileTimeline` riêng.
 */
export default function Timeline({ items }: { items: TimelineItem[] }) {
  const [zoom, setZoom] = useState<number | null>(null);

  // Ảnh cột mốc có thật, theo thứ tự thời gian (items đã sắp cũ → mới)
  const gallery = useMemo(() => {
    const index = new Map<number, number>();
    const images: { src: string; alt: string; caption: string }[] = [];
    items.forEach((m, i) => {
      const src = milestonePhoto(m.date);
      if (!hasImage(src)) return;
      index.set(i, images.length);
      images.push({ src: asset(src), alt: photoAlt(m), caption: photoCaption(m) });
    });
    return { index, images };
  }, [items]);

  // Nhóm theo năm, giữ chỉ số gốc để tra ảnh
  const years = useMemo(() => {
    const out: { year: string; entries: { m: TimelineItem; i: number }[] }[] = [];
    items.forEach((m, i) => {
      const year = yearOf(m.date);
      const last = out[out.length - 1];
      if (last && last.year === year) last.entries.push({ m, i });
      else out.push({ year, entries: [{ m, i }] });
    });
    return out;
  }, [items]);

  return (
    <>
      <div className="flex flex-col gap-2">
        {years.map(({ year, entries }) => (
          <section key={year} aria-label={`Năm ${year}`} className="tl-year">
            <h3 className="tl-year-label">{year}</h3>
            <ol className="tl-list">
              {entries.map(({ m, i }) => {
                const g = gallery.index.get(i);
                return (
                  <li key={`${m.date}-${i}`} className="tl-item">
                    <time dateTime={m.date} className="tl-date">
                      {dayMonth(m.date)}
                    </time>
                    <span className={dotClass(m)} aria-hidden />
                    <div className="min-w-0">
                      <Text m={m} />
                    </div>
                    {g !== undefined ? (
                      <button
                        type="button"
                        onClick={() => setZoom(g)}
                        aria-label={`Xem ảnh cột mốc ${formatDate(m.date)}`}
                        className="tl-thumb"
                      >
                        <Photo
                          decorative
                          src={milestonePhoto(m.date)}
                          alt=""
                          className="size-full"
                          fallback={<span aria-hidden className="absolute inset-0 bg-oss-soft" />}
                        />
                      </button>
                    ) : (
                      <span aria-hidden />
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      <Lightbox open={zoom !== null} onClose={() => setZoom(null)} images={gallery.images} start={zoom ?? 0} />
    </>
  );
}
