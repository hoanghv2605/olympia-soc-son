import type React from "react";
import type { Placement } from "../types";

export type Medal = "gold" | "silver" | "bronze";

const BY_KEY: Record<string, Medal> = {
  "vo-dich": "gold",
  "Giải Nhất": "gold",
  "Quán quân": "gold",
  "Á quân": "silver",
  "a-quan": "silver",
  "Giải Nhì": "silver",
  "giai-ba": "bronze",
  "Giải Ba": "bronze",
  "Quý quân": "bronze",
};

/**
 * Màu huy chương: hạng 1 / Quán quân / Giải Nhất → vàng;
 * hạng 2 / Á quân / Giải Nhì → bạc; hạng 3 / Quý quân / Giải Ba → đồng.
 */
export function medalOf(x: number | Placement | string | null | undefined): Medal | null {
  if (typeof x === "number") return x === 1 ? "gold" : x === 2 ? "silver" : x === 3 ? "bronze" : null;
  return x ? (BY_KEY[x] ?? null) : null;
}

/** Viên nhãn (v0.27): nền đặc `--badge-*`, chữ trắng đậm (lớp `.result-badge` trong index.css). */
export const MEDAL_BADGE: Record<Medal, string> = {
  gold: "result-badge is-gold",
  silver: "result-badge is-silver",
  bronze: "result-badge is-bronze",
};

/** Ô màu trong chú thích ⓘ: màu hàng tô huy chương (`--fill-*` + viền `--fill-*-line`), không phải màu nhãn. */
export const MEDAL_SWATCH: Record<Medal, React.CSSProperties> = {
  gold: { background: "var(--fill-gold)", border: "1px solid var(--fill-gold-line)" },
  silver: { background: "var(--fill-silver)", border: "1px solid var(--fill-silver-line)" },
  bronze: { background: "var(--fill-bronze)", border: "1px solid var(--fill-bronze-line)" },
};

/** Tô nền dòng bảng. */
export const MEDAL_ROW: Record<Medal, string> = {
  gold: "on-light bg-gold-bg",
  silver: "on-light bg-silver-bg",
  bronze: "on-light bg-bronze-bg",
};

/** Chấm tròn màu huy chương. */
export const MEDAL_DOT: Record<Medal, string> = {
  gold: "bg-gold",
  silver: "bg-silver",
  bronze: "bg-bronze",
};
