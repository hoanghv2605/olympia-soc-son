import { useEffect, useRef, useState } from "react";
import { useMatchLink } from "../lib/deepLink";

export interface SectionNavItem {
  /** id phần tử của mục (vd "tong-quan", "vong-loai", "ban-ket", "chung-ket") */
  id: string;
  label: string;
}

/** Chiều cao header + thanh chip (px), đọc từ biến CSS `--header-h`, `--section-nav-h`. */
function stickyOffset(nav: HTMLElement | null) {
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 4;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return header * rem + (nav?.offsetHeight ?? 0);
}

/**
 * Thanh mục lục ngang (v0.26): một chip cho mỗi mục lớn, dính dưới header khi cuộn. Chỉ hiện khi có từ 3 mục.
 * Mục đang xem = mục cuối cùng có đầu mục đã qua mép dưới header + thanh chip (`aria-current="true"`).
 * Bấm chip: cuộn tới mục bằng hàm của `useMatchLink` (Vòng loại / Chung kết ghi `?tran=`, mục khác bỏ `tran`).
 * `variant="inline"` (v0.27, hồ sơ thí sinh): nằm trong cột trái, không viền rộng hết trang, vẫn dính dưới header.
 */
export default function SectionNav({ items, variant = "full" }: { items: SectionNavItem[]; variant?: "full" | "inline" }) {
  const goTo = useMatchLink();
  const navRef = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(items[0]?.id);
  const ids = items.map((i) => i.id).join(" ");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = stickyOffset(navRef.current) + 24;
      let active = ids.split(" ")[0];
      for (const id of ids.split(" ")) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) active = id;
      }
      // Cuộn hết trang: mục cuối (mục ngắn có thể không bao giờ chạm mép trên)
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        const last = ids.split(" ").at(-1);
        const el = last ? document.getElementById(last) : null;
        if (el && el.getBoundingClientRect().top < window.innerHeight) active = last!;
      }
      setCurrent(active);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids]);

  if (items.length < 3) return null;

  return (
    <nav ref={navRef} aria-label="Các mục trong trang" className={variant === "inline" ? "section-nav is-inline" : "section-nav"}>
      <ul
        className={`flex gap-2 overflow-x-auto py-2 [scrollbar-width:none] ${variant === "inline" ? "" : "mx-auto max-w-6xl px-5"}`}
      >
        {items.map((it) => (
          <li key={it.id} className="shrink-0">
            <button
              type="button"
              aria-current={current === it.id ? "true" : undefined}
              onClick={() => goTo(it.id)}
              className="section-chip"
            >
              {it.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
