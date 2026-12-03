import type { ComponentType, CSSProperties, ReactNode } from "react";
import { PiTelevisionSimpleBold, PiTrophyBold, PiUsersThreeBold } from "react-icons/pi";
import { TbLaurelWreath, TbPodium } from "react-icons/tb";
import CubeMark from "../../components/CubeMark";
import Logo from "../../components/Logo";
import Photo from "../../components/Photo";
import CountUp from "../../components/CountUp";
import Timeline from "../../components/Timeline";
import { site, statGroups, timeline } from "../../lib/data";
import { formatDate } from "../../lib/format";

import type { Stat } from "../../types";

const STAT_ICONS: Record<Stat["icon"], ComponentType<{ className?: string }>> = {
  trophy: PiTrophyBold,
  people: PiUsersThreeBold,
  podium: TbPodium,
  laurel: TbLaurelWreath,
  tv: PiTelevisionSimpleBold,
};

/** Tiêu đề mục của trang Giới thiệu (v0.30): căn giữa, khối lập phương phía trên, chữ tô chuyển màu. */
function AboutHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center">
      <CubeMark className="mb-3.5 h-[29px] w-[26px]" />
      <h2 id={id} className="about-h2">
        {children}
      </h2>
    </div>
  );
}

/** "Tri thức ở đâu, chúng tôi vươn cao tới đó" → 2 dòng, chỉ xuống dòng sau dấu phẩy đầu tiên. */
function sloganLines(text: string) {
  const i = text.indexOf(",");
  return i < 0 ? [text] : [text.slice(0, i + 1), text.slice(i + 1).trim()];
}

function Figure({ src, caption }: { src: string; caption: string }) {
  return (
    <figure className="min-w-0">
      <Photo src={src} alt={caption} className="aspect-[4/3] w-full rounded-[18px]" />
      <figcaption className="mt-2 text-[13.5px] text-ink-muted">{caption}</figcaption>
    </figure>
  );
}

export default function IntroPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
      {/* ===== Giới thiệu ===== */}
      <section aria-label="Giới thiệu" className="about-intro">
        <div className="about-brand">
          <Logo className="w-[168px]" />
          {/* Chữ đi kèm logo (giữ in hoa như wordmark), không phải tiêu đề trang */}
          <p className="pt-[0.12em] text-xl leading-[1.4] font-bold tracking-[0.16em] uppercase">
            <span className="bg-gradient-to-r from-cube-blue via-[#a07cf0] to-cube-pink bg-clip-text text-transparent">{site.name}</span>
          </p>
          {/* Chỉ xuống dòng sau dấu phẩy: mỗi dòng không ngắt; cỡ chữ 25px, khung hẹp (điện thoại) thì nhỏ lại theo bề ngang thẻ */}
          <p className="about-slogan font-bold">
            {sloganLines(site.slogan).map((line) => (
              <span key={line} className="block whitespace-nowrap">
                {line}
              </span>
            ))}
          </p>
          <p className="text-[14px] text-[var(--about-brand-muted)] tabular-nums">Thành lập {formatDate(site.foundedDate)}</p>
        </div>

        <div className="flex flex-col justify-center gap-[18px]">
          {site.intro.map((p) => (
            <p key={p.slice(0, 24)} className="text-pretty text-[17px] leading-[1.75] text-ink">
              {p}
            </p>
          ))}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            <Figure src={site.images.aboutTop} caption="Tập thể Olympia Sóc Sơn" />
            <Figure src={site.images.aboutBottom} caption="Các thành viên Olympia Sóc Sơn" />
          </div>
        </div>
      </section>

      {/* ===== Những con số ấn tượng ===== */}
      <section aria-labelledby="con-so" className="about-sec">
        <AboutHeading id="con-so">Những con số ấn tượng</AboutHeading>
        <div className="about-stats">
          {statGroups().map((g) => (
            <section key={g.id} aria-labelledby={`stat-group-${g.id}`} className="about-stat-box">
              <h3 id={`stat-group-${g.id}`} className="text-[14px] font-[650] text-balance text-ink-muted">
                {g.label}
              </h3>
              <ul className="about-stat-list" style={{ "--n": g.stats.length } as CSSProperties}>
                {g.stats.map((s) => {
                  const Icon = STAT_ICONS[s.icon];
                  return (
                    <li key={s.key} className="flex flex-col items-center gap-1 text-center">
                      <span className="mb-2 grid size-11 place-items-center rounded-full bg-oss-soft text-oss">
                        <Icon className="size-6" aria-hidden />
                      </span>
                      <CountUp value={s.value} className="about-stat-num font-display" />
                      <span className="text-[14.5px] text-ink-soft">{s.label}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>

      {/* ===== Những cột mốc đáng nhớ ===== */}
      <section aria-labelledby="cot-moc" className="about-sec">
        <AboutHeading id="cot-moc">Những cột mốc đáng nhớ</AboutHeading>
        <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
          <li className="about-legend">
            <span className="size-2.5 rounded-full bg-oss" aria-hidden /> Olympia Sóc Sơn
          </li>
          <li className="about-legend">
            <span className="size-2.5 rounded-full bg-cube-pink" aria-hidden /> Đường lên đỉnh Olympia
          </li>
        </ul>
        <div className="mt-9">
          <Timeline items={timeline} />
        </div>
      </section>
    </div>
  );
}
