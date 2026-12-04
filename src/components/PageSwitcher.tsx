import type { ReactNode } from "react";
import { Link } from "react-router";

export interface SwitchTile {
  to: string;
  /** Dòng nhỏ phía trên, vd "Mùa trước", "Mùa 10 là mùa mới nhất" */
  kicker: string;
  /** Dòng chính (20px đậm), vd "Mùa 9 · 2025–2026" */
  title: string;
  /** Dòng nhỏ phía dưới, vd "10 mùa từ năm 2017" */
  sub?: string;
  /** Ảnh bìa nhỏ 64px (chỉ ô trước / sau) */
  cover?: ReactNode;
  /** Mũi tên đi kèm tiêu đề: "prev" ‹ trước, "next" › sau */
  arrow?: "prev" | "next";
}

function Tile({ tile, align }: { tile: SwitchTile; align: "start" | "end" }) {
  const end = align === "end";
  return (
    <Link
      to={tile.to}
      className={`group flex min-h-[96px] items-center gap-4 rounded-[20px] border border-line bg-surface px-5 py-4 hover:border-oss ${
        end ? "flex-row-reverse text-right" : ""
      }`}
    >
      {tile.cover && <span className="size-16 shrink-0 overflow-hidden rounded-[14px]">{tile.cover}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] text-ink-muted">{tile.kicker}</span>
        <span className="block font-display text-xl leading-snug font-bold text-ink group-hover:text-oss">
          {tile.arrow === "prev" && <span aria-hidden>‹ </span>}
          {tile.title}
          {tile.arrow === "next" && <span aria-hidden> ›</span>}
        </span>
        {tile.sub && <span className="block text-[13px] text-ink-muted">{tile.sub}</span>}
      </span>
    </Link>
  );
}

/**
 * Ô chuyển trang cuối trang mùa / trang sự kiện (v0.26): 2 ô cao bằng nhau (điện thoại xếp dọc).
 * Ô trái: trang trước (hoặc "Tất cả …" khi không có trang trước); ô phải: trang sau (hoặc "Tất cả …").
 */
export default function PageSwitcher({ label, left, right }: { label: string; left: SwitchTile; right: SwitchTile }) {
  return (
    <nav aria-label={label} className="grid gap-4 md:grid-cols-2 md:gap-5">
      <Tile tile={left} align="start" />
      <Tile tile={right} align="end" />
    </nav>
  );
}
