import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import { Link } from "react-router";
import { PiPause, PiPlay } from "react-icons/pi";
import PersonPhoto from "./PersonPhoto";
import { humanPath, testimonialSource, testimonials } from "../lib/data";
import { prefersReducedMotion } from "../lib/hooks";
import type { Testimonial } from "../types";

const AUTO_MS = 7000; // tự chuyển sau mỗi 7 giây
const SWIPE_PX = 40; // ngưỡng vuốt

/** Một nhận xét (v0.25): ảnh tròn 76px, tên + vai trò, link bài gốc sát phải cùng hàng; rồi câu trích font trích dẫn nghiêng. */
function Slide({ t }: { t: Testimonial }) {
  const paragraphs = t.quote.split(/\n\s*\n/).filter((p) => p.trim());
  const { story, seed, photo } = testimonialSource(t);
  return (
    <figure>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* Không có ảnh hồ sơ: chữ viết tắt như các thẻ khác */}
        <PersonPhoto
          src={photo}
          seed={seed}
          name={t.name}
          decorative
          className="size-[76px] shrink-0 rounded-full shadow-[0_0_0_3px_var(--color-surface),0_0_0_5px_var(--color-oss)]"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[17px] font-bold text-ink">{t.name}</p>
          {t.role && <p className="text-sm text-ink-soft">{t.role}</p>}
          {t.position && <p className="text-sm text-ink-soft">{t.position}</p>}
        </div>
        {story && (
          <Link to={humanPath(story.slug)} className="link-strong ml-auto text-sm">
            Đọc bài phỏng vấn
            <span className="sr-only"> {t.name}</span>
          </Link>
        )}
      </figcaption>
      <blockquote className="font-quote mt-4 space-y-3 text-[19px] leading-[1.55] text-ink">
        {paragraphs.map((p, i) => (
          <p key={i}>
            {i === 0 && "“"}
            {p}
            {i === paragraphs.length - 1 && "”"}
          </p>
        ))}
      </blockquote>
    </figure>
  );
}

/**
 * Trình chiếu "Cảm nhận về Olympia Sóc Sơn": tự chuyển mỗi 7 giây (quay vòng), dừng khi rê chuột / focus /
 * tab bị ẩn / bấm Tạm dừng; chấm tròn, phím ← →, vuốt. Mọi trang chồng trong cùng 1 ô lưới nên khung có
 * chiều cao cố định theo nhận xét dài nhất. Giảm chuyển động: không tự chuyển, đổi trang tức thì.
 */
export default function Testimonials() {
  const items = testimonials;
  const n = items.length;
  const [index, setIndex] = useState(0);
  const [reduced] = useState(prefersReducedMotion);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const swipeX = useRef<number | null>(null);

  const running = n > 1 && !reduced && !paused && !hovering && !focusWithin && !docHidden;

  useEffect(() => {
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % n), AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [running, index, n]);

  if (!n) return null;
  const go = (i: number) => setIndex(((i % n) + n) % n);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    }
  }
  function onBlur(e: FocusEvent) {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
  }
  function onPointerDown(e: PointerEvent) {
    if (e.pointerType !== "mouse") swipeX.current = e.clientX;
  }
  function onPointerUp(e: PointerEvent) {
    if (swipeX.current === null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) >= SWIPE_PX) go(dx < 0 ? index + 1 : index - 1);
  }

  return (
    <div
      className="mx-auto max-w-[47.5rem]"
      role="region"
      aria-roledescription="carousel"
      aria-label="Cảm nhận về Olympia Sóc Sơn"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <div
        className="testimonial-stage grid touch-pan-y rounded-[18px] bg-surface px-[22px] py-[22px] text-ink md:px-6"
        aria-live={running ? "off" : "polite"}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeX.current = null)}
      >
        {items.map((t, i) => (
          <div
            key={t.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${n}`}
            className={`testimonial-slide [grid-area:1/1] ${i === index ? "is-active" : ""}`}
          >
            <Slide t={t} />
          </div>
        ))}
      </div>

      {n > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <div className="flex items-center">
            {items.map((t, i) => (
              <button
                key={t.id}
                type="button"
                aria-label={`Nhận xét ${i + 1} / ${n}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                className="grid h-8 place-items-center px-1.5"
              >
                <span
                  aria-hidden
                  className={`block h-2 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                    i === index ? "w-6 bg-white" : "w-2 bg-[var(--dot-muted)] hover:bg-white/70"
                  }`}
                />
              </button>
            ))}
          </div>
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Tiếp tục tự chuyển" : "Tạm dừng tự chuyển"}
              className="grid size-9 place-items-center rounded-full border border-white/40 text-white hover:border-white hover:bg-white/10"
            >
              {paused ? <PiPlay className="size-4" aria-hidden /> : <PiPause className="size-4" aria-hidden />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
