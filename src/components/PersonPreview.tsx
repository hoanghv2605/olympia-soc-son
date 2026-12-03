import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router";
import PersonPhoto from "./PersonPhoto";
import ResultBadge from "./ResultBadge";
import { personPhoto, personPreview } from "../lib/data";
import { useMediaQuery } from "../lib/hooks";
import { medalOf } from "../lib/medal";

const SHOW_DELAY = 350; // ms rê chuột trên link thì hiện
const HIDE_DELAY = 150; // ms rời link thì ẩn
const WIDTH = 300;
const GAP = 8; // khoảng cách với link và với mép màn hình
const FADE = 120; // ms mờ dần; xong thì gỡ thẻ khỏi DOM

/**
 * Thẻ xem nhanh thí sinh khi rê chuột vào link chữ có `data-person-preview="<id>"` (PersonLink, dòng thời gian).
 * Một thẻ dùng chung cho cả trang (portal vào body), chỉ bật trên thiết bị có chuột.
 * Thẻ aria-hidden: thông tin đầy đủ đã có ở trang hồ sơ.
 */
export default function PersonPreview() {
  const enabled = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [id, setId] = useState<string | null>(null);
  const [season, setSeason] = useState<number | undefined>(undefined);
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [anchorVersion, setAnchorVersion] = useState(0);
  const anchorRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const showTimer = useRef<number | undefined>(undefined);
  const hideTimer = useRef<number | undefined>(undefined);
  const removeTimer = useRef<number | undefined>(undefined);
  const { pathname } = useLocation();

  const clearTimers = () => {
    window.clearTimeout(showTimer.current);
    window.clearTimeout(hideTimer.current);
    window.clearTimeout(removeTimer.current);
  };

  /** Gỡ thẻ ngay (chuyển trang, cuộn, bấm). */
  const hide = useCallback(() => {
    clearTimers();
    anchorRef.current = null;
    setVisible(false);
    setId(null);
  }, []);

  /** Rời link / thẻ: chờ 150ms rồi mờ dần, mờ xong thì gỡ khỏi DOM. */
  const scheduleHide = useCallback(() => {
    window.clearTimeout(showTimer.current);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      anchorRef.current = null;
      setVisible(false);
      removeTimer.current = window.setTimeout(() => setId(null), FADE);
    }, HIDE_DELAY);
  }, []);

  // Bắt sự kiện chung ở document (không gắn từng link)
  useEffect(() => {
    if (!enabled) return;
    function onOver(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const a = (e.target as Element | null)?.closest?.<HTMLElement>("a[data-person-preview]");
      if (!a) return;
      window.clearTimeout(hideTimer.current);
      if (a === anchorRef.current) {
        // đang mờ dần để gỡ thì giữ lại
        window.clearTimeout(removeTimer.current);
        setVisible(true);
        return;
      }
      window.clearTimeout(showTimer.current);
      showTimer.current = window.setTimeout(() => {
        const pid = a.dataset.personPreview;
        if (!pid || !personPreview(pid)) return;
        setSeason(a.dataset.personSeason ? Number(a.dataset.personSeason) : undefined);
        window.clearTimeout(removeTimer.current);
        anchorRef.current = a;
        setId(pid);
        setAnchorVersion((v) => v + 1);
        // gắn vào DOM ở trạng thái mờ, khung hình sau mới hiện để có hiệu ứng mờ dần
        requestAnimationFrame(() => setVisible(true));
      }, SHOW_DELAY);
    }
    function onOut(e: PointerEvent) {
      const a = (e.target as Element | null)?.closest?.("a[data-person-preview]");
      if (!a) return;
      // còn ở trong cùng link (đi qua phần tử con) thì bỏ qua
      if (e.relatedTarget instanceof Node && a.contains(e.relatedTarget)) return;
      if (cardRef.current && e.relatedTarget instanceof Node && cardRef.current.contains(e.relatedTarget)) return;
      scheduleHide();
    }
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("pointerdown", hide);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      clearTimers();
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", hide);
      window.removeEventListener("scroll", hide);
    };
  }, [enabled, hide, scheduleHide]);

  // Chuyển trang thì ẩn
  useEffect(() => {
    hide();
  }, [pathname, hide]);

  // Đặt vị trí: dưới link; không đủ chỗ thì lật lên trên; không tràn mép trái/phải
  useLayoutEffect(() => {
    if (!id || !anchorRef.current || !cardRef.current) return;
    const r = anchorRef.current.getBoundingClientRect();
    const h = cardRef.current.offsetHeight;
    let top = r.bottom + GAP;
    if (top + h > window.innerHeight - GAP && r.top - GAP - h >= GAP) top = r.top - GAP - h;
    const maxLeft = window.innerWidth - WIDTH - GAP;
    const left = Math.max(GAP, Math.min(r.left, maxLeft));
    setPos({ top, left });
  }, [id, anchorVersion]);

  if (!enabled || !id) return null;
  const info = personPreview(id);
  if (!info) return null;

  const hasTags = info.seasons.length > 0 || info.olympiaYears.length > 0;
  return createPortal(
    <div
      ref={cardRef}
      aria-hidden="true"
      className={`person-preview ${visible ? "is-visible" : "pointer-events-none"}`}
      style={{ top: pos.top, left: pos.left, width: WIDTH }}
      onPointerEnter={() => {
        window.clearTimeout(hideTimer.current);
        window.clearTimeout(removeTimer.current);
        setVisible(true);
      }}
      onPointerLeave={scheduleHide}
    >
      <div className="flex gap-3">
        <PersonPhoto
          src={personPhoto(info.person.id, { season })}
          seed={info.person.id}
          name={info.person.name}
          className="h-[72px] w-[54px] shrink-0 rounded-[10px]"
        />
        <div className="min-w-0 pt-0.5 leading-snug">
          <p className="text-[16.5px] font-[750] text-ink">{info.person.name}</p>
          <p className="mt-0.5 text-[13.5px] text-ink-soft">{info.school}</p>
          {info.seasons.length > 0 && <p className="text-[13px] text-ink-muted">{`Mùa ${info.seasons.join(", ")}`}</p>}
        </div>
      </div>
      {hasTags && (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
          {info.topPlacement ? (
            <ResultBadge medal={medalOf(info.topPlacement)} size="sm">
              {info.topTitle}
            </ResultBadge>
          ) : (
            info.seasons.length > 0 && (
              <ResultBadge medal="top12" size="sm">
                Top 12
              </ResultBadge>
            )
          )}
          {info.olympiaYears.length > 0 && (
            <span className="preview-olympia">{`Đường lên đỉnh Olympia năm ${info.olympiaYears.join(", ")}`}</span>
          )}
        </div>
      )}
    </div>,
    document.body,
  );
}
