import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { PiBookOpenTextBold, PiCompassBold, PiGearSixBold, PiMegaphoneBold, PiUserCircle, PiUsersThreeBold } from "react-icons/pi";
import IconLabel from "./IconLabel";
import Logo from "./Logo";
import Photo from "./Photo";
import { Link } from "react-router";
import { departmentPhoto, departments, getPerson, personPath } from "../lib/data";
import { prefersReducedMotion, useInViewOnce, useMediaQuery } from "../lib/hooks";
import type { Department } from "../types";

const ICONS: Record<Department["icon"], ComponentType<{ className?: string }>> = {
  compass: PiCompassBold,
  book: PiBookOpenTextBold,
  gear: PiGearSixBold,
  megaphone: PiMegaphoneBold,
  people: PiUsersThreeBold,
};

const PANEL_ID = "dept-panel";
/** Easing chung của mục Cơ cấu tổ chức (v0.30) */
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const FLIP_MS = 600;
const FLIP_STAGGER = 35;
const INTRO_MS = 700;

type PanelAnim = "enter" | "up" | "down";

/** Vị trí theo bố cục (không tính transform đang chạy), tương đối với `.org` (offsetParent của logo và các ô). */
function layoutBox(el: HTMLElement) {
  return { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
}

const leaderText = (d: Department) => (d.leader?.trim() ? `Trưởng ban: ${d.leaderTitle ? `${d.leaderTitle} ` : ""}${d.leader}` : null);

/**
 * Cơ cấu tổ chức (v0.30).
 * Từ lg: sơ đồ tỏa (logo giữa, Ban Tổ chức chính giữa phía trên logo với đường nối thẳng đứng, 4 ban còn lại ở 4 góc).
 * - Hiện ra một lần khi vào màn hình: logo phóng lên, 5 ô bay từ phía logo ra, đường nối tự vẽ từ logo.
 * - Rê / focus một ban: ô nhấc lên, đường nối đậm hơn, đốm sáng chạy từ logo ra ô.
 * - Bấm một ban: logo (200 → 150px) và 5 ô trượt (FLIP bằng element.animate, có scale) sang bố cục chi tiết; thanh chọn
 *   nằm sau ô đang chọn, đổi ban thì trượt dọc; khung chi tiết vào theo hướng. Bấm logo hoặc Esc để quay về, đường nối vẽ lại.
 * Dưới lg: Ban Tổ chức một hàng, 4 ban còn lại lưới 2×2; chạm để mở / đóng khung, không FLIP, không đường nối.
 * Giảm chuyển động: không có chuyển động nào. Ban đầu tiên trong departments.json (index 0) là Ban Tổ chức.
 */
export default function OrgDiagram() {
  const isLg = useMediaQuery("(min-width: 1024px)");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [panelAnim, setPanelAnim] = useState<PanelAnim>("enter");
  const [paths, setPaths] = useState<string[]>([]);
  const [sliding, setSliding] = useState(false); // đang trượt (FLIP): ẩn đường nối
  const [linesOn, setLinesOn] = useState(true); // false = đường nối về trạng thái chưa vẽ (để vẽ lại khi quay về sơ đồ)
  const [lineDelay, setLineDelay] = useState(450); // trễ của đường đầu: lần đầu 450ms (chờ các ô bay ra), vẽ lại 0
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [intro, setIntro] = useState<"pending" | "done">(() => (prefersReducedMotion() ? "done" : "pending"));

  const orgRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevRects = useRef<Map<HTMLElement, DOMRect> | null>(null);
  const flipDir = useRef<"in" | "out">("in");
  const focusId = useRef<string | null>(null);
  const slideRun = useRef(0);

  const view = activeId ? "detail" : "diagram";
  const activeIndex = departments.findIndex((d) => d.id === activeId);
  const active = departments[activeIndex];
  const inView = useInViewOnce(orgRef, 0.3);
  const reduced = prefersReducedMotion();

  /** Chụp vị trí cũ của logo và 5 ô trước khi đổi bố cục (bước "First" của FLIP). */
  function snapshot(dir: "in" | "out") {
    if (!isLg || prefersReducedMotion()) return;
    const map = new Map<HTMLElement, DOMRect>();
    for (const el of [logoRef.current, ...pillRefs.current]) if (el) map.set(el, el.getBoundingClientRect());
    prevRects.current = map;
    flipDir.current = dir;
  }

  function select(id: string) {
    const i = departments.findIndex((d) => d.id === id);
    if (!isLg) {
      setPanelAnim(activeIndex < 0 || i > activeIndex ? "up" : "down");
      setActiveId((cur) => (cur === id ? null : id));
      return;
    }
    if (id === activeId) return;
    if (activeId) setPanelAnim(i > activeIndex ? "up" : "down");
    else {
      setPanelAnim("enter");
      snapshot("in");
      setHoverIndex(null);
    }
    setActiveId(id);
  }

  function back() {
    if (!activeId) return;
    focusId.current = activeId;
    snapshot("out");
    setActiveId(null);
  }

  // Esc: đóng khung / quay về sơ đồ
  useEffect(() => {
    if (!activeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") back();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  // Trả focus về ô ban vừa chọn sau khi đóng
  useEffect(() => {
    if (activeId || !focusId.current) return;
    const i = departments.findIndex((d) => d.id === focusId.current);
    focusId.current = null;
    pillRefs.current[i]?.focus();
  }, [activeId]);

  // Đo lại 5 đường nối theo vị trí bố cục hiện tại (chỉ khi ở sơ đồ, từ lg). Hàm luôn đọc state mới nhất qua ref
  const measureRef = useRef<() => void>(() => {});
  measureRef.current = () => {
    const logo = logoRef.current;
    if (!logo || !isLg || view !== "diagram") return;
    const l = layoutBox(logo);
    const c = { x: l.left + l.width / 2, y: l.top + l.height / 2 };
    const r = l.width / 2;
    setPaths(
      pillRefs.current.map((pill, i) => {
        if (!pill) return "";
        const p = layoutBox(pill);
        if (i === 0) {
          // Ban Tổ chức: đường thẳng đứng từ đỉnh vòng tròn logo tới giữa cạnh dưới ô
          return `M ${c.x} ${c.y - r} L ${p.left + p.width / 2} ${p.top + p.height}`;
        }
        const e = { x: (i - 1) % 2 === 0 ? p.left + p.width : p.left, y: p.top + p.height / 2 };
        const d = Math.hypot(e.x - c.x, e.y - c.y) || 1;
        const st = { x: c.x + ((e.x - c.x) / d) * r, y: c.y + ((e.y - c.y) / d) * r };
        const mx = (st.x + e.x) / 2;
        return `M ${st.x} ${st.y} C ${mx} ${st.y}, ${mx} ${e.y}, ${e.x} ${e.y}`;
      }),
    );
  };

  // Đo khi đổi bố cục, đổi kích thước (cửa sổ, khung) và khi font tải xong
  useLayoutEffect(() => {
    measureRef.current();
  }, [isLg, view]);
  useEffect(() => {
    const org = orgRef.current;
    if (!org || !isLg) return;
    const again = () => measureRef.current();
    const ro = new ResizeObserver(again);
    ro.observe(org);
    window.addEventListener("resize", again);
    document.fonts?.ready.then(again);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", again);
    };
  }, [isLg]);

  // Hiện ra (một lần, khi sơ đồ vào màn hình, từ lg): logo phóng lên, 5 ô bay từ phía logo ra chỗ của mình
  useLayoutEffect(() => {
    if (intro === "done" || !inView) return;
    const logo = logoRef.current;
    if (!isLg || !logo || prefersReducedMotion()) {
      setIntro("done");
      return;
    }
    const l = layoutBox(logo);
    const c = { x: l.left + l.width / 2, y: l.top + l.height / 2 };
    logo.animate(
      [
        { opacity: 0, transform: "scale(0.82)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: INTRO_MS, easing: EASE, fill: "backwards" },
    );
    pillRefs.current.forEach((pill, i) => {
      if (!pill) return;
      const p = layoutBox(pill);
      const dx = (c.x - (p.left + p.width / 2)) * 0.4;
      const dy = (c.y - (p.top + p.height / 2)) * 0.4;
      pill.animate(
        [
          { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(0.94)` },
          { opacity: 1, transform: "none" },
        ],
        { duration: INTRO_MS, delay: 150 + i * 80, easing: EASE, fill: "backwards" },
      );
    });
    setIntro("done");
  }, [inView, isLg, intro]);

  // FLIP: đo vị trí mới, cho logo và các ô trượt (kèm scale) từ vị trí cũ sang; ẩn đường nối trong lúc trượt,
  // trượt xong (animation.finished) thì đo lại đường nối rồi vẽ lại từ logo ra
  useLayoutEffect(() => {
    const prev = prevRects.current;
    prevRects.current = null;
    if (!prev || !isLg || prefersReducedMotion()) return;
    const animations: Animation[] = [];
    const out = flipDir.current === "out";
    for (const [el, from] of prev) {
      const to = el.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      const sx = to.width ? from.width / to.width : 1;
      const sy = to.height ? from.height / to.height : 1;
      if (!dx && !dy && sx === 1 && sy === 1) continue;
      const i = pillRefs.current.indexOf(el as HTMLButtonElement);
      const delay = i < 0 ? 0 : (out ? 4 - i : i) * FLIP_STAGGER;
      animations.push(
        el.animate(
          [
            { transformOrigin: "top left", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
            { transformOrigin: "top left", transform: "none" },
          ],
          { duration: FLIP_MS, delay, easing: EASE, fill: "backwards" },
        ),
      );
    }
    if (!animations.length) return;
    const run = ++slideRun.current;
    setSliding(true);
    Promise.allSettled(animations.map((a) => a.finished)).then(() => {
      if (run !== slideRun.current) return; // đã có lượt trượt mới hơn
      measureRef.current();
      setSliding(false);
      if (out) {
        // Vẽ lại đường nối: đường đã về trạng thái chưa vẽ lúc vào chi tiết, đợi một khung hình rồi mới bật
        setLineDelay(0);
        requestAnimationFrame(() => requestAnimationFrame(() => setLinesOn(true)));
      } else {
        // Đường nối đã mờ đi (150ms) lúc bắt đầu trượt; giờ đưa về trạng thái chưa vẽ để lần quay về vẽ lại
        setLinesOn(false);
      }
    });
  }, [view, isLg]);

  // Không có FLIP (giảm chuyển động, dưới lg): quay về sơ đồ thì hiện đường nối ngay
  useEffect(() => {
    if (view === "diagram" && !linesOn && (reduced || !isLg)) setLinesOn(true);
  }, [view, linesOn, reduced, isLg]);

  // Sơ đồ: Ban Tổ chức (i = 0) hàng 1 giữa; 4 ban còn lại ở 4 góc (hàng 3 và 4). Chi tiết: 5 ô dọc ở hàng 2–6 (hàng 1 và 7 là hàng đệm 1fr)
  const pillStyle = (i: number): CSSProperties => {
    const j = i - 1;
    return {
      "--org-col": i === 0 ? 2 : j % 2 === 0 ? 1 : 3,
      "--org-row": view === "detail" ? i + 2 : i === 0 ? 1 : j < 2 ? 3 : 4,
      "--org-align": i === 0 ? "center" : j < 2 ? "start" : "end",
      "--org-justify": i === 0 ? "center" : "normal",
    } as CSSProperties;
  };

  const linesVisible = view === "diagram" && !sliding;
  const drawn = inView && linesOn;

  return (
    <>
      <div ref={orgRef} className="org" data-view={view} data-intro={isLg && intro === "pending" ? "pending" : undefined}>
        {isLg && (
          <svg aria-hidden className="org-lines pointer-events-none absolute inset-0 size-full" data-drawn={drawn} style={{ opacity: linesVisible ? 1 : 0 }}>
            {paths.map((d, i) => (
              <path
                key={i}
                d={d}
                pathLength={1}
                className="org-line"
                data-hover={hoverIndex === i && linesVisible ? "true" : undefined}
                style={{ "--d": `${lineDelay + i * 70}ms` } as CSSProperties}
              />
            ))}
            {linesVisible && drawn && hoverIndex !== null && paths[hoverIndex] && <path d={paths[hoverIndex]} pathLength={1} className="org-spark" />}
          </svg>
        )}

        <div ref={logoRef} className="org-logo">
          {isLg && activeId ? (
            <button type="button" onClick={back} aria-label="Quay về sơ đồ cơ cấu tổ chức" className="org-logo-circle cursor-pointer hover:ring-oss/18">
              <Logo className="w-[56%]" />
            </button>
          ) : (
            <div className="org-logo-circle">
              <Logo className="w-[56%]" />
            </div>
          )}
          {isLg && activeId && (
            <span aria-hidden className="org-back" data-show={!sliding}>
              ← Về sơ đồ
            </span>
          )}
        </div>

        {isLg && active && <span aria-hidden className="org-selector" style={{ "--sel": activeIndex } as CSSProperties} />}

        <div className="org-pills">
          {departments.map((d, i) => {
            const Icon = ICONS[d.icon];
            const leader = leaderText(d);
            return (
              <button
                key={d.id}
                ref={(el) => {
                  pillRefs.current[i] = el;
                }}
                type="button"
                aria-expanded={d.id === activeId}
                aria-controls={PANEL_ID}
                onClick={() => select(d.id)}
                onPointerEnter={() => setHoverIndex(i)}
                onPointerLeave={() => setHoverIndex((h) => (h === i ? null : h))}
                onFocus={() => setHoverIndex(i)}
                onBlur={() => setHoverIndex((h) => (h === i ? null : h))}
                className="org-pill"
                data-lead={i === 0 ? "true" : undefined}
                style={pillStyle(i)}
              >
                <span className="org-pill-icon">
                  <Icon className="size-[22px]" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] leading-tight font-bold text-ink">{d.name}</span>
                  {leader && <span className="org-pill-leader">{leader}</span>}
                </span>
              </button>
            );
          })}
        </div>

        {active && (
          <div id={PANEL_ID} className="org-panel w-full max-w-xl lg:max-w-none" role="region" aria-labelledby={`dept-name-${active.id}`}>
            <div key={active.id} className={`org-panel-${isLg ? panelAnim : panelAnim === "enter" ? "up" : panelAnim}`}>
              <div className="overflow-hidden rounded-[20px]">
                <Photo
                  src={departmentPhoto(active)}
                  alt={`Thành viên ${active.name}`}
                  className={`aspect-[16/10] w-full${panelAnim === "enter" ? "" : " org-photo-settle"}`}
                />
              </div>
              <div className="relative mx-[18px] -mt-11 rounded-xl border-l-4 border-oss bg-surface p-5 shadow-[0_16px_40px_-20px_rgba(31,27,46,0.45)]">
                <h3 id={`dept-name-${active.id}`} className="h3 text-oss">
                  {active.name}
                </h3>
                {active.leader?.trim() && (
                  <p className="mt-2 text-[15px] text-ink">
                    <IconLabel icon={PiUserCircle}>
                      <span>
                        Trưởng ban: {active.leaderTitle ? `${active.leaderTitle} ` : ""}
                        {active.leaderPerson && getPerson(active.leaderPerson) ? (
                          <Link to={personPath(active.leaderPerson)} className="font-semibold text-oss hover:underline">
                            {active.leader}
                          </Link>
                        ) : (
                          <strong className="font-semibold">{active.leader}</strong>
                        )}
                      </span>
                    </IconLabel>
                  </p>
                )}
                {active.duties.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink marker:text-oss">
                    {active.duties.map((duty) => (
                      <li key={duty}>{duty}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-ink-soft">Nhiệm vụ của ban đang được cập nhật.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      {!active && <p className="mt-[22px] text-center text-[14px] text-ink-muted">Bấm vào một ban để xem trưởng ban và nhiệm vụ.</p>}
    </>
  );
}
