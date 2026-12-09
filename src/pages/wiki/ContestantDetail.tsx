import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { PiCaretDown } from "react-icons/pi";
import Breadcrumb from "../../components/Breadcrumb";
import ChartLegend from "../../components/ChartLegend";
import { ScoreHeads, TiebreakNote } from "../../components/MatchTable";
import PersonLink from "../../components/PersonLink";
import ProfileTimeline from "../../components/ProfileTimeline";
import ResultBadge from "../../components/ResultBadge";
import ScrollTable from "../../components/ScrollTable";
import SeasonPhotoSwitcher from "../../components/SeasonPhotoSwitcher";
import SectionNav, { type SectionNavItem } from "../../components/SectionNav";
import NotFound from "../NotFound";
import {
  birthYearOf,
  describeTitles,
  eventPath,
  eventResultMedal,
  eventsOfPerson,
  eventTimeLabel,
  getPerson,
  humanPath,
  humansOfPerson,
  matchPath,
  olympiaMatchOf,
  olympiaRoundLabel,
  olympiaTieText,
  ossSeasonsOf,
  personEventParts,
  personProfile,
  resultLabel,
  roundLabel,
  schoolPath,
  seasonPath,
  site,
  tiebreakInfo,
} from "../../lib/data";
import { useDeepLink } from "../../lib/deepLink";
import { formatDate, formatScore } from "../../lib/format";
import { usePageTitle } from "../../lib/hooks";
import { medalOf } from "../../lib/medal";
import type { OlympiaMatch, OlympiaRecord, TimelineItem } from "../../types";

const SCORE_KEYS = ["kd", "vcnv", "tt", "vd"] as const;

/** Bảng cả trận Đường lên đỉnh Olympia (dòng mở ra dưới một vòng thi): 4 người theo vị trí đứng trên sân khấu. */
function OlympiaMatchDetail({ match, personId }: { match: OlympiaMatch; personId: string }) {
  const tie = olympiaTieText(match);
  return (
    <div className="rounded-[14px] bg-surface-2 px-4 pt-3.5 pb-3">
      <p className="mb-2 text-[13px] text-ink-muted">Cả trận · phát sóng {formatDate(match.date)} · xếp theo vị trí trên sân khấu</p>
      <table className="match-mini">
        <thead>
          <tr>
            <th scope="col">Thí sinh</th>
            <ScoreHeads />
            <th scope="col" className="num text-right">
              Điểm
            </th>
            <th scope="col">Kết quả</th>
          </tr>
        </thead>
        <tbody>
          {match.results.map((r) => {
            const me = r.person === personId;
            return (
              <tr key={r.pos} className={me ? "is-me" : undefined}>
                <td>
                  {me ? (
                    <span className="font-semibold text-oss">{r.name}</span>
                  ) : r.person && getPerson(r.person) ? (
                    <PersonLink id={r.person} className="font-semibold" />
                  ) : (
                    <span className="font-semibold text-ink">{r.name}</span>
                  )}
                  <span className="block text-[13px] text-ink-muted">
                    {r.school} · {r.province}
                  </span>
                </td>
                {SCORE_KEYS.map((k) => (
                  <td key={k} className="num text-right">
                    {formatScore(r[k])}
                  </td>
                ))}
                <td className="num text-right font-display font-bold">{formatScore(r.total)}</td>
                <td>
                  <ResultBadge medal={medalOf(r.award)}>{r.award}</ResultBadge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {tie && <p className="mt-2 text-[13px] text-ink-soft">{tie}</p>}
    </div>
  );
}

/**
 * Bảng Đường lên đỉnh Olympia (v0.27): ô "Năm n" gộp dòng; điểm lấy từ kết quả của chính người này trong trận.
 * Dòng có trận: tên vòng là nút mở / đóng một dòng "cả trận" ngay dưới (ô năm tăng `rowSpan`). Mặc định đóng hết;
 * `?dldo=<id trận>` trên địa chỉ (link từ dòng thời gian) mở sẵn trận đó và cuộn tới.
 */
function OlympiaTable({ records, personId }: { records: OlympiaRecord[]; personId: string }) {
  const [params] = useSearchParams();
  const linked = params.get("dldo") ?? undefined;
  const [open, setOpen] = useState<Set<string>>(() => new Set(linked ? [linked] : []));
  useEffect(() => {
    if (linked) setOpen((s) => (s.has(linked) ? s : new Set(s).add(linked)));
  }, [linked]);
  useDeepLink(linked && records.some((r) => r.match === linked) ? `dldo-${linked}` : undefined);

  const toggle = (id: string) =>
    setOpen((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const years: { year: number; rows: OlympiaRecord[] }[] = [];
  for (const r of records) {
    const g = years.find((y) => y.year === r.year);
    if (g) g.rows.push(r);
    else years.push({ year: r.year, rows: [r] });
  }

  return (
    <div className="table-box">
      <ScrollTable>
        <table className="card-table profile-table min-w-[640px]">
          <thead>
            <tr>
              <th scope="col" className="sticky-start">
                Năm thứ
              </th>
              <th scope="col">Vòng thi</th>
              <ScoreHeads />
              <th scope="col" className="num text-right">
                Điểm
              </th>
              <th scope="col">Kết quả</th>
            </tr>
          </thead>
          <tbody>
            {years.map((g) => {
              const span = g.rows.length + g.rows.filter((r) => r.match && open.has(r.match)).length;
              return g.rows.map((r, i) => {
                const match = olympiaMatchOf(r);
                const mine = match?.results.find((x) => x.person === personId);
                const isOpen = !!match && open.has(match.id);
                const detailId = match ? `dldo-tran-${match.id}` : undefined;
                return (
                  <Fragment key={`${r.year}-${r.round}-${r.date}`}>
                    <tr id={match ? `dldo-${match.id}` : undefined} className={`section-anchor ${i === 0 ? "season-start" : ""}`}>
                      {i === 0 && (
                        <th scope="rowgroup" rowSpan={span} className="season-cell sticky-start">
                          <span className="font-display text-[17px] font-bold text-ink">Năm {r.year}</span>
                        </th>
                      )}
                      <td>
                        {match ? (
                          <button
                            type="button"
                            className="olympia-toggle"
                            aria-expanded={isOpen}
                            aria-controls={detailId}
                            onClick={() => toggle(match.id)}
                          >
                            {olympiaRoundLabel(r)}
                            <PiCaretDown className="olympia-caret size-4 shrink-0" aria-hidden />
                          </button>
                        ) : (
                          <span className="whitespace-nowrap">{olympiaRoundLabel(r)}</span>
                        )}
                        {r.note && <span className="block max-w-[18rem] text-sm font-semibold text-cube-pink-ink">{r.note}</span>}
                        {r.beforeOss && <span className="block text-xs text-ink-muted">Tham gia trước khi dự thi OSS</span>}
                      </td>
                      {SCORE_KEYS.map((k) => (
                        <td key={k} className="num text-right">
                          {mine ? formatScore(mine[k]) : "–"}
                        </td>
                      ))}
                      <td className="num text-right font-display font-bold">{mine ? formatScore(mine.total) : "–"}</td>
                      <td>
                        <ResultBadge medal={medalOf(r.result)}>{r.result}</ResultBadge>
                      </td>
                    </tr>
                    {match && isOpen && (
                      <tr className="olympia-detail">
                        <td id={detailId} colSpan={7}>
                          <OlympiaMatchDetail match={match} personId={personId} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              });
            })}
          </tbody>
        </table>
      </ScrollTable>
    </div>
  );
}

const TIMELINE_KEY: { kinds: TimelineItem["kind"][]; label: string; color: string }[] = [
  { kinds: ["oss", "round"], label: "Olympia Sóc Sơn", color: "var(--color-oss)" },
  { kinds: ["olympia"], label: "Đường lên đỉnh Olympia", color: "var(--color-tl-olympia)" },
  { kinds: ["event"], label: "Sự kiện khác", color: "var(--color-teal)" },
];

/**
 * Hồ sơ thí sinh (v0.27): vạch đường dẫn rộng hết; dưới là 2 cột (tên + mục lục + các bảng | thẻ hồ sơ dính khi cuộn).
 * Dưới 860px xếp dọc: đường dẫn → tên → thẻ hồ sơ (nằm ngang) → nội dung.
 */
export default function ContestantDetail() {
  const { id } = useParams();
  const profile = personProfile(id);
  usePageTitle(profile && `${profile.person.name} · OSSPEDIA`);
  if (!profile) return <NotFound />;

  const { person, school, participations, titles, olympia, timeline } = profile;
  const titleText = describeTitles(titles);
  const personEvents = eventsOfPerson(person.id);
  const humanStories = humansOfPerson(person.id);
  const birthYear = birthYearOf(person.id);
  const olympiaYears = [...new Set(olympia.map((r) => r.year))];
  // Các trận người này thắng câu hỏi phụ (chú thích dưới bảng, đánh dấu *)
  const tiebreaks = participations.flatMap((p) =>
    p.matches.flatMap(({ match }) => {
      const t = tiebreakInfo(match);
      return t?.winner === person.id ? [{ match, ...t }] : [];
    }),
  );

  const nav: SectionNavItem[] = [
    { id: "oss", label: "Olympia Sóc Sơn" },
    ...(olympia.length ? [{ id: "dldo", label: "Đường lên đỉnh Olympia" }] : []),
    ...(personEvents.length ? [{ id: "su-kien", label: "Sự kiện khác" }] : []),
    ...(timeline.length ? [{ id: "dong-thoi-gian", label: "Dòng thời gian" }] : []),
  ];
  const timelineKey = TIMELINE_KEY.filter((k) => timeline.some((m) => k.kinds.includes(m.kind)));

  const facts: { label: string; value: ReactNode }[] = [
    ...(school
      ? [
          {
            label: "Trường",
            value: (
              <Link to={schoolPath(school.id)} className="text-oss hover:underline">
                {school.name}
              </Link>
            ),
          },
        ]
      : []),
    ...(birthYear ? [{ label: "Năm sinh", value: birthYear }] : []),
    ...(person.gender ? [{ label: "Giới tính", value: person.gender === "nam" ? "Nam" : "Nữ" }] : []),
    ...(participations.length ? [{ label: "Mùa tham dự", value: participations.map((p) => p.season).join(", ") }] : []),
  ];

  return (
    <article className="profile-grid mx-auto max-w-6xl px-5 pt-8 pb-12 md:pt-10 md:pb-16">
      <div className="[grid-area:crumb]">
        <Breadcrumb
          items={[
            { to: "/wiki", label: "OSSPEDIA" },
            { to: "/wiki/thi-sinh", label: "Thí sinh" },
            { label: person.name },
          ]}
        />
      </div>

      <header className="[grid-area:head]">
        <h1 className="profile-h1 text-ink">{person.name}</h1>
        {titleText.length > 0 && <p className="mt-2 font-display text-xl font-bold text-title-gold">{titleText.join(" · ")}</p>}
      </header>

      <aside className="profile-card [grid-area:card]" aria-label="Thông tin nhanh">
        <SeasonPhotoSwitcher
          className="profile-photo"
          personId={person.id}
          name={person.name}
          seasons={ossSeasonsOf(person.id)}
          olympiaYears={olympiaYears}
          events={personEvents
            .filter((e) => e.event.photoKey && e.event.date)
            .map((e) => ({ id: e.event.id, label: e.event.photoLabel ?? e.event.name, date: e.event.date as string }))}
        />
        <dl className="profile-facts">
          {facts.map((f) => (
            <div key={f.label} className="flex justify-between gap-3">
              <dt className="text-ink-muted">{f.label}</dt>
              <dd className="text-right font-semibold text-ink">{f.value}</dd>
            </div>
          ))}
          {humanStories.length > 0 && (
            <div className="flex flex-col gap-1">
              <dt className="text-ink-muted">Human of OSS</dt>
              {humanStories.map((h) => (
                <dd key={h.slug} className="font-semibold">
                  <Link to={humanPath(h.slug)} className="text-oss hover:underline">
                    Tập {h.stt}: “{h.headline}”
                  </Link>
                </dd>
              ))}
            </div>
          )}
        </dl>
      </aside>

      <div className="flex min-w-0 flex-col gap-10 [grid-area:main]">
        <SectionNav items={nav} variant="inline" />

        <section id="oss" aria-labelledby="h-oss" className="section-anchor">
          <h2 id="h-oss" className="profile-h2 text-ink">
            Olympia Sóc Sơn
          </h2>
          <div className="table-box">
            <ScrollTable>
              <table className="card-table profile-table min-w-[640px]">
                <thead>
                  <tr>
                    <th scope="col" className="sticky-start">
                      Mùa
                    </th>
                    <th scope="col">Vòng</th>
                    <ScoreHeads />
                    <th scope="col" className="num text-right">
                      Điểm
                    </th>
                    <th scope="col">Kết quả</th>
                  </tr>
                </thead>
                <tbody>
                  {participations.map((p) => {
                    const span = p.matches.length + (p.qualifying ? 1 : 0);
                    const seasonCell = (
                      <th scope="rowgroup" rowSpan={span} className="season-cell sticky-start">
                        <Link to={seasonPath(p.season)} className="font-display text-[17px] font-bold text-oss hover:underline">
                          Mùa {p.season}
                        </Link>
                        {p.qualifying && <span className="block text-[13px] font-normal text-ink-muted">Lớp {p.qualifying.class}</span>}
                      </th>
                    );
                    return (
                      <Fragment key={p.season}>
                        {p.qualifying && (
                          <tr className="season-start">
                            {seasonCell}
                            <td>
                              <Link to={matchPath(p.season)} className="font-semibold whitespace-nowrap text-oss hover:underline">
                                {roundLabel()}
                              </Link>
                            </td>
                            <td colSpan={4} />
                            <td className="num text-right font-display font-bold">{formatScore(p.qualifying.score)}</td>
                            <td>
                              <ResultBadge medal={medalOf(p.qualifying.rank)}>{resultLabel(undefined, p.qualifying)}</ResultBadge>
                            </td>
                          </tr>
                        )}
                        {p.matches.map(({ match, result }, i) => {
                          const final = match.round === "chung-ket";
                          const medal = final ? (medalOf(result.placement) ?? undefined) : undefined;
                          return (
                            <tr
                              key={match.id}
                              className={`${!p.qualifying && i === 0 ? "season-start" : ""} ${medal ? "medal-row on-light" : ""}`}
                              data-medal={medal}
                            >
                              {!p.qualifying && i === 0 && seasonCell}
                              <td>
                                <Link to={matchPath(p.season, match)} className="font-semibold whitespace-nowrap text-oss hover:underline">
                                  {roundLabel(match)}
                                </Link>
                              </td>
                              {SCORE_KEYS.map((k) => (
                                <td key={k} className="num text-right">
                                  {formatScore(result[k])}
                                </td>
                              ))}
                              <td className="num text-right font-display font-bold">{formatScore(result.total)}</td>
                              <td className="whitespace-nowrap">
                                <ResultBadge medal={final ? medalOf(result.placement) : medalOf(resultLabel(match, result))}>
                                  {resultLabel(match, result)}
                                </ResultBadge>
                                {tiebreaks.some((t) => t.match.id === match.id) && <span aria-hidden> *</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </ScrollTable>
          </div>
          {tiebreaks.map((t) => (
            <TiebreakNote key={t.match.id} winner={t.winner} tiedWith={t.tiedWith} />
          ))}
        </section>

        {olympia.length > 0 && (
          <section id="dldo" aria-labelledby="h-dldo" className="section-anchor">
            <h2 id="h-dldo" className="profile-h2 text-ink">
              Đường lên đỉnh Olympia
            </h2>
            <OlympiaTable records={olympia} personId={person.id} />
          </section>
        )}

        {personEvents.length > 0 && (
          <section id="su-kien" aria-labelledby="h-su-kien" className="section-anchor">
            <h2 id="h-su-kien" className="profile-h2 text-ink">
              Sự kiện khác
            </h2>
            <div className="table-box">
              <ScrollTable hint="Vuốt ngang để xem thêm">
                <table className="card-table min-w-[32rem]">
                  <thead>
                    <tr>
                      <th scope="col">Sự kiện</th>
                      <th scope="col">Năm học</th>
                      <th scope="col">Kết quả</th>
                    </tr>
                  </thead>
                  <tbody>
                    {personEvents.map((pe) => {
                      const { event } = pe;
                      const medal = eventResultMedal(pe.result);
                      const { label, context } = personEventParts(pe);
                      return (
                        <tr key={event.id}>
                          <td>
                            <Link to={eventPath(event.id)} className="font-semibold text-oss hover:underline">
                              {event.name}
                            </Link>
                          </td>
                          <td className="whitespace-nowrap tabular-nums">{eventTimeLabel(event, { short: true })}</td>
                          <td>
                            <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                              <ResultBadge medal={medal}>{label}</ResultBadge>
                              {context && <span className="text-sm text-ink-muted">{context}</span>}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </ScrollTable>
            </div>
          </section>
        )}

        {timeline.length > 0 && (
          <section id="dong-thoi-gian" aria-labelledby="h-dong-thoi-gian" className="section-anchor">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
              <h2 id="h-dong-thoi-gian" className="profile-h2 text-ink">
                Dòng thời gian
              </h2>
              <ChartLegend
                label="Chú thích màu chấm"
                className="mb-3.5 gap-x-3.5 gap-y-1 text-[13px] text-ink-soft"
                items={timelineKey.map((k) => ({ key: k.label, label: k.label, swatch: { backgroundColor: k.color, borderRadius: 999, width: 10, height: 10 } }))}
              />
            </div>
            <ProfileTimeline items={timeline} />
          </section>
        )}

        <p className="text-sm leading-relaxed text-ink-muted">
          Nếu bạn là người trong hồ sơ này và muốn sửa hoặc gỡ thông tin, hình ảnh, vui lòng liên hệ{" "}
          <a href={`mailto:${site.email}`} className="break-all text-oss underline underline-offset-2">
            {site.email}
          </a>
          .
        </p>
      </div>
    </article>
  );
}
