import { useState } from "react";
import { Link } from "react-router";
import PageHeader from "../../components/PageHeader";
import PersonLink from "../../components/PersonLink";
import RegistrationOverview from "../../components/RegistrationOverview";
import ScrollTable from "../../components/ScrollTable";
import SeasonCard from "../../components/SeasonCard";
import ViewToggle, { type ListView } from "../../components/ViewToggle";
import { championCards, championsList, people, seasonPath, seasons } from "../../lib/data";
import { formatDate, formatSchoolYear } from "../../lib/format";
import { MEDAL_DOT, type Medal } from "../../lib/medal";
import { usePageTitle } from "../../lib/hooks";
import type { Person } from "../../types";

const VIEW_KEY = "oss-season-view";

function loadView(): ListView {
  try {
    return localStorage.getItem(VIEW_KEY) === "table" ? "table" : "cards";
  } catch {
    return "cards";
  }
}

/** Danh sách tên trong một ô bảng, mỗi tên có chấm huy chương 10px phía trước. */
function Names({ list, medal, strong }: { list: { person: Person }[]; medal: Medal; strong?: boolean }) {
  if (!list.length) return <span className="text-ink-muted">–</span>;
  return (
    <ul className="space-y-1">
      {list.map((c) => (
        <li key={c.person.id} className="flex items-baseline gap-2">
          <span aria-hidden className={`size-2.5 shrink-0 translate-y-[-1px] rounded-full ${MEDAL_DOT[medal]}`} />
          <PersonLink id={c.person.id} className={strong ? "font-bold" : "font-medium"} />
        </li>
      ))}
    </ul>
  );
}

/** Viên số (v0.28): "**10** mùa". */
function StatPill({ value, label }: { value: number; label: string }) {
  return (
    <span className="stat-pill">
      <strong className="font-display text-[17px] font-bold text-ink tabular-nums">{value}</strong>
      <span>{label}</span>
    </span>
  );
}

export default function SeasonList() {
  usePageTitle("Mùa giải · OSSPEDIA");
  const [view, setView] = useState<ListView>(loadView);
  const choose = (v: ListView) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* bỏ qua: chế độ riêng tư / chặn dữ liệu trang */
    }
  };
  const list = championsList();
  return (
    <>
      <PageHeader
        breadcrumb={[{ to: "/wiki", label: "OSSPEDIA" }, { label: "Các mùa giải" }]}
        title="Các mùa Olympia Sóc Sơn"
        titleSize="lg"
      />
      <section className="mx-auto max-w-6xl px-5 pb-12 md:pb-16">
        <div className="mb-6 flex flex-wrap items-center gap-2.5">
          <StatPill value={seasons.length} label="mùa" />
          <StatPill value={people.length} label="thí sinh" />
          <StatPill value={championCards().length} label="Quán quân" />
          <ViewToggle view={view} onChange={choose} />
        </div>
        {view === "cards" ? (
          <ul className="season-grid">
            {[...list]
              .sort((a, b) => a.season.season - b.season.season)
              .map(({ season }) => (
                <li key={season.season}>
                  <SeasonCard season={season} />
                </li>
              ))}
          </ul>
        ) : (
          <div className="table-box">
            <ScrollTable hint="Vuốt ngang để xem thêm">
              <table className="card-table min-w-[52rem]">
                <thead>
                  <tr>
                    <th scope="col" className="sticky-start">
                      Mùa
                    </th>
                    <th scope="col">Năm học</th>
                    <th scope="col">Chung kết</th>
                    <th scope="col">Quán quân</th>
                    <th scope="col">Á quân</th>
                    <th scope="col">Quý quân</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map(({ season: s, champions, runnersUp, thirds }) => (
                    <tr key={s.season} className="row-hover">
                      <td className="sticky-start">
                        <Link to={seasonPath(s.season)} className="font-bold whitespace-nowrap text-oss hover:underline">
                          {`Mùa ${s.season}`}
                        </Link>
                      </td>
                      <td className="align-top whitespace-nowrap tabular-nums">{formatSchoolYear(s.schoolYear)}</td>
                      <td className="align-top whitespace-nowrap tabular-nums">{formatDate(s.finalDate)}</td>
                      <td className="align-top">
                        {champions.length ? <Names list={champions} medal="gold" strong /> : <span className="text-ink-muted">Đang cập nhật</span>}
                      </td>
                      <td className="align-top">
                        <Names list={runnersUp} medal="silver" />
                      </td>
                      <td className="align-top">
                        <Names list={thirds} medal="bronze" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollTable>
          </div>
        )}
        <RegistrationOverview />
      </section>
    </>
  );
}
