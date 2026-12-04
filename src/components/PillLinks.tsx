import type { ComponentType } from "react";
import { Link } from "react-router";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";

export interface PillLinkItem {
  to: string;
  label: string;
  /** Mũi tên trước ("prev") hoặc sau ("next") chữ */
  dir?: "prev" | "next";
  title?: string;
  /** Nút chính: nền và viền `oss`, chữ `on-oss` */
  primary?: boolean;
  icon?: ComponentType<{ className?: string }>;
}

/**
 * Hàng nút viên (v0.30): album thư viện (dưới dòng phụ) và trang 404. `size="lg"` (404): cao 40px, chữ 14,5px.
 * Mũi tên là icon caret 16px màu `oss`; nhãn luôn là một chuỗi liền (vd "Mùa 3").
 */
export default function PillLinks({ items, size = "md", className = "" }: { items: PillLinkItem[]; size?: "md" | "lg"; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <li key={it.to + it.label}>
            <Link
              to={it.to}
              title={it.title}
              className={`pill-link${size === "lg" ? " is-lg" : ""}${it.primary ? " is-primary" : ""}`}
            >
              {Icon && <Icon className="size-[18px]" aria-hidden />}
              {it.dir === "prev" && <PiCaretLeftBold className="pill-caret" aria-hidden />}
              <span>{it.label}</span>
              {it.dir === "next" && <PiCaretRightBold className="pill-caret" aria-hidden />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
