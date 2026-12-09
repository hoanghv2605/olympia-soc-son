import { imageFor, pathFromUrl } from "../lib/images";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { PiCaretLeftBold, PiCaretRightBold, PiXBold } from "react-icons/pi";

export interface LightboxImage {
  src: string;
  alt: string;
  caption?: string;
}

/**
 * Hộp xem ảnh dùng chung (ảnh trận đấu, cột mốc, thư viện), v0.30: nền đặc `--lightbox-bg`, lưới 4 hàng
 * (thanh trên: bộ đếm "2 / 5" | nút đóng · ‹ ảnh › · chú thích (`caption`, không có thì `alt`) · dải ảnh nhỏ).
 * Phím ← → (hoặc vuốt) để chuyển, bấm ảnh nhỏ để tới ảnh đó, tải trước ảnh liền kề.
 * Esc, nút đóng hoặc bấm nền để đóng; focus giữ trong hộp và trả về chỗ đã mở (<dialog> gốc).
 * 1 ảnh: không bộ đếm, không nút chuyển, không dải ảnh nhỏ. Dưới 640px ẩn ‹ › (vuốt để chuyển).
 */
export default function Lightbox({
  open,
  onClose,
  images,
  start = 0,
}: {
  open: boolean;
  onClose: () => void;
  images: LightboxImage[];
  start?: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(start);
  const count = images.length;
  const many = count > 1;

  // Mỗi lần mở: về ảnh bắt đầu. Đặt ngay trong lúc render (không dùng effect) để khung hình đầu tiên
  // đã là đúng ảnh được bấm, không lóe ảnh cũ / ảnh đầu.
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const wanted = open ? Math.min(Math.max(start, 0), Math.max(count - 1, 0)) : null;
  if (wanted !== openedAt) {
    setOpenedAt(wanted);
    if (wanted !== null) setIndex(wanted);
  }

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const go = useCallback(
    (step: number) => {
      if (count > 1) setIndex((i) => (i + step + count) % count);
    },
    [count],
  );

  // Tải trước ảnh liền trước / liền sau
  useEffect(() => {
    if (!open || count < 2) return;
    for (const j of [(index + 1) % count, (index - 1 + count) % count]) {
      const img = new Image();
      img.src = images[j].src; // ảnh gốc = bản lớn nhất, đúng bản sẽ hiện
    }
  }, [open, index, count, images]);

  // Ảnh nhỏ đang xem luôn nằm trong khung nhìn của dải
  useEffect(() => {
    if (open && many) thumbRefs.current[index]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [open, many, index]);

  const current = images[index];
  /** Bấm vào vùng trống (không phải ảnh, nút) thì đóng */
  const onBackdrop = (e: MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <dialog
      ref={ref}
      aria-label={current?.alt ?? "Xem ảnh"}
      className="lightbox"
      onClose={onClose}
      onClick={onBackdrop}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        }
      }}
    >
      {open && current && (
        <div
          className="lb-grid"
          onClick={onBackdrop}
          onPointerDown={(e) => {
            swipe.current = (e.target as HTMLElement).closest(".lb-thumbs") ? null : { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const s = swipe.current;
            swipe.current = null;
            if (!s || !many) return;
            const dx = e.clientX - s.x;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
          }}
        >
          <div className="lb-top" onClick={onBackdrop}>
            {many ? (
              <span className="lb-counter">
                {index + 1} / {count}
              </span>
            ) : (
              <span />
            )}
            <button type="button" onClick={onClose} aria-label="Đóng" className="lb-btn">
              <PiXBold className="size-5" aria-hidden />
            </button>
          </div>

          <div className="lb-stage" onClick={onBackdrop}>
            {many ? (
              <button type="button" onClick={() => go(-1)} aria-label="Ảnh trước" className="lb-btn lb-nav">
                <PiCaretLeftBold className="size-5" aria-hidden />
              </button>
            ) : (
              <span className="lb-nav" />
            )}
            <div className="lb-photo" onClick={onBackdrop}>
              <img key={current.src} src={current.src} alt={current.alt} draggable={false} />
            </div>
            {many ? (
              <button type="button" onClick={() => go(1)} aria-label="Ảnh sau" className="lb-btn lb-nav">
                <PiCaretRightBold className="size-5" aria-hidden />
              </button>
            ) : (
              <span className="lb-nav" />
            )}
          </div>

          <p className="lb-caption" onClick={onBackdrop}>
            {current.caption ?? current.alt}
          </p>

          {many && (
            <div className="lb-thumbs" onClick={onBackdrop}>
              {images.map((img, i) => (
                <button
                  key={img.src + i}
                  ref={(el) => {
                    thumbRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ảnh ${i + 1}: ${img.alt}`}
                  aria-current={i === index ? "true" : undefined}
                  className="lb-thumb"
                >
                  <img src={imageFor(pathFromUrl(img.src), 72)} alt="" loading="lazy" decoding="async" draggable={false} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
