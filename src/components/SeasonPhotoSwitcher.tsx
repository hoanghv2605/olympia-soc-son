import { useEffect, useState } from "react";
import PersonPhoto from "./PersonPhoto";
import { olympiaPhotoDate, personEventPhoto, personOlympiaPhoto, personSeasonPhoto, seasonStartDate } from "../lib/data";

/** Một lựa chọn ảnh: mùa OSS ("s"), năm Đường lên đỉnh Olympia ("o") hoặc sự kiện ("e", `id` = mã sự kiện, `label` = nhãn nút). */
type Pick = { kind: "s" | "o" | "e"; n: number; id?: string; label?: string; date: string };
const keyOf = (p: Pick) => (p.kind === "e" ? `e:${p.id}` : `${p.kind}${p.n}`);

/**
 * Ảnh ở hồ sơ thí sinh. Hàng nút dưới ảnh (hiện khi có từ 2 nút), xếp theo thời gian tăng dần: "Mùa n", "O{năm}" (ảnh
 * Đường lên đỉnh Olympia năm thứ N) và các sự kiện; nút bật/tắt, mặc định mùa OSS mới nhất. Chỉ lấy ảnh đúng lựa chọn (chưa có ảnh thì hiện ảnh
 * giữ chỗ, không lấy ảnh khác). Đổi ảnh mờ chéo 200ms (giảm chuyển động: tức thì, xem .photo-swap-in).
 */
export default function SeasonPhotoSwitcher({
  personId,
  name,
  seasons,
  olympiaYears = [],
  events = [],
  className = "mb-4",
}: {
  /** Lớp của khối ngoài (hồ sơ v0.27: `profile-photo`, xếp ảnh + nút theo lưới của thẻ hồ sơ) */
  className?: string;
  personId: string;
  name: string;
  seasons: number[];
  olympiaYears?: number[];
  events?: { id: string; label: string; date: string }[];
}) {
  const picks: Pick[] = [
    ...seasons.map((n): Pick => ({ kind: "s", n, date: seasonStartDate(n) })),
    ...olympiaYears.map((n): Pick => ({ kind: "o", n, date: olympiaPhotoDate(personId, n) })),
    ...events.map((e): Pick => ({ kind: "e", n: 0, id: e.id, label: e.label, date: e.date })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  // Ảnh mặc định: mùa OSS mới nhất (không phụ thuộc thứ tự nút)
  const lastSeason = picks.filter((p) => p.kind === "s").reduce<Pick | undefined>((m, p) => (!m || p.n > m.n ? p : m), undefined) ?? picks[0];
  const [current, setCurrent] = useState<Pick | undefined>(lastSeason);
  const [prev, setPrev] = useState<Pick | null>(null);

  // Lớp ảnh cũ nằm dưới trong lúc ảnh mới mờ dần hiện lên, xong thì gỡ
  useEffect(() => {
    if (prev === null) return;
    const t = window.setTimeout(() => setPrev(null), 200);
    return () => window.clearTimeout(t);
  }, [prev]);

  function pick(p: Pick) {
    if (current && keyOf(p) === keyOf(current)) return;
    setPrev(current ?? null);
    setCurrent(p);
  }

  const srcOf = (p: Pick | undefined) =>
    !p
      ? undefined
      : p.kind === "s"
        ? personSeasonPhoto(personId, p.n)
        : p.kind === "o"
          ? personOlympiaPhoto(personId, p.n)
          : personEventPhoto(personId, p.id!);

  const layer = (p: Pick | undefined, cls: string) => (
    <div key={p ? keyOf(p) : "none"} className={`absolute inset-0 ${cls}`}>
      <PersonPhoto src={srcOf(p)} seed={personId} name={name} className="size-full" />
    </div>
  );

  return (
    <div className={className}>
      <div className="ps-photo relative aspect-[3/4] w-full overflow-hidden rounded-[16px]">
        {prev !== null && layer(prev, "")}
        {layer(current, prev !== null ? "photo-swap-in" : "")}
      </div>
      {picks.length >= 2 && (
        <div role="group" aria-label="Ảnh theo mùa" className="ps-chips flex flex-wrap gap-1.5">
          {picks.map((p) => (
            <button
              key={keyOf(p)}
              type="button"
              aria-pressed={!!current && keyOf(p) === keyOf(current)}
              aria-label={p.kind === "o" ? `Đường lên đỉnh Olympia năm thứ ${p.n}` : undefined}
              onClick={() => pick(p)}
              className="h-8 rounded-full border border-line-2 bg-surface px-3 text-[13px] font-semibold text-ink-soft hover:border-oss hover:text-oss aria-pressed:border-oss aria-pressed:bg-oss aria-pressed:text-on-oss"
            >
              {p.kind === "e" ? p.label : p.kind === "o" ? `O${p.n}` : `Mùa ${p.n}`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
