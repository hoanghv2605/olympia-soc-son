import { useState } from "react";
import FitImg from "./FitImg";
import Lightbox from "./Lightbox";
import { asset } from "../lib/format";
import { imageFocus } from "../lib/images";
import { site, type LibraryPhoto } from "../lib/data";

type Span = "1x1" | "2x1" | "2x2" | "4x2" | "3x1" | "4x1";

/**
 * Kích thước ô (cột × hàng) theo số ảnh (v0.30).
 * Máy tính (4 cột): từ 4 ảnh ảnh đầu 2×2, còn lại 1×1; 3 ảnh: đầu 2×2, 2 ảnh sau 2×1; 2 ảnh: mỗi ảnh 2×2; 1 ảnh: 4×2.
 *   Hàng cuối chưa đủ 4 ô (4 ảnh, hoặc từ 6 ảnh) thì ảnh cuối giãn ra cho kín hàng.
 * Dưới 900px (2 cột): ảnh đầu 2×2, còn lại 1×1; số ảnh sau lẻ thì ảnh cuối 2×1.
 */
function spans(n: number, i: number): { d: Span; m: Span } {
  const m: Span = i === 0 ? "2x2" : (n - 1) % 2 === 1 && i === n - 1 ? "2x1" : "1x1";
  if (n === 1) return { d: "4x2", m };
  if (n === 2) return { d: "2x2", m };
  if (n === 3) return { d: i === 0 ? "2x2" : "2x1", m };
  if (i === 0) return { d: "2x2", m };
  // 4 ảnh: cạnh ảnh đầu chỉ có 3 ô 1×1 nên ảnh cuối giãn 2×1 cho kín
  if (n === 4 && i === 3) return { d: "2x1", m };
  const rest = (n - 5) % 4; // số ảnh ở hàng cuối (sau 4 ảnh nằm cạnh ảnh đầu)
  if (n > 5 && rest > 0 && i === n - 1) return { d: rest === 1 ? "4x1" : rest === 2 ? "3x1" : "2x1", m };
  return { d: "1x1", m };
}

/**
 * Lưới ảnh kiểu bento của trang thư viện (mùa, sự kiện); bấm mở Lightbox với toàn bộ ảnh.
 * Mỗi ô có viên chú thích `label` ở góc trái dưới. Chưa có ảnh: thông báo `emptyTitle` + nút mở fanpage.
 */
export default function PhotoGrid({ photos, emptyTitle }: { photos: LibraryPhoto[]; emptyTitle: string }) {
  const [zoom, setZoom] = useState<number | null>(null);
  if (photos.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-oss/30 bg-surface/50 px-6 py-14 text-center">
        <p className="text-lg font-semibold text-ink">{emptyTitle}</p>
        <p className="mx-auto mt-2 max-w-[52ch] text-ink-soft">Bạn có thể xem ảnh và video trên fanpage của Olympia Sóc Sơn.</p>
        <a href={site.facebook} target="_blank" rel="noreferrer" className="btn-primary mt-7">
          Mở fanpage Olympia Sóc Sơn
        </a>
      </div>
    );
  }
  return (
    <>
      <ul className="bento">
        {photos.map((p, i) => {
          const s = spans(photos.length, i);
          return (
            <li key={p.src} data-d={s.d} data-m={s.m}>
              <button type="button" onClick={() => setZoom(i)} aria-label={`Phóng to: ${p.alt}`} className="bento-cell">
                <FitImg
                  path={p.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: imageFocus(p.src) }}
                  className="bento-img"
                />
                <span aria-hidden className="bento-label">
                  {p.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Lightbox open={zoom !== null} onClose={() => setZoom(null)} images={photos.map((p) => ({ src: asset(p.src), alt: p.alt }))} start={zoom ?? 0} />
    </>
  );
}
