import type { ReactNode } from "react";
import Markdown from "react-markdown";
import { Link, useParams } from "react-router";
import { PiImages } from "react-icons/pi";
import { HostLine, InfoCard } from "../../components/CompetitionSections";
import DocSections, { docNavItems } from "../../components/DocSections";
import EventCover from "../../components/EventCover";
import MatchCard, { ZoomPhoto } from "../../components/MatchCard";
import PageHeader from "../../components/PageHeader";
import PageSwitcher, { type SwitchTile } from "../../components/PageSwitcher";
import PersonLink from "../../components/PersonLink";
import PersonPhoto from "../../components/PersonPhoto";
import ScrollTable from "../../components/ScrollTable";
import SectionHead from "../../components/SectionHead";
import SectionNav from "../../components/SectionNav";
import WinnerBand from "../../components/WinnerBand";
import NotFound from "../NotFound";
import {
  EVENT_RESULT_LABEL,
  EVENT_ROLE_LABEL,
  EVENT_TYPE_LABEL,
  docChampions,
  eventAwardPhoto,
  eventDateLabel,
  eventImage,
  eventLibraryCount,
  eventLibraryPath,
  eventNeighbors,
  eventParticipantPhoto,
  eventPath,
  eventResultMedal,
  eventTimeLabel,
  events,
  getDoc,
  getEvent,
  getPerson,
  getSchool,
  personPath,
} from "../../lib/data";
import { formatSchoolYear } from "../../lib/format";
import { MEDAL_SWATCH } from "../../lib/medal";
import type { EventParticipant, SiteEvent } from "../../types";
import { usePageTitle } from "../../lib/hooks";

const pillLink = "rounded-full border border-line-2 bg-surface/80 px-3.5 py-1.5 font-semibold text-oss hover:border-oss";

/** Tên người chơi: link hồ sơ nếu có hồ sơ OSSPEDIA, còn lại là chữ thường. */
function ParticipantName({ p, className = "" }: { p: EventParticipant; className?: string }) {
  return p.person && getPerson(p.person) ? <PersonLink id={p.person} className={className} /> : <span className={className}>{p.name}</span>;
}

function schoolOf(p: EventParticipant) {
  return (p.school ? getSchool(p.school)?.name : undefined) ?? p.schoolName ?? "";
}

/** "lớp - trường" (bỏ phần trống) */
function classSchool(p: EventParticipant) {
  return [p.class, schoolOf(p)].filter(Boolean).join(" - ");
}

/** "Ngày 01/03/2026" hoặc "Ngày 19/05/2024 – 25/05/2024"; undefined nếu chưa có ngày. */
function dayText(e: SiteEvent) {
  const d = eventDateLabel(e);
  return d ? `Ngày ${d}` : undefined;
}

/** Nút chuyển sự kiện trên đầu trang. */
function EventNav({ id }: { id: string }) {
  const { prev, next } = eventNeighbors(id);
  return (
    <nav aria-label="Chuyển sự kiện" className="flex items-center gap-2 text-sm">
      {prev && (
        <Link to={eventPath(prev.id)} className={pillLink}>
          ‹ Sự kiện trước
        </Link>
      )}
      {next && (
        <Link to={eventPath(next.id)} className={pillLink}>
          Sự kiện sau ›
        </Link>
      )}
    </nav>
  );
}

/** Ô "Tất cả sự kiện khác": "{n} sự kiện từ năm {năm}" (tự tính). */
function allEventsTile(kicker: string, arrow?: "prev"): SwitchTile {
  return {
    to: "/wiki/su-kien",
    kicker,
    title: "Tất cả sự kiện khác",
    sub: `${events.length} sự kiện từ năm ${Math.min(...events.map((e) => e.year))}`,
    arrow,
  };
}

/** Ô chuyển sự kiện cuối trang (v0.26). */
function EventSwitcher({ id }: { id: string }) {
  const { prev, next } = eventNeighbors(id);
  const tile = (e: SiteEvent, kicker: string, arrow: "prev" | "next"): SwitchTile => ({
    to: eventPath(e.id),
    kicker,
    title: e.name,
    cover: <EventCover type={e.type} index={e.stt} src={eventImage(e.id)} square />,
    arrow,
  });
  return (
    <PageSwitcher
      label="Chuyển sự kiện"
      left={prev ? tile(prev, "Sự kiện trước", "prev") : allEventsTile("Đây là sự kiện đầu tiên", "prev")}
      right={next ? tile(next, "Sự kiện sau", "next") : allEventsTile("Đây là sự kiện mới nhất")}
    />
  );
}

/** Chú thích màu (nút ⓘ): Giải Nhất / Nhì / Ba. */
function ResultLegendBody() {
  const legend = [
    { medal: "gold", label: EVENT_RESULT_LABEL["giai-nhat"] },
    { medal: "silver", label: EVENT_RESULT_LABEL["giai-nhi"] },
    { medal: "bronze", label: EVENT_RESULT_LABEL["giai-ba"] },
  ] as const;
  return (
    <>
      <ul className="chart-legend flex-col gap-2">
        {legend.map((it) => (
          <li key={it.medal} className="legend-item gap-2">
            <span className="legend-swatch size-4 rounded-sm" style={MEDAL_SWATCH[it.medal]} aria-hidden />
            {it.label}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-soft">Thứ tự theo vị trí đứng của thí sinh trong trận.</p>
    </>
  );
}
const resultLegend = { label: "Chú thích bảng kết quả", body: <ResultLegendBody /> };

/**
 * Danh sách người chơi một trận (thứ tự đứng trên sân khấu), mỗi người một hàng bo 14px:
 * Giải Nhất / Nhì / Ba tô `--fill-*` (`.medal-row`); còn lại nền `surface-2`. Dòng phụ "**Kết quả** · lớp - trường".
 */
function ParticipantList({ event, list }: { event: SiteEvent; list: EventParticipant[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {list.map((p) => {
        const medal = eventResultMedal(p.result) ?? undefined;
        const sub = classSchool(p);
        return (
          <li
            key={p.name}
            className={`flex flex-1 items-center gap-3 rounded-[14px] border px-3.5 py-2.5 ${medal ? "medal-row on-light" : "border-line bg-surface-2 text-ink"}`}
            data-medal={medal}
            style={medal ? { borderColor: `var(--fill-${medal}-line)` } : undefined}
          >
            <PersonPhoto
              decorative
              src={eventParticipantPhoto(event, p)}
              seed={p.person ?? p.name}
              name={p.name}
              className="size-10 shrink-0 rounded-full ring-2 ring-white"
            />
            <span className="min-w-0">
              <ParticipantName p={p} className="block font-semibold" />
              <span className="block text-[13px]">
                {p.result && <strong className="font-bold">{EVENT_RESULT_LABEL[p.result]}</strong>}
                {p.result && sub && " · "}
                <span className={medal ? "" : "text-ink-muted"}>{sub}</span>
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** "xep-hang": nhiều trận → lưới ô (tối đa 3 cột từ 1000px); 1 trận → `h2` là tên trận, danh sách | ảnh trao giải. */
function RankingSection({ event, award }: { event: SiteEvent; award?: { src: string; caption: string } }) {
  const list = event.matches ?? [];
  if (!list.length) return null;
  if (list.length === 1) {
    return (
      <section id="ket-qua" className="section-anchor">
        <SectionHead title={list[0].title} legend={resultLegend} date={dayText(event)} />
        <div className="mt-5">
          <MatchCard photo={award} layout="award">
            <ParticipantList event={event} list={list[0].participants} />
          </MatchCard>
        </div>
      </section>
    );
  }
  return (
    <section id="ket-qua" className="section-anchor">
      <SectionHead title="Các trận giao hữu" legend={resultLegend} date={dayText(event)} />
      <div className={`mt-5 grid gap-5 ${list.length === 2 ? "min-[1000px]:grid-cols-2" : "min-[1000px]:grid-cols-3"}`}>
        {list.map((m) => (
          <section key={m.title} className="rounded-[20px] border border-line bg-surface p-5">
            <h3 className="mb-4 font-display text-[22px] leading-tight font-bold text-ink">{m.title}</h3>
            <ParticipantList event={event} list={m.participants} />
          </section>
        ))}
      </div>
    </section>
  );
}

/** "doi": bảng Đội | Kết quả (thứ tự trong file, hàng tô theo kết quả), ảnh trao giải bên phải; không hiện thành viên. */
function TeamsSection({ event, award }: { event: SiteEvent; award?: { src: string; caption: string } }) {
  const list = event.teams ?? [];
  if (!list.length) return null;
  return (
    <section id="ket-qua" className="section-anchor">
      <SectionHead title={event.sectionTitle ?? "Kết quả"} legend={resultLegend} date={dayText(event)} />
      <div className="mt-5">
        <MatchCard photo={award} layout="award">
          <ScrollTable className="flex flex-col [&>div]:flex-1">
            <table className="card-table is-medal h-full">
              <thead>
                <tr>
                  <th scope="col">Đội</th>
                  <th scope="col" className="text-right">
                    Kết quả
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((t) => {
                  const medal = eventResultMedal(t.result) ?? undefined;
                  return (
                    <tr key={t.name} className={medal ? "medal-row on-light" : undefined} data-medal={medal} data-tone={medal ? "medal" : undefined}>
                      <td className="py-3 font-semibold">{t.name}</td>
                      <td className="py-3 text-right font-bold whitespace-nowrap">{EVENT_RESULT_LABEL[t.result]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ScrollTable>
        </MatchCard>
      </div>
    </section>
  );
}

/** Ảnh trao giải đứng riêng (sự kiện không có phần riêng, hoặc dưới lưới người chơi): trong ô, rộng tối đa 760px, căn giữa. */
function AwardBox({ award }: { award: { src: string; caption: string } }) {
  return (
    <div className="mx-auto max-w-[760px] rounded-[20px] border border-line bg-surface p-3">
      <ZoomPhoto src={award.src} caption={award.caption} className="aspect-[3/2]" />
    </div>
  );
}

/** "nguoi-choi" (v0.27): thẻ ngang, lưới 2 cột (điện thoại 1 cột): ảnh vuông 120px | tên, lớp - trường, kết quả, ghi chú; ảnh trao giải dưới lưới. */
function PlayersSection({ event, award }: { event: SiteEvent; award?: { src: string; caption: string } }) {
  const list = event.participants ?? [];
  return (
    <section id="ket-qua" className="section-anchor">
      <SectionHead title={event.sectionTitle ?? "Người chơi"} date={dayText(event)} />
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:gap-5">
        {list.map((p) => (
          <li key={p.name} className="flex items-center gap-4 rounded-[20px] border border-line bg-surface p-3">
            <PersonPhoto src={eventParticipantPhoto(event, p)} seed={p.person ?? p.name} name={p.name} className="size-[120px] shrink-0 rounded-[14px]" />
            <div className="min-w-0">
              <ParticipantName p={p} className="font-semibold text-oss" />
              {classSchool(p) && <p className="mt-0.5 text-[13px] text-ink-muted">{classSchool(p)}</p>}
              {p.result && <p className="mt-1 text-sm font-bold text-ink">{EVENT_RESULT_LABEL[p.result]}</p>}
              {p.note && <p className="mt-0.5 text-sm text-ink-soft">{p.note}</p>}
            </div>
          </li>
        ))}
      </ul>
      {award && (
        <div className="mt-5">
          <AwardBox award={award} />
        </div>
      )}
    </section>
  );
}

/** Người thắng của sự kiện thường (`winner`): tìm dòng tham gia để lấy lớp, trường, ảnh tại sự kiện. */
function winnerBand(event: SiteEvent) {
  const w = event.winner;
  if (!w) return undefined;
  const pool = [...(event.matches ?? []).flatMap((m) => m.participants), ...(event.participants ?? [])];
  const entry = pool.find((p) => (w.person ? p.person === w.person : p.name === w.name));
  const sub = entry && classSchool(entry);
  return (
    <WinnerBand
      label={w.label}
      name={w.name}
      detail={sub ? (entry?.class ? `Lớp ${entry.class} · ${schoolOf(entry)}` : sub) : undefined}
      to={w.person && getPerson(w.person) ? personPath(w.person) : undefined}
      photo={eventParticipantPhoto(event, entry ?? { name: w.name, person: w.person })}
      seed={w.person ?? w.name}
    />
  );
}

export default function EventDetail() {
  const { id } = useParams();
  const event = getEvent(id);
  usePageTitle(event && `${event.name} · OSSPEDIA`);
  if (!event) return <NotFound />;

  const photos = eventLibraryCount(event.id);
  const doc = getDoc(event);
  const award = eventAwardPhoto(event);

  // Dải người thắng: sự kiện dạng mùa thi lấy Quán quân từ Chung kết; còn lại là `winner` trong events.json
  const band =
    event.format === "mua-thi"
      ? docChampions(event).map((c) => (
          <WinnerBand
            key={c.name}
            label="Quán quân"
            name={c.name}
            detail={`Lớp ${c.class} · ${getSchool(c.school)?.name ?? c.school}`}
            to={c.ossPerson && getPerson(c.ossPerson) ? personPath(c.ossPerson) : undefined}
            photo={eventParticipantPhoto(event, c)}
            seed={c.ossPerson ?? c.name}
          />
        ))
      : winnerBand(event);

  // Khung thông tin: dòng nào không có dữ liệu thì ẩn
  const time = eventDateLabel(event);
  const rows: { label: string; value: ReactNode }[] = [
    ...(event.aka ? [{ label: "Tên khác", value: event.aka }] : []),
    { label: "Loại", value: EVENT_TYPE_LABEL[event.type] },
    ...(event.occasion ? [{ label: "Sự kiện", value: event.occasion }] : []),
    ...(event.schoolYear ? [{ label: "Năm học", value: formatSchoolYear(event.schoolYear) }] : []),
    ...(time ? [{ label: "Thời gian", value: <span className="tabular-nums">{time}</span> }] : []),
    ...(event.scope ? [{ label: "Phạm vi", value: event.scope }] : []),
    ...(event.organizer ? [{ label: "Đơn vị tổ chức", value: event.organizer }] : []),
    ...(event.role ? [{ label: "Vai trò của OSS", value: EVENT_ROLE_LABEL[event.role] }] : []),
    ...(event.hosts?.length
      ? [
          {
            label: "Dẫn chương trình",
            value: (
              <ul className="space-y-1">
                {event.hosts.map((h) => (
                  <li key={h}>
                    <HostLine text={h} />
                  </li>
                ))}
              </ul>
            ),
          },
        ]
      : []),
  ];

  // Thanh mục lục: chỉ hiện khi đủ 3 mục (hiện chỉ DOC3, DOC4)
  const navItems = doc ? docNavItems(doc) : [{ id: "tong-quan", label: "Tổng quan" }];
  const description = [eventTimeLabel(event), time && `Ngày ${time}`].filter(Boolean).join(" · ");

  return (
    <>
      <PageHeader
        breadcrumb={[
          { to: "/wiki", label: "OSSPEDIA" },
          { to: "/wiki/su-kien", label: "Sự kiện khác" },
          { label: event.name },
        ]}
        title={event.name}
        titleSize="lg"
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center rounded-full bg-oss-soft px-3 py-0.5 text-sm font-semibold text-oss">{EVENT_TYPE_LABEL[event.type]}</span>
            <span>{description}</span>
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {photos > 0 && (
              <Link
                to={eventLibraryPath(event.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-2 bg-surface/80 px-3.5 py-1.5 text-sm font-semibold text-oss hover:border-oss"
              >
                <PiImages className="size-4" aria-hidden />
                Thư viện ảnh ({photos})
              </Link>
            )}
            <EventNav id={event.id} />
          </div>
        }
        backdrop={eventImage(event.id)}
      />
      <SectionNav items={navItems} />
      <article className="mx-auto flex max-w-6xl flex-col gap-12 px-5 pt-8 pb-12 md:gap-16 md:pt-10 md:pb-16">
        <section id="tong-quan" aria-label="Tổng quan" className="section-anchor grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_360px] md:gap-10">
          <div className="text-pretty-p min-w-0 space-y-4 text-[17px] leading-[1.75]">
            {event.intro ? <Markdown>{event.intro}</Markdown> : <p className="text-ink-soft">Thông tin về sự kiện đang được cập nhật.</p>}
          </div>
          <InfoCard band={Array.isArray(band) ? (band.length ? band : undefined) : band} rows={rows} />
        </section>

        {event.format === "xep-hang" && <RankingSection event={event} award={event.matches?.length === 1 ? award : undefined} />}
        {event.format === "doi" && <TeamsSection event={event} award={award} />}
        {event.format === "nguoi-choi" && <PlayersSection event={event} award={award} />}
        {event.format === "mua-thi" && doc && <DocSections event={event} doc={doc} award={award} />}

        {/* Không có phần riêng (hoặc nhiều trận giao hữu): ảnh trao giải trong ô sau Tổng quan */}
        {(event.format === null || (event.format === "xep-hang" && (event.matches?.length ?? 0) !== 1)) && award && <AwardBox award={award} />}

        <EventSwitcher id={event.id} />
      </article>
    </>
  );
}
