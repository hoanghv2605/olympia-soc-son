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
 * - `layout="match"` (mặc định, Bán kết): từ 1100px ảnh trái (0,8 phần) | bảng phải (1,45 phần), ảnh cao bằng bảng;
 *   dưới 1100px ảnh trên (3:2), bảng dưới.
 * - `layout="award"` (v0.27, ảnh trao giải: sự kiện 1 trận, đội, Chung kết DOC): từ 1100px danh sách / bảng ~38% | ảnh ~62%
 *   giữ đúng 3:2; cột danh sách `flex-col`, con trực tiếp `flex-1` để các hàng giãn đều cao bằng ảnh.
 *   Dưới 1100px ảnh trên (3:2, rộng hết ô), danh sách dưới.
 * Không có ảnh thật (`photo` undefined) thì không có ô ảnh, bảng rộng hết ô; riêng trận chưa diễn ra (DOC đang diễn ra) truyền
 * `photoPlaceholder` để có ô giữ chỗ cùng khung với ảnh (không bấm được). `footer` (Câu chuyện liên quan) ở cuối ô.
 */
export default function MatchCard({
  id,
  title,
  date,
  photo,
  photoPlaceholder,
  layout = "match",
  children,
  footer,
}: {
  id?: string;
  /** `h3` trong ô; bỏ trống khi `h2` của mục đã là tên trận */
  title?: ReactNode;
  /** Chữ ngày đã định dạng, vd "Ngày 18/10/2026" */
  date?: string;
  photo?: { src: string; caption: string };
  /** Ô giữ chỗ (phủ kín khung) khi chưa có ảnh vì trận chưa diễn ra; bỏ qua nếu có `photo` */
  photoPlaceholder?: ReactNode;
  layout?: "match" | "award";
  children: ReactNode;
  footer?: ReactNode;
}) {
  const award = layout === "award";
  const hasPhoto = !!photo || !!photoPlaceholder;
  const photoBox = award
    ? "aspect-[3/2] self-start min-[1100px]:order-last"
    : "aspect-[3/2] max-h-[440px] min-[1100px]:aspect-auto min-[1100px]:h-full min-[1100px]:max-h-none min-[1100px]:min-h-[220px]";
  return (
    <section id={id} className="section-anchor rounded-[20px] border border-line bg-surface p-5 md:p-[22px]">
      {(title || date) && (
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {title && <h3 className="font-display text-[22px] leading-tight font-bold text-ink">{title}</h3>}
          {date && <p className="text-[15px] text-ink-muted">{date}</p>}
        </div>
      )}
      <div
        className={`grid gap-[22px] ${
          hasPhoto
            ? award
              ? "min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1.63fr)]"
              : "min-[1100px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.45fr)]"
            : ""
        }`}
      >
        {photo ? (
          <ZoomPhoto src={photo.src} caption={photo.caption} className={photoBox} />
        ) : (
          photoPlaceholder && (
            <div aria-hidden className={`relative block w-full overflow-hidden rounded-[14px] ${photoBox}`}>
              {photoPlaceholder}
            </div>
          )
        )}
        <div className={`min-w-0 ${award && hasPhoto ? "flex flex-col *:flex-1" : ""}`}>{children}</div>
      </div>
      {footer}
    </section>
  );
}
