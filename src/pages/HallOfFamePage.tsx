import { useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import type { IconType } from "react-icons";
import {
  PiChartBar,
  PiClipboardText,
  PiFlagCheckered,
  PiLightning,
  PiPuzzlePiece,
  PiRepeat,
  PiRocketLaunch,
  PiTelevisionSimple,
  PiTrophy,
} from "react-icons/pi";
import FinalistStrips from "../components/FinalistStrips";
import IconLabel from "../components/IconLabel";
import Laurel from "../components/Laurel";
import PersonLink from "../components/PersonLink";
import PersonPhoto from "../components/PersonPhoto";
import ResultBadge from "../components/ResultBadge";
import {
  BOARD_SECTIONS,
  OLYMPIA_STAGES,
  RECORD_FIELDS,
  RECORD_LABEL,
  boardPath,
  championPhoto,
  championRuns,
  matchPath,
  olympiaContestantCount,
  olympiaLaurelCount,
  olympiaOnlyStoryPath,
  olympiaStageRows,
  olympiaTvBridgeCount,
  ossSeasonsOf,
  personPath,
  personPhoto,
  roundLabel,
  seasonPath,
  seasons,
  topRecords,
  type BoardSection,
  type RecordField,
} from "../lib/data";
import { useDeepLink } from "../lib/deepLink";
import { nameLines } from "../lib/format";
import { medalOf } from "../lib/medal";
import type { OlympiaPeriod } from "../types";
import { usePageTitle } from "../lib/hooks";

const RECORD_ICON: Record<RecordField, IconType> = {
  vl: PiClipboardText,
  kd: PiLightning,
  vcnv: PiPuzzlePiece,
  tt: PiRocketLaunch,
  vd: PiFlagCheckered,
  total: PiTrophy,
};

/** 4 mục lớn: nút nhảy ở đầu trang dùng cùng icon và tên với tiêu đề mục. */
const SECTIONS: { id: BoardSection; label: string; icon: IconType }[] = [
  { id: "hall-of-fame", label: "Hall of Fame", icon: PiTrophy },
  { id: "olympia", label: "Đường lên đỉnh Olympia", icon: PiTelevisionSimple },
  { id: "ky-luc", label: "Kỷ lục", icon: PiChartBar },
  { id: "chung-ket-lien-tiep", label: "Chung kết 2 năm liên tiếp", icon: PiRepeat },
];
const ICON_OF = Object.fromEntries(SECTIONS.map((s) => [s.id, s.icon])) as Record<BoardSection, IconType>;

/** Tiêu đề mục (v0.29): clamp(1.7rem, 2.8vw, 2.3rem), đậm 750, icon 28px `oss`. */
function SectionTitle({ id, children }: { id: BoardSection; children: ReactNode }) {
  return (
    <h2 className="board-h2">
      <IconLabel icon={ICON_OF[id]} iconClass="size-7 text-oss">
        {children}
      </IconLabel>
    </h2>
  );
}

// ===== Hall of Fame: xếp theo dòng mùa (v0.29) =====

function ChampionsSection() {
  const runs = championRuns();
  const cols = seasons.length;
  return (
    <section id="hall-of-fame" className="board-sec">
      <div className="hof-board">
        <h2 className="hof-board-h">
          <IconLabel icon={PiTrophy} iconClass="size-[30px]">
            Hall of Fame
          </IconLabel>
        </h2>
        {/* Mỗi người đứng trên đúng các mùa vô địch; vô địch 2 mùa liền chiếm 2 cột */}
        <ol className="hof-grid" style={{ "--hof-cols": cols } as CSSProperties}>
          {runs.map(({ person, start, span, seasons: won }) => {
            const [top, bottom] = nameLines(person.name);
            const wonText = won.join(", ");
            return (
              <li key={`${person.id}-${start}`} style={{ "--hof-col": `${start} / span ${span}` } as CSSProperties}>
                <Link to={personPath(person.id)} className="hof-cell">
                  <span className="hof-lr">
                    <Laurel className="hof-laurel" />
                    <span className="hof-photo">
                      <PersonPhoto decorative src={championPhoto(person.id)} seed={person.id} name={person.name} className="size-full" />
                    </span>
                  </span>
                  <span className="hof-name">
                    <span>{top}</span> <span>{bottom}</span>
                  </span>
                  <span className="hof-seasons" aria-hidden>
                    {`Mùa ${wonText}`}
                  </span>
                  <span className="sr-only">{`Quán quân mùa ${wonText}`}</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <ol className="hof-tl" aria-hidden style={{ "--hof-cols": cols } as CSSProperties}>
          {seasons.map((s) => (
            <li key={s.season}>
              <span>{s.season}</span>
            </li>
          ))}
        </ol>
        <p className="hof-cap" aria-hidden>
          Mùa giải
        </p>
      </div>
    </section>
  );
}

// ===== THPT Sóc Sơn tại Đường lên đỉnh Olympia: bảng "Đường lên đỉnh" (v0.29) =====

const PERIODS: { id: OlympiaPeriod; label: string }[] = [
  { id: "all", label: "Toàn bộ" },
  { id: "oss", label: "Từ OSS" },
];

function OlympiaSection() {
  const [period, setPeriod] = useState<OlympiaPeriod>("all");
  const rows = olympiaStageRows("soc-son", period);

  return (
    <section id="olympia" className="board-sec">
      <SectionTitle id="olympia">THPT Sóc Sơn tại Đường lên đỉnh Olympia</SectionTitle>

      <div className="board-bar">
        <p className="flex flex-wrap gap-2" aria-live="polite">
          <span className="stat-pill">
            <strong className="text-ink tabular-nums">{olympiaContestantCount("soc-son", period)}</strong> thí sinh
          </span>
          <span className="stat-pill">
            <strong className="text-ink tabular-nums">{olympiaLaurelCount("soc-son", period)}</strong> vòng nguyệt quế
          </span>
          <span className="stat-pill">
            <strong className="text-ink tabular-nums">{olympiaTvBridgeCount("soc-son", period)}</strong> cầu truyền hình
          </span>
        </p>
        <div role="group" aria-label="Phạm vi thí sinh" className="view-toggle">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stage-box">
        <table className="stage-table">
          <caption className="sr-only">
            Kết quả cao nhất ở từng chặng của thí sinh THPT Sóc Sơn tại Đường lên đỉnh Olympia
          </caption>
          <thead>
            <tr>
              <th scope="col" className="stage-who">
                Thí sinh
              </th>
              {OLYMPIA_STAGES.map((s) => (
                <th key={s.id} scope="col">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ person, year, isOss, stages }) => {
              const done = OLYMPIA_STAGES.map((s) => stages[s.id] !== null);
              const first = done.indexOf(true);
              const last = done.lastIndexOf(true);
              const to = isOss ? personPath(person.id) : olympiaOnlyStoryPath(person.id);
              const oss = ossSeasonsOf(person.id);
              const sub = `Năm thứ ${year}${oss.length ? ` · OSS mùa ${oss.join(", ")}` : ""}`;
              const who = (
                <>
                  <PersonPhoto
                    decorative
                    src={personPhoto(person.id, { olympia: true })}
                    seed={person.id}
                    name={person.name}
                    className="size-10 shrink-0 rounded-full"
                  />
                  <span className="min-w-0">
                    <span className="stage-name">{person.name}</span>
                    <span className="stage-sub">{sub}</span>
                  </span>
                </>
              );
              return (
                <tr key={`${person.id}-${year}`}>
                  <th scope="row">
                    {/* Người chỉ dự Đường lên đỉnh Olympia không có hồ sơ: link bài Human of OSS nếu có, không thì chữ thường */}
                    {to ? (
                      <Link to={to} className="stage-person is-link">
                        {who}
                      </Link>
                    ) : (
                      <span className="stage-person">{who}</span>
                    )}
                  </th>
                  {OLYMPIA_STAGES.map((s, i) => {
                    const result = stages[s.id];
                    const track =
                      first === last ? undefined : i === first ? "start" : i === last ? "end" : i > first && i < last ? "mid" : undefined;
                    return (
                      <td key={s.id} className="stage-cell" data-track={track} data-label={s.short}>
                        {result ? (
                          <ResultBadge medal={medalOf(result)}>{result}</ResultBadge>
                        ) : (
                          <span className="stage-dot" role="img" aria-label="Chưa thi chặng này" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ===== Kỷ lục =====

function RecordsSection({ linked }: { linked: { key: string; field: RecordField | null } }) {
  // Vào trang không có ?o= thì mở sẵn ô Tổng điểm (v0.29)
  const [openField, setOpenField] = useState<RecordField | null>(linked.field ?? "total");
  // Mở lại đúng ô khi địa chỉ đổi (đặt ngay trong lúc render để bảng có mặt trước khi cuộn tới)
  const [seenKey, setSeenKey] = useState(linked.key);
  if (seenKey !== linked.key) {
    setSeenKey(linked.key);
    if (linked.field) setOpenField(linked.field);
  }
  const tables = Object.fromEntries(RECORD_FIELDS.map((f) => [f, topRecords(f, 10)])) as Record<
    RecordField,
    ReturnType<typeof topRecords>
  >;
  const rows = openField ? tables[openField] : [];

  return (
    <section id="ky-luc" className="board-sec">
      <SectionTitle id="ky-luc">Kỷ lục</SectionTitle>
      <p className="board-note">Bấm vào từng ô để xem top 10. Bằng điểm thì cùng hạng.</p>

      <ul className="record-grid">
        {RECORD_FIELDS.map((f) => {
          const holders = tables[f].filter((r) => r.rank === 1);
          const shown = holders.slice(0, 2).map((r) => r.person.name);
          const expanded = openField === f;
          const Icon = RECORD_ICON[f];
          return (
            <li key={f}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls="record-panel"
                onClick={() => setOpenField(expanded ? null : f)}
                className="record-tile"
              >
                <span className="record-tile-label">
                  <Icon aria-hidden className="record-tile-icon" />
                  {RECORD_LABEL[f]}
                </span>
                <span className="record-tile-value font-display">{holders[0]?.value ?? "–"}</span>
                <span className="record-tile-holders">
                  {shown.join(", ")}
                  {holders.length > 2 && ` +${holders.length - 2}`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div id="record-panel" aria-live="polite" className="scroll-mt-24">
        {openField && (
          <div className="record-box">
            <table className="record-table">
              <caption>{`Top 10: ${RECORD_LABEL[openField]}`}</caption>
              <thead>
                <tr>
                  <th scope="col" className="record-rank-col">
                    Hạng
                  </th>
                  <th scope="col">Thí sinh</th>
                  <th scope="col" className="record-season-col">
                    Mùa
                  </th>
                  <th scope="col" className="record-match-col">
                    Trận
                  </th>
                  <th scope="col" className="record-value-col">
                    Điểm
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const medal = medalOf(r.rank);
                  const seasonLink = (
                    <Link to={seasonPath(r.season)} className="hover:text-oss hover:underline">
                      {`Mùa ${r.season}`}
                    </Link>
                  );
                  const matchLink = (
                    <Link to={matchPath(r.season, r.match)} className="record-match-link">
                      {roundLabel(r.match)}
                    </Link>
                  );
                  return (
                    <tr key={`${r.person.id}-${r.season}-${r.match?.id ?? "vl"}`}>
                      <td>
                        <span className={`record-rank${medal ? ` is-${medal}` : ""}`}>{r.rank}</span>
                      </td>
                      <td>
                        <PersonLink id={r.person.id} />
                        {/* Điện thoại: cột Mùa, Trận thành dòng nhỏ dưới tên */}
                        <span className="record-sub">
                          {seasonLink}
                          <span aria-hidden>·</span>
                          <span className="inline-block py-1">{matchLink}</span>
                        </span>
                      </td>
                      <td className="record-season-col">{seasonLink}</td>
                      <td className="record-match-col">{matchLink}</td>
                      <td className="record-value">{r.value}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default function HallOfFamePage() {
  usePageTitle("Bảng vàng · Olympia Sóc Sơn");
  // ?muc=… cuộn tới đúng mục; ?muc=ky-luc&o=total mở sẵn bảng top 10 của ô đó
  const [params] = useSearchParams();
  const { key } = useLocation();
  const section = BOARD_SECTIONS.find((s) => s === params.get("muc"));
  const field = (section === "ky-luc" && RECORD_FIELDS.find((f) => f === params.get("o"))) || null;
  useDeepLink(field ? "record-panel" : section);
  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
      {/* Đầu trang sáng (v0.29), cỡ chữ như OSSPEDIA */}
      <header className="pt-12 md:pt-16">
        <h1 className="osspedia-h1 text-ink">Bảng vàng</h1>
        {/* Chỉ xuống dòng giữa 3 cụm */}
        <p className="mt-5 max-w-[780px] text-[18px] leading-[1.6] text-ink-soft">
          <span className="inline-block">Quán quân các mùa,</span>{" "}
          <span className="inline-block">thành tích tại Đường lên đỉnh Olympia</span>{" "}
          <span className="inline-block">và các kỷ lục điểm số.</span>
        </p>
        {/* Nút nhảy tới mục: dùng ?muc= (cùng cơ chế đường dẫn tới mục) vì HashRouter không dùng được #neo */}
        <nav aria-label="Các mục của Bảng vàng">
          <ul className="board-jumps">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <Link to={boardPath(id)} replace className="board-jump">
                  <Icon aria-hidden className="board-jump-icon" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <ChampionsSection />

      <OlympiaSection />

      {/* Ghép cả tham số: đổi hash bằng tay (sửa địa chỉ) thì `key` vẫn là "default" */}
      <RecordsSection linked={{ key: `${key}|${params.toString()}`, field }} />

      {/* ===== Các thí sinh vào Chung kết 2 năm liên tiếp ===== */}
      <section id="chung-ket-lien-tiep" className="board-sec">
        <SectionTitle id="chung-ket-lien-tiep">Các thí sinh vào Chung kết 2 năm liên tiếp</SectionTitle>
        <div className="mt-6">
          <FinalistStrips />
        </div>
      </section>
    </div>
  );
}
