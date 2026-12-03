import { useState, type ReactNode } from "react";
import Lightbox from "./Lightbox";
import Photo from "./Photo";
import { asset, noBreakRange } from "../lib/format";

/**
 * Ảnh bấm để phóng to (Lightbox), lấp kín khung cha (`object-fit: cover` theo `imageFocus`, qua `Photo`).
 * Chú thích chỉ nằm ở `alt` và trong Lightbox, không hiện dưới ảnh. `className` đặt cỡ / tỉ lệ khung.
 */
export function ZoomPhoto({
  src,
  caption,
  className = "",
  rounded = "rounded-[14px]",
}: {
  src: string;
  caption: string;
  className?: string;
  rounded?: string;
}) {
  const [zoom, setZoom] = useState(false);
  const text = noBreakRange(caption);
  return (
    <>
      <button
        type="button"
        onClick={() => setZoom(true)}
        aria-label={`Phóng to ảnh: ${text}`}
        className={`relative block w-full cursor-zoom-in overflow-hidden ${rounded} ${className}`}
      >
        <Photo src={src} alt={text} className="absolute inset-0 size-full" />
      </button>
      <Lightbox open={zoom} onClose={() => setZoom(false)} images={[{ src: asset(src), alt: text, caption: text }]} />
    </>
  );
}

/**
 * Ô một trận (v0.26): nền `surface`, viền `line`, bo 20px; `h3` 22px trong ô (kèm ngày nếu có).
 * Từ 1100px: ảnh trái (0,8 phần) | bảng phải (1,45 phần), ảnh cao bằng bảng; dưới 1100px ảnh trên (3:2), bảng dưới.
 * Không có ảnh thật (`photo` undefined) thì không có ô ảnh, bảng rộng hết ô. `footer` (Câu chuyện liên quan) ở cuối ô.
 */
export default function MatchCard({
  id,
  title,
  date,
  photo,
  children,
  footer,
}: {
  id?: string;
  title: ReactNode;
  /** Chữ ngày đã định dạng, vd "Ngày 18/10/2026" */
  date?: string;
  photo?: { src: string; caption: string };
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section id={id} className="section-anchor rounded-[20px] border border-line bg-surface p-5 md:p-[22px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-display text-[22px] leading-tight font-bold text-ink">{title}</h3>
        {date && <p className="text-[15px] text-ink-muted">{date}</p>}
      </div>
      <div className={`mt-4 grid gap-[22px] ${photo ? "min-[1100px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.45fr)]" : ""}`}>
        {photo && <ZoomPhoto src={photo.src} caption={photo.caption} className="aspect-[3/2] max-h-[440px] min-[1100px]:aspect-auto min-[1100px]:h-full min-[1100px]:max-h-none min-[1100px]:min-h-[220px]" />}
        <div className="min-w-0">{children}</div>
      </div>
      {footer}
    </section>
  );
}
