import { useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { PiCaretDown, PiFunnel, PiMagnifyingGlass } from "react-icons/pi";
import PageHeader from "../../components/PageHeader";
import PersonLink from "../../components/PersonLink";
import PersonPhoto from "../../components/PersonPhoto";
import ResultBadge from "../../components/ResultBadge";
import ScrollTable from "../../components/ScrollTable";
import ViewToggle, { type ListView } from "../../components/ViewToggle";
import { people, personPath, personPhoto, schoolPath, schools, seasonPath, seasons, titleBadges } from "../../lib/data";
import {
  PRIZE_LABEL,
  SORT_LABEL,
  activeFilterCount,
  applyFilters,
  filtersFromParams,
  paramsFromFilters,
  topTitle,
  type Filters,
  type PrizeFilter,
  type Row,
  type SortKey,
} from "../../lib/contestants";
import { nameLines } from "../../lib/format";
import { medalOf } from "../../lib/medal";
import { usePageTitle } from "../../lib/hooks";

const VIEW_KEY = "oss-contestant-view";

function loadView(): ListView {
  try {
    return localStorage.getItem(VIEW_KEY) === "table" ? "table" : "cards";
  } catch {
    return "cards";
  }
}

/** Viên chọn (v0.28): nhãn `ink-muted` + `select` đậm trong cùng một viên; đang lọc thì nền `oss-soft`, viền `oss`. */
function Pill({ label, active, children }: { label: string; active: boolean; children: ReactNode }) {
  return (
    <label className="filter-pill" data-active={active}>
      <span className="filter-pill-label">{label}</span>
      {children}
      <PiCaretDown aria-hidden className="filter-pill-caret" />
    </label>
  );
}

/** Thẻ thí sinh (v0.28): ảnh 3:4, chữ căn giữa, tên 2 dòng (`nameLines`), nhãn đặc ở đáy (danh hiệu cao nhất hoặc "Top 12"). */
function Card({ r, mua }: { r: Row; mua: number | null }) {
  const title = topTitle(r, mua);
  const [line1, line2] = nameLines(r.person.name);
  return (
    <Link to={personPath(r.person.id)} className="contestant-card">
      <PersonPhoto
        decorative
        src={personPhoto(r.person.id, mua !== null ? { season: mua } : undefined)}
        seed={r.person.id}
        name={r.person.name}
        className="aspect-[3/4] w-full"
      />
      <span className="contestant-card-body">
        <span className="contestant-card-name">
          <span className="block">{line1}</span> {line2 && <span className="block">{line2}</span>}
        </span>
        <span className="contestant-card-meta">
          {r.school && <span className="block">{r.school.name}</span>}
          <span className="block">{`Mùa ${r.seasons.map((s) => s.season).join(", ")}`}</span>
        </span>
        <span className="contestant-card-badge">
          {title ? (
            <ResultBadge medal={medalOf(title.placement)} size="xs">
              {title.label}
            </ResultBadge>
          ) : (
            <ResultBadge medal="top12" size="xs">
              Top 12
            </ResultBadge>
          )}
        </span>
      </span>
    </Link>
  );
}

export default function ContestantList() {
  usePageTitle("Thí sinh · OSSPEDIA");
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const [view, setView] = useState<ListView>(loadView);
  const [panel, setPanel] = useState(false);

  const rows = useMemo(() => applyFilters(filters), [filters]);
  const active = activeFilterCount(filters);
  const dirty = active > 0 || filters.q !== "";

  const update = (patch: Partial<Filters>) => setParams(paramsFromFilters({ ...filters, ...patch }), { replace: true });
  const clear = () => setParams(paramsFromFilters({ ...filters, q: "", truong: "", mua: null, giai: null }), { replace: true });
  const choose = (v: ListView) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* bỏ qua: chế độ riêng tư / chặn dữ liệu trang */
    }
  };
  const photoOpts = filters.mua !== null ? { season: filters.mua } : undefined;

  return (
    <>
      <PageHeader
        breadcrumb={[{ to: "/wiki", label: "OSSPEDIA" }, { label: "Thí sinh" }]}
        title="Thí sinh Olympia Sóc Sơn"
        titleSize="lg"
        description={`${people.length} thí sinh từng lọt vào top 12 qua các mùa.`}
      />
      <section className="mx-auto max-w-6xl px-5 pb-12 md:pb-16">
        <div className="list-toolbar">
          <label className="list-search">
            <PiMagnifyingGlass className="size-[18px] shrink-0 text-oss" aria-hidden />
            <span className="sr-only">Tìm thí sinh</span>
            <input
              type="search"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Tìm tên, gõ không dấu cũng được"
              className="w-full min-w-0 bg-transparent outline-none placeholder:text-ink-muted"
            />
          </label>
          <button
            type="button"
            aria-expanded={panel}
            aria-controls="contestant-filters"
            onClick={() => setPanel((o) => !o)}
            className="filter-toggle h-11 items-center gap-2 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink"
          >
            <PiFunnel className="size-4 text-oss" aria-hidden />
            {active > 0 ? `Bộ lọc (${active})` : "Bộ lọc"}
          </button>
          <div id="contestant-filters" className={`list-filters ${panel ? "is-open" : ""}`}>
            <Pill label="Trường" active={filters.truong !== ""}>
              <select value={filters.truong} onChange={(e) => update({ truong: e.target.value })}>
                <option value="">Tất cả</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Pill>
            <Pill label="Mùa" active={filters.mua !== null}>
              <select value={filters.mua ?? ""} onChange={(e) => update({ mua: e.target.value ? Number(e.target.value) : null })}>
                <option value="">Tất cả</option>
                {seasons.map((s) => (
                  <option key={s.season} value={s.season}>
                    {`Mùa ${s.season}`}
                  </option>
                ))}
              </select>
            </Pill>
            <Pill label="Giải" active={filters.giai !== null}>
              <select value={filters.giai ?? ""} onChange={(e) => update({ giai: (e.target.value || null) as PrizeFilter | null })}>
                <option value="">Tất cả</option>
                {(Object.keys(PRIZE_LABEL) as PrizeFilter[]).map((k) => (
                  <option key={k} value={k}>
                    {PRIZE_LABEL[k]}
                  </option>
                ))}
              </select>
            </Pill>
            <Pill label="Sắp xếp" active={filters.sort !== "ten"}>
              <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
                {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                  <option key={k} value={k}>
                    {SORT_LABEL[k]}
                  </option>
                ))}
              </select>
            </Pill>
          </div>
          <ViewToggle view={view} onChange={choose} />
        </div>

        <div className="mt-3.5 mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
          <p className="text-sm text-ink-soft" aria-live="polite">
            Hiển thị <strong className="font-bold text-ink">{rows.length}</strong> / {people.length} thí sinh
          </p>
          {dirty && (
            <button type="button" onClick={clear} className="link-strong text-sm">
              Xoá bộ lọc
            </button>
          )}
        </div>

        {rows.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-line-2 bg-surface px-6 py-12 text-center">
            <p className="text-ink">Không có thí sinh nào khớp bộ lọc.</p>
            <button type="button" onClick={clear} className="btn-primary mt-5">
              Xoá bộ lọc
            </button>
          </div>
        ) : view === "cards" ? (
          <ul className="contestant-grid">
            {rows.map((r) => (
              <li key={r.person.id}>
                <Card r={r} mua={filters.mua} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="table-box">
            <ScrollTable hint="Vuốt ngang để xem thêm">
              <table className="card-table min-w-[34rem] md:min-w-[44rem]">
                <thead>
                  <tr>
                    <th scope="col" className="sticky-start">
                      Thí sinh
                    </th>
                    <th scope="col" className="hidden md:table-cell">
                      Trường
                    </th>
                    <th scope="col" className="whitespace-nowrap">
                      Mùa tham dự
                    </th>
                    <th scope="col">Danh hiệu OSS</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const badges = titleBadges(r.person.id);
                    return (
                      <tr key={r.person.id} className="row-hover">
                        <td className="sticky-start">
                          <span className="flex items-center gap-3">
                            <PersonPhoto
                              decorative
                              src={personPhoto(r.person.id, photoOpts)}
                              seed={r.person.id}
                              name={r.person.name}
                              className="size-9 shrink-0 rounded-full"
                            />
                            <span className="min-w-0">
                              <PersonLink id={r.person.id} className="font-semibold whitespace-nowrap md:whitespace-normal" />
                              {/* Dưới 768px: tên trường thành dòng nhỏ dưới tên (cột Trường bị ẩn) */}
                              {r.school && <span className="block text-[12.5px] whitespace-nowrap text-ink-muted md:hidden">{r.school.name}</span>}
                            </span>
                          </span>
                        </td>
                        <td className="hidden md:table-cell">
                          {r.school ? (
                            <Link to={schoolPath(r.school.id)} className="hover:text-oss hover:underline">
                              {r.school.name}
                            </Link>
                          ) : (
                            "–"
                          )}
                        </td>
                        <td>
                          <span className="flex gap-1.5">
                            {r.seasons.map((s) => (
                              <Link key={s.season} to={seasonPath(s.season)} className="table-chip">
                                {`Mùa ${s.season}`}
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
    </>
  );
}
