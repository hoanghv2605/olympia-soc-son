import FitImg from "./FitImg";
import { useEffect, useState, type FocusEvent, type MouseEvent } from "react";
import { Link } from "react-router";
import { PiInfo, PiPause, PiPlay } from "react-icons/pi";
import { cubeOutlineDataUrl } from "./CubeOutline";
import { useChartTooltip } from "./ChartTooltip";
import { finalPhoto, heroSeason, latestFinalSeason, seasonPath, site } from "../lib/data";
import { HERO_GRADIENT } from "../lib/format";
import { hasImage, imageFocus } from "../lib/images";
import { heroSloganLines, isLongSlogan } from "../lib/heroSlogan";
import { prefersReducedMotion } from "../lib/hooks";

const MAX_SLIDES = 4; // ảnh Chung kết của tối đa 4 mùa gần nhất có ảnh
const AUTO_MS = 6000; // tự chuyển mỗi 6 giây
const SESSION_KEY = "oss-hero-mountains"; // dãy núi chỉ mọc lên lần đầu trong phiên

/** Nền dự phòng (chưa mùa nào có ảnh): họa tiết khối lập phương trên nền tím chuyển màu (HERO_GRADIENT gồm 2 lớp). */
const HERO_LAYERS = [
  { image: cubeOutlineDataUrl("#ffffff", 0.22), size: "min(60%, 26rem) auto", position: "right -6% bottom -24%" },
  ...HERO_GRADIENT.split(/,\s*(?=(?:radial|linear)-gradient)/).map((image) => ({ image, size: "cover", position: "center" })),
];
const HERO_BG = {
  backgroundImage: HERO_LAYERS.map((l) => l.image).join(", "),
  backgroundSize: HERO_LAYERS.map((l) => l.size).join(", "),
  backgroundPosition: HERO_LAYERS.map((l) => l.position).join(", "),
  backgroundRepeat: "no-repeat",
};

/** Lớp phủ (v0.26): lớp tối đều toàn ảnh + lớp chuyển dần phía trên (chỗ slogan). */
const HERO_SCRIM = {
  backgroundImage:
    "linear-gradient(180deg, rgba(12,12,30,.35) 0%, rgba(12,12,30,.15) 45%, rgba(12,12,30,0) 65%), linear-gradient(rgba(12,12,30,.35), rgba(12,12,30,.35))",
};

/** Nút trên ảnh: viền focus trắng để thấy được trên ảnh tối. */
const HERO_BUTTON =
  "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-semibold focus-visible:outline-white md:min-h-11 md:px-5";

/** Mùa có ảnh Chung kết thật, mới trước, bắt đầu từ heroSeason() (tối đa 4). */
function heroSlides() {
  const top = heroSeason();
  const out: { n: number; src: string }[] = [];
  for (let n = top ?? 0; n >= 1 && out.length < MAX_SLIDES; n--) {
    const src = finalPhoto(n);
    if (src) out.push({ n, src });
  }
  return out;
}

function firstVisitInSession() {
  try {
    const first = sessionStorage.getItem(SESSION_KEY) !== "1";
    sessionStorage.setItem(SESSION_KEY, "1");
    return first;
  } catch {
    return true; // không đọc được sessionStorage: vẫn chạy, chỉ là không nhớ được
  }
}

/**
 * Khung dãy núi ở mép dưới ảnh (đường vẽ lấy từ bản mẫu v0.25). Lớp trước cùng tô đúng màu nền trang nên mép dưới
 * ảnh thành viền núi lượn sóng. Màu là token nên gán qua `style` (thuộc tính fill / stroke của SVG không nhận var()).
 */
function Mountains({ animate }: { animate: boolean }) {
  const fill = (token: string) => ({ fill: `var(--color-${token})` });
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 200"
      className={`pointer-events-none absolute -bottom-px left-0 z-[1] h-auto w-full ${animate ? "mtn-anim" : ""}`}
    >
      {/* lớp xa (mtn-1) + mặt khuất (mtn-1s) */}
      <g className="mtn-layer">
        <path
          d="M0,200 C50,186 120,128 180,108 Q250,86 320,106 C380,122 430,130 500,128 L640,128 C760,126 860,114 930,98 Q1010,70 1090,94 C1140,110 1175,150 1200,190 L1200,200 Z"
          style={fill("mtn-1")}
        />
        <path d="M250,96.5 Q285,96 320,106 C380,122 430,130 500,128 L420,200 L300,200 L270,140 Z" style={fill("mtn-1s")} />
        <path d="M1010,82.5 Q1050,82 1090,94 C1140,110 1175,150 1200,190 L1200,200 L1070,200 L1036,140 Z" style={fill("mtn-1s")} />
      </g>
      {/* núi chính (mtn-2) + mặt khuất (mtn-2s) */}
      <g className="mtn-layer">
        <path
          d="M0,200 C80,192 140,176 210,166 C290,154 350,140 420,128 C480,118 540,106 590,92 L690,60 Q740,40 790,58 L880,92 C930,106 980,116 1040,128 C1100,140 1160,160 1200,196 L1200,200 Z"
          style={fill("mtn-2")}
        />
        <path
          d="M740,49.5 Q765,49 790,58 L880,92 C930,106 980,116 1040,128 C1100,140 1160,160 1200,196 L1200,200 L820,200 L800,150 L776,100 Z"
          style={fill("mtn-2s")}
        />
      </g>
      {/* đường leo chấm chấm */}
      <path
        className="mtn-trail"
        d="M600,186 L706,164 L640,140 L716,116 L676,92 L734,70 L740,50"
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="0.5 8"
        style={{ stroke: "var(--color-oss)" }}
      />
      {/* lớp trước cùng = màu nền trang */}
      <g className="mtn-layer">
        <path
          d="M0,200 C70,196 130,178 210,174 C300,170 370,184 450,190 C520,194 580,195 660,195 L760,195 C860,195 940,176 1030,170 C1100,166 1160,180 1200,200 Z"
          style={fill("mist")}
        />
      </g>
      {/* cờ trên đỉnh */}
      <g className="mtn-flag">
        <line x1="740" y1="49" x2="740" y2="22" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
        <polygon points="740,22 760,27.5 740,33" fill="#D9A93A" />
      </g>
    </svg>
  );
}

/**
 * Ảnh lớn trang chủ (v0.25): ảnh Chung kết của tối đa 4 mùa gần nhất chuyển dần mỗi 6 giây (mờ chéo 900ms),
 * slogan căn trái góc trên, 2 nút + nút nhỏ "Tìm hiểu", chấm chọn ảnh và nút tạm dừng góc trên phải, khung dãy núi ở đáy.
 * Dừng tự chuyển khi rê chuột / focus trong ảnh / tab ẩn / bấm tạm dừng. Giảm chuyển động: không tự chuyển, đổi tức thì.
 */
export default function HomeHero() {
  const [slides] = useState(heroSlides);
  const n = slides.length;
  const latest = latestFinalSeason()?.season;
  const sloganLines = heroSloganLines();
  const longSlogan = isLongSlogan(sloganLines);
  const fallbackImage = n === 0 && hasImage(site.images.heroMain) ? site.images.heroMain : undefined;

  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set(n > 1 ? [0, 1] : [0]));
  const [reduced] = useState(prefersReducedMotion);
  const [animateMountains] = useState(() => !prefersReducedMotion() && firstVisitInSession());
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const { bind, tooltip } = useChartTooltip();

  const running = n > 1 && !reduced && !paused && !hovering && !focusWithin && !docHidden;

  useEffect(() => {
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % n), AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [running, index, n]);

  // Ảnh đang hiện và ảnh kế tiếp được tải trước khi tới lượt
  useEffect(() => {
    if (n < 2) return;
    setLoaded((prev) => {
      const next = (index + 1) % n;
      if (prev.has(index) && prev.has(next)) return prev;
      return new Set([...prev, index, next]);
    });
  }, [index, n]);

  function onBlur(e: FocusEvent) {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
  }

  return (
    <div
      className="hero-frame relative isolate flex flex-col overflow-hidden rounded-[24px]"
      style={n === 0 ? HERO_BG : undefined}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={onBlur}
    >
      {slides.map((s, i) =>
        loaded.has(i) ? (
          <FitImg
            key={s.n}
            path={s.src}
            // Ảnh đầu là nội dung chính (LCP): tải ngay, ưu tiên cao; ảnh sau chỉ gắn khi sắp tới lượt
            fetchPriority={i === 0 ? "high" : undefined}
            alt={i === index ? `Chung kết Olympia Sóc Sơn mùa ${s.n}` : ""}
            aria-hidden={i === index ? undefined : true}
            className={`hero-slide absolute inset-0 size-full object-cover ${i === index ? "opacity-100" : "opacity-0"}`}
            style={{ filter: "saturate(0.85)", objectPosition: imageFocus(s.src) }}
          />
        ) : null,
      )}
      {fallbackImage && (
        <FitImg
          path={fallbackImage}
          fetchPriority="high"
          alt={site.images.heroCaption}
          className="absolute inset-0 size-full object-cover"
          style={{ filter: "saturate(0.85)", objectPosition: imageFocus(fallbackImage) }}
        />
      )}
      <div className="absolute inset-0" style={HERO_SCRIM} aria-hidden />

      <Mountains animate={animateMountains} />

      {/* Chữ: nằm trong luồng nên nội dung dài thì khung cao thêm */}
      <div className="hero-text relative z-10">
        <h1 className={`hero-slogan hero-slogan-text ${longSlogan ? "is-long" : "is-short"}`}>
          {/* Trình đọc màn hình đọc liền một câu */}
          <span className="sr-only">
            {site.name}: {sloganLines.join(" ")}
          </span>
          {/* Từ md mỗi phần " / " đúng một dòng; nhỏ hơn thì tự xuống dòng */}
          <span aria-hidden>
            {sloganLines.map((line, i) => (
              <span key={i} className="block text-balance md:whitespace-nowrap">
                {i === 0 && "“"}
                {line}
                {i === sloganLines.length - 1 && "”"}
              </span>
            ))}
          </span>
        </h1>
        <div className="mt-[18px] flex flex-wrap gap-2.5">
          {latest && (
            <>
              <Link to={seasonPath(latest)} className={`${HERO_BUTTON} on-light border-white bg-white text-ink hover:bg-oss-soft`}>
                Xem kết quả mùa {latest}
              </Link>
              <Link to="/wiki/thi-sinh" className={`${HERO_BUTTON} border-white bg-black/30 text-white hover:bg-black/50`}>
                Tra cứu thí sinh
              </Link>
            </>
          )}
        </div>
        {/* Ngoại lệ có chủ đích của quy tắc "không icon trong nút" (v0.25) */}
        <Link
          to="/ve-chung-toi"
          className="mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/[0.32] bg-white/[0.14] px-3 text-sm text-white hover:bg-white/25 focus-visible:outline-white"
        >
          <PiInfo className="size-4 shrink-0" aria-hidden />
          Tìm hiểu về Olympia Sóc Sơn
        </Link>
      </div>

      {/* Điều khiển góc trên phải */}
      {n > 1 && (
        <div role="group" aria-label="Chọn ảnh" className="absolute top-4 right-4 z-20 flex items-center gap-1 md:top-[18px] md:right-[18px]">
          {slides.map((s, i) => {
            // bind() có onClick riêng (mở hộp nổi khi chạm): gọi cả hai
            const tip = bind({ title: `Chung kết mùa ${s.n}`, lines: [] }) as { onClick: (e: MouseEvent<HTMLButtonElement>) => void };
            return (
            <button
              key={s.n}
              type="button"
              aria-label={`Chung kết mùa ${s.n}`}
              aria-pressed={i === index}
              {...tip}
              onClick={(e) => {
                setIndex(i);
                tip.onClick(e);
              }}
              className="grid h-8 place-items-center rounded-full px-1 focus-visible:outline-white"
            >
              <span
                aria-hidden
                className={`block h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                  i === index ? "w-[26px] bg-white" : "w-2 bg-white/45 hover:bg-white/70"
                }`}
              />
            </button>
            );
          })}
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Tiếp tục tự chuyển ảnh" : "Tạm dừng tự chuyển ảnh"}
              className="ml-1 grid size-8 place-items-center rounded-full border border-white/40 bg-black/35 text-white hover:bg-black/55 focus-visible:outline-white"
            >
              {paused ? <PiPlay className="size-3.5" aria-hidden /> : <PiPause className="size-3.5" aria-hidden />}
            </button>
          )}
          {tooltip}
        </div>
      )}
    </div>
  );
}
