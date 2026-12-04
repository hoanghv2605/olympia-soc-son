import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router";
import { PiMagnifyingGlass, PiNewspaper, PiTrophy, PiXBold } from "react-icons/pi";
import EventCover from "./EventCover";
import PersonPhoto from "./PersonPhoto";
import ResultBadge from "./ResultBadge";
import SchoolBadge from "./SchoolBadge";
import SeasonCover from "./SeasonCover";
import { PLACEMENT_LABEL, coverPhoto, eventImage, getEvent, getSchool, personPhoto, seasons } from "../lib/data";
import { medalOf } from "../lib/medal";
import { SEARCH_GROUP_LABEL, SEARCH_GROUP_ORDER, flattenGroups, highlightParts, searchAll, type SearchResult } from "../lib/search";

const PLACEHOLDER = "Tìm thí sinh, mùa giải, trường, sự kiện…";
/** Nút gợi ý khi chưa gõ gì: mùa mới nhất lấy từ dữ liệu. */
const SUGGESTIONS = [`mùa ${seasons[seasons.length - 1].season}`, "Sóc Sơn", "kỷ lục", "Gặp nhau", "Huy"];

/** Hình đầu dòng (v0.28): ảnh thí sinh 32×42, bìa mùa / sự kiện vuông 40px, logo trường 40px, vòng icon cho Human of OSS / Bảng vàng. */
function Leading({ r }: { r: SearchResult }) {
  if (r.personId) {
    return (
      <span className="search-lead">
        <PersonPhoto decorative src={personPhoto(r.personId)} seed={r.personId} name={r.title} className="h-[42px] w-8 rounded-[7px]" />
      </span>
    );
  }
  if (r.season !== undefined) {
    return (
      <span className="search-lead">
        <SeasonCover season={r.season} src={coverPhoto(r.season)} className="search-lead-square" />
      </span>
    );
  }
  const school = r.schoolId ? getSchool(r.schoolId) : undefined;
  if (school) {
    return (
      <span className="search-lead">
        <SchoolBadge school={school} className="size-10" textClass="text-xs" />
      </span>
    );
  }
  const event = r.eventId ? getEvent(r.eventId) : undefined;
  if (event) {
    return (
      <span className="search-lead">
        <span className="search-lead-square block overflow-hidden">
          <EventCover square type={event.type} index={event.stt} src={eventImage(event.id)} />
        </span>
      </span>
    );
  }
  const Icon = r.kind === "board" ? PiTrophy : PiNewspaper;
  return (
    <span aria-hidden className={`search-lead search-lead-icon ${r.kind === "board" ? "is-board" : ""}`}>
      <Icon className="size-5" />
    </span>
  );
}

/**
 * Hộp tìm kiếm chung (dialog gốc + showModal: khóa nền, giữ focus, Esc đóng).
 * Máy tính: hộp nổi phía trên giữa màn hình; điện thoại: toàn màn hình.
 * Bàn phím: ↑ ↓ chọn dòng, Enter mở, Esc đóng.
 */
export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const baseId = useId();

  const groups = useMemo(() => searchAll(query), [query]);
  const flat = useMemo(() => flattenGroups(groups), [groups]);
  const optionId = (i: number) => `${baseId}-opt-${i}`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery("");
      setActive(0);
      dialog.showModal();
      inputRef.current?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Dòng đang chọn luôn nằm trong vùng nhìn thấy
  useEffect(() => {
    document.getElementById(`${baseId}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, baseId]);

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!flat.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + flat.length) % flat.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const r = flat[active];
      if (r) {
        onClose();
        navigate(r.to);
      }
    }
  }

  function suggest(text: string) {
    setQuery(text);
    setActive(0);
    inputRef.current?.focus();
  }

  const q = query.trim();
  let index = -1;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Tìm kiếm"
      className="modal search-modal"
      onClose={() => open && onClose()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel search-panel">
        <div className="search-head">
          <PiMagnifyingGlass className="size-5 shrink-0 text-oss" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls={`${baseId}-list`}
            aria-activedescendant={flat.length ? optionId(active) : undefined}
            aria-autocomplete="list"
            aria-label={PLACEHOLDER}
            placeholder={PLACEHOLDER}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            className="search-input"
          />
          <button type="button" onClick={onClose} aria-label="Đóng tìm kiếm" className="search-close">
            <PiXBold className="size-5" aria-hidden />
          </button>
        </div>

        <div className="search-results">
          {!q ? (
            <div className="px-3 py-3">
              <p className="text-[14.5px] text-ink-soft">
                Gõ tên thí sinh, mùa, trường hoặc sự kiện. <strong className="font-semibold text-ink">Không cần gõ dấu.</strong>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => suggest(s)} className="search-suggest">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : !flat.length ? (
            <div className="px-3 py-3" role="status">
              <p className="text-[15px] font-semibold text-ink">{`Không tìm thấy “${q}”.`}</p>
              <p className="mt-1 text-sm text-ink-muted">Thử gõ ngắn hơn, ví dụ chỉ tên gọi.</p>
            </div>
          ) : (
            <div id={`${baseId}-list`} role="listbox" aria-label="Kết quả tìm kiếm">
              {SEARCH_GROUP_ORDER.map((kind) =>
                groups[kind].length ? (
                  <div key={kind} role="group" aria-labelledby={`${baseId}-${kind}`}>
                    <p id={`${baseId}-${kind}`} className="search-group-label">
                      {SEARCH_GROUP_LABEL[kind]}
                    </p>
                    {groups[kind].map((r) => {
                      index += 1;
                      const i = index;
                      const selected = i === active;
                      return (
                        <Link
                          key={r.id}
                          id={optionId(i)}
                          to={r.to}
                          role="option"
                          aria-selected={selected}
                          tabIndex={-1}
                          onMouseMove={() => setActive(i)}
                          onClick={onClose}
                          className="search-option"
                        >
                          <Leading r={r} />
                          <span className="min-w-0 flex-1">
                            <span className="search-option-title">
                              {highlightParts(r.title, q).map((p, k) =>
                                p.hit ? (
                                  <mark key={k} className="search-hit">
                                    {p.text}
                                  </mark>
                                ) : (
                                  <span key={k}>{p.text}</span>
                                ),
                              )}
                            </span>
                            <span className="search-option-sub">{r.subtitle}</span>
                          </span>
                          {r.placement && (
                            <ResultBadge medal={medalOf(r.placement)} size="sm">
                              {PLACEMENT_LABEL[r.placement]}
                            </ResultBadge>
                          )}
                          {selected && (
                            <kbd aria-hidden className="search-enter">
                              ↵
                            </kbd>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                ) : null,
              )}
            </div>
          )}
        </div>
        <div className="search-foot">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1" aria-hidden>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="search-key">↑</kbd>
              <kbd className="search-key">↓</kbd>
              chọn
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="search-key">↵</kbd>
              mở
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="search-key">Esc</kbd>
              đóng
            </span>
          </span>
          <span aria-live="polite" className="tabular-nums">
            {q ? `${flat.length} kết quả` : ""}
          </span>
        </div>
      </div>
    </dialog>
  );
}
