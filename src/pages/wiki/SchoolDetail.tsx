import { Link, useParams } from "react-router";
import PageHeader from "../../components/PageHeader";
import PersonAvatar from "../../components/PersonAvatar";
import PersonLink from "../../components/PersonLink";
import ResultBadge from "../../components/ResultBadge";
import SchoolBadge from "../../components/SchoolBadge";
import SchoolRegistration from "../../components/SchoolRegistration";
import ScrollTable from "../../components/ScrollTable";
import NotFound from "../NotFound";
import { compareName, ROWS } from "../../lib/contestants";
import {
  getSchool,
  PLACEMENT_LABEL,
  participationsOf,
  schoolRegistration,
  schoolSeasonCount,
  schoolStat,
  seasonPath,
  titlesOf,
} from "../../lib/data";
import { usePageTitle } from "../../lib/hooks";
import { medalOf, type Medal } from "../../lib/medal";
import type { Placement } from "../../types";

/** Danh hiệu của một người, mỗi loại một nhãn: "Quán quân mùa 1, 2". */
function titleBadges(personId: string) {
  const titles = titlesOf(personId);
  return (Object.keys(PLACEMENT_LABEL) as Placement[]).flatMap((p) => {
    const ss = titles.filter((t) => t.placement === p).map((t) => t.season);
    return ss.length ? [{ placement: p, text: `${PLACEMENT_LABEL[p]} mùa ${ss.join(", ")}` }] : [];
  });
}

interface Tile {
  label: string;
  value: number;
  medal?: Medal;
}

/**
 * Trang trường (v0.27): ô số (mùa tham dự · lượt đăng kí · lượt top 12 · Quán quân / Á quân / Quý quân, ô huy chương
 * bằng 0 thì ẩn) → Đăng kí dự thi → bảng Thí sinh (ảnh + tên | chip mùa "Mùa n · hạng k" | nhãn danh hiệu).
 */
export default function SchoolDetail() {
  const { id } = useParams();
  const school = getSchool(id);
  usePageTitle(school && `${school.name} · OSSPEDIA`);
  if (!school) return <NotFound />;

  const stat = schoolStat(school);
  const reg = schoolRegistration(school.id);
  const tiles: Tile[] = [
    { label: "mùa tham dự", value: schoolSeasonCount(school.id) },
    { label: "lượt đăng kí", value: reg.total.registered },
    { label: "lượt top 12", value: stat.top12 },
    { label: PLACEMENT_LABEL["vo-dich"], value: stat.champions, medal: "gold" as const },
    { label: PLACEMENT_LABEL["a-quan"], value: stat.runnersUp, medal: "silver" as const },
    { label: PLACEMENT_LABEL["giai-ba"], value: stat.thirds, medal: "bronze" as const },
  ].filter((t) => !t.medal || t.value > 0);

  const rows = ROWS.filter((r) => r.person.school === school.id).sort(compareName);

  return (
    <>
      <PageHeader
        breadcrumb={[
          { to: "/wiki", label: "OSSPEDIA" },
          { to: "/wiki/truong", label: "Trường" },
          { label: school.name },
        ]}
        leading={<SchoolBadge school={school} className="size-16" textClass="text-lg" />}
        title={school.name}
        description={`Thí sinh và thành tích của ${school.name} tại Olympia Sóc Sơn.`}
      />
      <article className="mx-auto max-w-6xl px-5 pb-12 md:pb-16">
        <ul aria-label="Số liệu" className="school-tiles">
          {tiles.map((t) => (
            <li
              key={t.label}
              className={`school-tile ${t.medal ? "medal-row on-light" : ""}`}
              data-medal={t.medal}
              style={t.medal ? { borderColor: `var(--fill-${t.medal}-line)` } : undefined}
            >
              <span className={`block font-display text-[30px] leading-[1.1] font-bold tabular-nums ${t.medal ? "" : "text-oss"}`}>{t.value}</span>
              <span className="block text-sm">{t.label}</span>
            </li>
          ))}
        </ul>

        <SchoolRegistration school={school} />

        <section aria-labelledby="thi-sinh" className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id="thi-sinh" className="section-h2 text-ink">
              Thí sinh
            </h2>
            {rows.length > 0 && <p className="text-[15px] text-ink-muted">{rows.length} thí sinh · xếp theo tên</p>}
          </div>
          {rows.length === 0 ? (
            <p className="mt-4 text-ink-soft">Chưa có thí sinh nào của trường vào top 12.</p>
          ) : (
            <div className="table-box mt-5">
              <ScrollTable hint="Vuốt ngang để xem thêm">
                <table className="card-table min-w-[36rem]">
                  <thead>
                    <tr>
                      <th scope="col" className="sticky-start">
                        Thí sinh
                      </th>
                      <th scope="col">Mùa</th>
                      <th scope="col">Danh hiệu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ person }) => {
                      const badges = titleBadges(person.id);
                      return (
                        <tr key={person.id}>
                          <td className="sticky-start">
                            <span className="flex items-center gap-3">
                              <PersonAvatar id={person.id} />
                              <PersonLink id={person.id} className="font-semibold whitespace-nowrap md:whitespace-normal" />
                            </span>
                          </td>
                          <td className="min-w-[14rem]">
                            <span className="flex flex-wrap gap-1.5">
                              {participationsOf(person.id).map((s) => (
                                <Link key={s.season} to={seasonPath(s.season)} className="season-chip">
                                  Mùa {s.season}
                                  {s.qualifying && <span className="font-normal text-ink-muted"> · hạng {s.qualifying.rank}</span>}
                                </Link>
                              ))}
                            </span>
                          </td>
                          <td>
                            {badges.length ? (
                              <span className="flex flex-wrap gap-1.5">
                                {badges.map((b) => (
                                  <ResultBadge key={b.placement} medal={medalOf(b.placement)}>
                                    {b.text}
                                  </ResultBadge>
                                ))}
                              </span>
                            ) : (
                              <span className="text-ink-muted">–</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </ScrollTable>
            </div>
          )}
        </section>
      </article>
    </>
  );
}
