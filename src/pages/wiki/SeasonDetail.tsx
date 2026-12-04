import { Fragment, type ReactNode } from "react";
import { Link, useParams } from "react-router";
import { PiImages } from "react-icons/pi";
import PageHeader from "../../components/PageHeader";
import CompetitionSections, { SeasonInfobox } from "../../components/CompetitionSections";
import PageSwitcher, { type SwitchTile } from "../../components/PageSwitcher";
import PersonLink from "../../components/PersonLink";
import RegistrationBlock from "../../components/RegistrationBlock";
import SeasonCover from "../../components/SeasonCover";
import SectionNav from "../../components/SectionNav";
import NotFound from "../NotFound";
import {
  championSeasonPhoto,
  coverPhoto,
  finalOf,
  getSchool,
  getSeason,
  libraryCount,
  libraryPath,
  matchPhoto,
  podium,
  qualifyingOf,
  seasonPath,
  seasons,
  semifinalsOf,
  type PlacedResult,
} from "../../lib/data";
import { SeasonContext } from "../../lib/seasonContext";
import { formatDate, formatSchoolYear, noBreakRange, seasonOrdinal } from "../../lib/format";
import { usePageTitle } from "../../lib/hooks";

/** Nối các phần: "A", "A và B", "A, B và C". */
function joinVi(parts: ReactNode[]) {
  return parts.map((p, i) => (
    <Fragment key={i}>
      {i > 0 && (i === parts.length - 1 ? " và " : ", ")}
      {p}
    </Fragment>
  ));
}

/** "Tên (lớp 11A1, THPT Sóc Sơn)" */
function withClass(c: PlacedResult) {
  return (
    <>
      <PersonLink id={c.person.id} className="font-semibold" /> (lớp {c.result.class}, {getSchool(c.result.school)?.name ?? c.result.school})
    </>
  );
}

/** Nút chuyển mùa trên đầu trang. */
function SeasonNav({ n }: { n: number }) {
  const prev = getSeason(n - 1);
  const next = getSeason(n + 1);
  return (
    <nav aria-label="Chuyển mùa" className="flex items-center gap-2 text-sm">
      {prev && (
        <Link to={seasonPath(prev.season)} className="rounded-full border border-line-2 bg-surface/80 px-3.5 py-1.5 font-semibold text-oss hover:border-oss">
          ‹ Mùa {prev.season}
        </Link>
      )}
      {next && (
        <Link to={seasonPath(next.season)} className="rounded-full border border-line-2 bg-surface/80 px-3.5 py-1.5 font-semibold text-oss hover:border-oss">
          Mùa {next.season} ›
        </Link>
      )}
    </nav>
  );
}

/** Ô "Tất cả các mùa giải": "{n} mùa từ năm {năm}" (tự tính). */
function allSeasonsTile(kicker: string, arrow?: "prev"): SwitchTile {
  const first = seasons[0];
  return {
    to: "/wiki/cuoc-thi",
    kicker,
    title: "Tất cả các mùa giải",
    sub: `${seasons.length} mùa từ năm ${first.startDate.slice(0, 4)}`,
    arrow,
  };
}

/** Ô chuyển mùa cuối trang (v0.26): mùa trước | mùa sau, thiếu thì "Tất cả các mùa giải". Không ghi tên Quán quân. */
function SeasonSwitcher({ n }: { n: number }) {
  const prev = getSeason(n - 1);
  const next = getSeason(n + 1);
  const tile = (s: NonNullable<typeof prev>, kicker: string, arrow: "prev" | "next"): SwitchTile => ({
    to: seasonPath(s.season),
    kicker,
    title: `Mùa ${s.season} · ${formatSchoolYear(s.schoolYear)}`,
    cover: <SeasonCover season={s.season} src={coverPhoto(s.season)} />,
    arrow,
  });
  return (
    <PageSwitcher
      label="Chuyển mùa"
      left={prev ? tile(prev, "Mùa trước", "prev") : allSeasonsTile(`Mùa ${n} là mùa đầu tiên`, "prev")}
      right={next ? tile(next, "Mùa sau", "next") : allSeasonsTile(`Mùa ${n} là mùa mới nhất`)}
    />
  );
}

export default function SeasonDetail() {
  const { slug } = useParams();
  const n = Number(slug?.replace("mua-", ""));
  const season = getSeason(n);
  usePageTitle(season && `Mùa ${n} · OSSPEDIA`);
  if (!season) return <NotFound />;

  const { champions, runnersUp, thirds } = podium(n);
  const quals = qualifyingOf(n);
  const semis = semifinalsOf(n);
  const final = finalOf(n);
  const code = season.code;

  const navItems = [
    { id: "tong-quan", label: "Tổng quan" },
    ...(quals.length ? [{ id: "vong-loai", label: "Vòng loại" }] : []),
    ...(semis.length ? [{ id: "ban-ket", label: "Bán kết" }] : []),
    ...(final ? [{ id: "chung-ket", label: "Chung kết" }] : []),
  ];
  const libCount = libraryCount(n);

  return (
    <SeasonContext.Provider value={n}>
      <PageHeader
        breadcrumb={[
          { to: "/wiki", label: "OSSPEDIA" },
          { to: "/wiki/cuoc-thi", label: "Các mùa giải" },
          { label: `Mùa ${n}` },
        ]}
        title={`Olympia Sóc Sơn mùa ${n}`}
        description={`Năm học ${formatSchoolYear(season.schoolYear)} · Chung kết ngày ${formatDate(season.finalDate)}.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {libCount > 0 && (
              <Link
                to={libraryPath(n)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-2 bg-surface/80 px-3.5 py-1.5 text-sm font-semibold text-oss hover:border-oss"
              >
                <PiImages className="size-4" aria-hidden />
                Thư viện ảnh ({libCount})
              </Link>
            )}
            <SeasonNav n={n} />
          </div>
        }
        backdrop={coverPhoto(n) ?? (final ? matchPhoto(final.id) : undefined)}
        titleSize="lg"
      />
      <SectionNav items={navItems} />
      <article className="mx-auto flex max-w-6xl flex-col gap-12 px-5 pt-8 pb-12 md:gap-16 md:pt-10 md:pb-16">
        <section id="tong-quan" aria-label="Tổng quan" className="section-anchor grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_360px] md:gap-10">
          <div className="text-pretty-p min-w-0 space-y-5 text-[17px] leading-[1.75]">
            <p>
              <strong>Olympia Sóc Sơn mùa {n}</strong>, thường được gọi tắt là <strong>{code}</strong>, là mùa giải{" "}
              {seasonOrdinal(n)} của cuộc thi Olympia Sóc Sơn, cuộc thi kiến thức dành cho học sinh Trung học Phổ thông do trường THPT
              Sóc Sơn phối hợp với Olympia Sóc Sơn tổ chức. Cuộc thi bắt đầu từ vòng loại ngày{" "}
              {formatDate(season.startDate)} và trận Chung kết diễn ra ngày {formatDate(season.finalDate)} tại {season.venue}.
            </p>
            <p>
              Đối tượng tham gia là {season.eligibility}.{season.qualifyingNote && ` ${season.qualifyingNote}`} Luật chơi của{" "}
              {code} được mô phỏng dựa theo luật chơi của chương trình
              Đường lên đỉnh Olympia năm thứ {season.rulesBasedOn.join(" và ")}.
            </p>
            {champions.length > 0 && (
              <p>
                Quán quân của {code} là{" "}
                {joinVi(
                  champions.map((c) => (
                    <>
                      <PersonLink id={c.person.id} className="font-semibold" />, học sinh lớp {c.result.class} trường{" "}
                      {getSchool(c.result.school)?.name ?? c.result.school}
                    </>
                  )),
                )}
                .
                {runnersUp.length > 0 && (
                  <>
                    {" "}
                    {runnersUp.length > 1 ? "Đồng Á quân" : "Á quân"} là {joinVi(runnersUp.map(withClass))}.
                  </>
                )}
                {thirds.length > 0 && <> Quý quân là {joinVi(thirds.map(withClass))}.</>}
              </p>
            )}

            {season.notes.length > 0 && (
              <div>
                <h2 className="h3 text-ink">Sự kiện đáng nhớ</h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-oss">
                  {season.notes.map((note) => (
                    <li key={note}>{noBreakRange(note)}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <SeasonInfobox
            code={code}
            schoolYear={season.schoolYear}
            startDate={season.startDate}
            finalDate={season.finalDate}
            hosts={season.hosts}
            champions={champions.map((c) => ({
              id: c.person.id,
              class: c.result.class,
              school: c.result.school,
              season: n,
              photo: championSeasonPhoto(c.person.id, n),
            }))}
          />
        </section>

        <CompetitionSections
          quals={quals}
          semis={semis}
          final={final}
          seededDraw={season.seededDraw}
          qualifyingDate={season.startDate}
          finalCaption={`Các thí sinh trận Chung kết mùa ${n}`}
          qualifyingExtra={<RegistrationBlock key={n} season={n} />}
        />

        <SeasonSwitcher n={n} />
      </article>
    </SeasonContext.Provider>
  );
}
