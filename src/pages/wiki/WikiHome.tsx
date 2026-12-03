import type { ReactNode } from "react";
import { Link } from "react-router";
import type { IconType } from "react-icons";
import { PiCalendarBlank, PiConfetti, PiGraduationCap, PiUsersThree } from "react-icons/pi";
import SchoolBadge from "../../components/SchoolBadge";
import SearchTrigger from "../../components/SearchTrigger";
import { events, people, schoolPath, schools, seasonPath, seasons } from "../../lib/data";
import { yearOf } from "../../lib/format";
import { usePageTitle } from "../../lib/hooks";

/**
 * Một ô lớn (v0.28): hàng trên là `h2` (link phủ cả ô bằng `::after`) + dòng số, vòng icon bên phải;
 * `children` (ô tròn mùa / trường) là link riêng nằm trên lớp `::after`.
 */
function Tile({ to, icon: Icon, title, figure, children }: { to: string; icon: IconType; title: string; figure: string; children?: ReactNode }) {
  return (
    <div className="wiki-tile">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="wiki-tile-h2">
            <Link to={to} className="wiki-tile-link">
              {title}
            </Link>
          </h2>
          <p className="mt-1.5 text-[15px] font-semibold text-ink-muted tabular-nums">{figure}</p>
        </div>
        <span aria-hidden className="wiki-tile-icon">
          <Icon className="size-[26px]" />
        </span>
      </div>
      {children}
    </div>
  );
}

/** Tên trường bỏ "THPT " ("Sóc Sơn"). */
const shortSchool = (name: string) => name.replace(/^THPT\s+/, "");

export default function WikiHome() {
  usePageTitle("OSSPEDIA · Olympia Sóc Sơn");
  const seasonYears = `${yearOf(seasons[0].startDate)}–${yearOf(seasons[seasons.length - 1].startDate)}`;
  const eventYears = events.map((e) => e.year);
  const eventSpan = `${Math.min(...eventYears)}–${Math.max(...eventYears)}`;

  return (
    <>
      <header className="mx-auto max-w-6xl px-5 pt-12 pb-8 md:pt-16 md:pb-10">
        <h1 className="osspedia-h1 text-ink">OSSPEDIA</h1>
        {/* Chỉ xuống dòng giữa 3 cụm */}
        <p className="mt-5 max-w-[780px] text-[18px] leading-[1.6] text-ink-soft">
          <span className="inline-block">Bách khoa thư về Olympia Sóc Sơn:</span>{" "}
          <span className="inline-block">các mùa giải, thí sinh, trường, sự kiện</span>{" "}
          <span className="inline-block">và thành tích tại Đường lên đỉnh Olympia.</span>
        </p>
      </header>
      <section className="mx-auto max-w-6xl px-5 pb-12 md:pb-16">
        <SearchTrigger size="lg" label="Tìm thí sinh, mùa giải, trường, sự kiện…" />
        <p className="mt-3 pl-[22px] text-sm text-ink-muted">Gõ không dấu cũng được, ví dụ “tra my” hay “mua 7”.</p>

        <div className="wiki-tiles">
          <Tile to="/wiki/cuoc-thi" icon={PiCalendarBlank} title="Mùa giải" figure={`${seasons.length} mùa · ${seasonYears}`}>
            <ul className="wiki-season-dots">
              {seasons.map((s) => (
                <li key={s.season}>
                  <Link to={seasonPath(s.season)} aria-label={`Mùa ${s.season}`} className="wiki-season-dot">
                    {s.season}
                  </Link>
                </li>
              ))}
            </ul>
          </Tile>
          <Tile to="/wiki/truong" icon={PiGraduationCap} title="Trường" figure={`${schools.length} trường`}>
            <ul className="wiki-school-dots">
              {schools.map((s) => (
                <li key={s.id}>
                  <Link to={schoolPath(s.id)} aria-label={s.name} className="wiki-school-dot">
                    <SchoolBadge school={s} className="aspect-square w-full max-w-[60px]" textClass="text-base" />
                    <span aria-hidden className="wiki-school-name">
                      {shortSchool(s.name)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Tile>
          <Tile to="/wiki/thi-sinh" icon={PiUsersThree} title="Thí sinh" figure={`${people.length} thí sinh`} />
          <Tile to="/wiki/su-kien" icon={PiConfetti} title="Sự kiện khác" figure={`${events.length} sự kiện · ${eventSpan}`} />
        </div>
      </section>
    </>
  );
}
