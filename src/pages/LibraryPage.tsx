import type { ReactNode } from "react";
import { Link } from "react-router";
import { PiCamera, PiFacebookLogoBold, PiTrophy } from "react-icons/pi";
import EventCover from "../components/EventCover";
import IconLabel from "../components/IconLabel";
import SeasonCard from "../components/SeasonCard";
import { eventImage, eventLibraryCount, eventLibraryPath, eventTimeLabel, events, libraryCount, libraryPath, seasons, site } from "../lib/data";
import { formatSchoolYear } from "../lib/format";
import { usePageTitle } from "../lib/hooks";
import type { SiteEvent } from "../types";

function StatPill({ value, label }: { value: number; label: string }) {
  return (
    <span className="stat-pill">
      <strong className="font-display text-[17px] font-bold text-ink tabular-nums">{value}</strong>
      <span>{label}</span>
    </span>
  );
}

/** Viên số ảnh ở góc phải dưới ô (icon máy ảnh + "n ảnh"), hoặc "Chưa có ảnh". */
function PhotoCount({ count }: { count: number }) {
  if (count === 0) return <>Chưa có ảnh</>;
  return (
    <span className="inline-flex items-center gap-[5px]">
      <PiCamera className="size-3.5" aria-hidden />
      {`${count} ảnh`}
    </span>
  );
}

function SectionTitle({ id, icon, children }: { id: string; icon: typeof PiTrophy; children: ReactNode }) {
  return (
    <h2 id={id} className="board-h2">
      <IconLabel icon={icon} iconClass="size-7 text-oss">
        {children}
      </IconLabel>
    </h2>
  );
}

/** Ô sự kiện: bìa vuông + viên số ảnh, dưới là tên và ngày. Có ảnh thì cả ô là link; chưa có thì mờ, không phải link. */
function EventTile({ event }: { event: SiteEvent }) {
  const count = eventLibraryCount(event.id);
  const time = eventTimeLabel(event);
  const body = (
    <>
      <span className="lib-cover">
        <EventCover type={event.type} index={event.stt} src={eventImage(event.id)} square />
        <span aria-hidden className="season-card-pills justify-end!">
          <span className="season-card-year">
            <PhotoCount count={count} />
          </span>
        </span>
      </span>
      <span className="lib-event-name">{event.name}</span>
      <span className="lib-event-date">{time}</span>
    </>
  );
  if (count === 0) {
    return (
      <div className="lib-event is-disabled" aria-label={`${event.name}, ${time}, chưa có ảnh`} role="group">
        {body}
      </div>
    );
  }
  return (
    <Link to={eventLibraryPath(event.id)} aria-label={`Thư viện ảnh ${event.name}, ${time}, ${count} ảnh`} className="lib-event">
      {body}
    </Link>
  );
}

/** Thư viện (v0.30): đầu trang cỡ lớn + 3 viên số, lưới ô mùa (cùng kiểu thẻ mùa), lưới ô sự kiện, khối fanpage. */
export default function LibraryPage() {
  usePageTitle("Thư viện · Olympia Sóc Sơn");
  const totalPhotos = seasons.reduce((n, s) => n + libraryCount(s.season), 0) + events.reduce((n, e) => n + eventLibraryCount(e.id), 0);

  return (
    <>
      <header className="mx-auto max-w-6xl px-5 pt-12 md:pt-16">
        <h1 className="osspedia-h1 text-ink">Thư viện</h1>
        {/* Chỉ xuống dòng giữa 2 cụm */}
        <p className="mt-5 text-[18px] leading-[1.6] text-ink-soft">
          <span className="inline-block">Ảnh qua các mùa Olympia Sóc Sơn</span> <span className="inline-block">và các sự kiện khác.</span>
        </p>
        <p className="mt-7 flex flex-wrap gap-2">
          <StatPill value={seasons.length} label="mùa" />
          <StatPill value={events.length} label="sự kiện" />
          <StatPill value={totalPhotos} label="ảnh" />
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
        <section aria-labelledby="lib-mua" className="mt-[52px]">
          <SectionTitle id="lib-mua" icon={PiTrophy}>Các mùa Olympia Sóc Sơn</SectionTitle>
          <ul className="season-grid mt-5">
            {seasons.map((s) => {
              const count = libraryCount(s.season);
              const year = formatSchoolYear(s.schoolYear);
              return (
                <li key={s.season}>
                  <SeasonCard
                    season={s}
                    to={libraryPath(s.season)}
                    disabled={count === 0}
                    ariaLabel={
                      count ? `Thư viện ảnh mùa ${s.season}, năm học ${year}, ${count} ảnh` : `Mùa ${s.season}, năm học ${year}, chưa có ảnh`
                    }
                    right={<PhotoCount count={count} />}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="lib-su-kien" className="mt-16">
          <SectionTitle id="lib-su-kien" icon={PiCamera}>Các sự kiện khác</SectionTitle>
          <ul className="season-grid mt-5">
            {events.map((e) => (
              <li key={e.id}>
                <EventTile event={e} />
              </li>
            ))}
          </ul>
        </section>

        <div className="lib-fanpage">
          <p className="flex items-center gap-3.5 text-[16px] font-semibold text-ink">
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--fb-blue)] text-white">
              <PiFacebookLogoBold className="size-[22px]" />
            </span>
            Xem thêm ảnh và video trên fanpage Olympia Sóc Sơn
          </p>
          <a href={site.facebook} target="_blank" rel="noreferrer" className="lib-fanpage-btn">
            Mở fanpage
          </a>
        </div>
      </div>
    </>
  );
}
