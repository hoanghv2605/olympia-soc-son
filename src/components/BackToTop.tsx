import { useEffect, useState } from "react";
import { PiArrowUp } from "react-icons/pi";

/**
 * Nút tròn góc dưới phải, hiện khi đã cuộn quá 1 lần chiều cao màn hình (v0.25).
 * Luôn nằm trong DOM: hiện / ẩn bằng lớp `.is-visible` (mờ + trượt 10px, giảm chuyển động thì chỉ mờ; xem index.css).
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      aria-label="Lên đầu trang"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      className={[
        "back-to-top fixed right-4 bottom-4 z-30 grid size-[46px] place-items-center rounded-full border border-line-2 bg-surface text-ink shadow-[0_8px_20px_-12px_rgb(15_16_34_/_0.45)] hover:bg-oss-soft hover:text-oss md:right-6 md:bottom-6",
        visible ? "is-visible" : "",
      ].join(" ")}
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <PiArrowUp className="size-5" aria-hidden />
    </button>
  );
}
