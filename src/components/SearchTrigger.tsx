import { PiMagnifyingGlass } from "react-icons/pi";
import { useSearch } from "../lib/searchContext";

/**
 * Nút trông như ô tìm kiếm; bấm vào thì mở hộp tìm kiếm chung.
 * `size="lg"` (v0.28, trang OSSPEDIA): cao 64px (điện thoại 56px), rộng tối đa 720px, phím "/" ô vuông bên phải.
 */
export default function SearchTrigger({
  label = "Tìm thí sinh, mùa giải, trường, sự kiện",
  shortLabel,
  className = "",
  size = "md",
}: {
  label?: string;
  /** Nhãn rút gọn dưới 640px */
  shortLabel?: string;
  className?: string;
  size?: "md" | "lg";
}) {
  const { open } = useSearch();
  const lg = size === "lg";
  return (
    <button
      type="button"
      onClick={(e) => open(e.currentTarget)}
      aria-haspopup="dialog"
      className={
        lg
          ? `search-trigger-lg flex w-full max-w-[720px] items-center gap-3 rounded-full border border-line-2 bg-surface pr-3 pl-5 text-left text-ink-muted transition-colors hover:border-oss md:pl-6 ${className}`
          : `flex w-full items-center gap-3 rounded-full border border-oss/20 bg-surface/80 px-5 py-3 text-left text-[15px] text-ink-muted transition-colors hover:border-oss ${className}`
      }
    >
      <PiMagnifyingGlass className="size-5 shrink-0 text-oss" aria-hidden />
      {shortLabel ? (
        <>
          <span className="flex-1 truncate sm:hidden">{shortLabel}</span>
          <span className="hidden flex-1 truncate sm:block">{label}</span>
        </>
      ) : (
        <span className="flex-1 truncate">{label}</span>
      )}
      {lg ? (
        <kbd className="hidden size-[30px] shrink-0 place-items-center rounded-[9px] border border-line-2 bg-surface-2 font-sans text-sm font-semibold text-ink-soft md:grid">
          /
        </kbd>
      ) : (
        <kbd className="hidden rounded border border-oss/20 px-1.5 text-xs font-semibold text-ink-soft md:inline">/</kbd>
      )}
    </button>
  );
}
