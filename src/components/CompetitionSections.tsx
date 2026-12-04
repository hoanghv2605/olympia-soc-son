import { Fragment, type ReactNode } from "react";
import ClimbChart from "./ClimbChart";
import MatchCard, { ZoomPhoto } from "./MatchCard";
import MatchTable, { FinalLegendBody, ScoreText, SemiLegendBody } from "./MatchTable";
import PersonAvatar from "./PersonAvatar";
import PersonLink from "./PersonLink";
import RelatedStories from "./RelatedStories";
import ScrollTable from "./ScrollTable";
import SectionHead from "./SectionHead";
import WinnerBand from "./WinnerBand";
import { useCompetition } from "../lib/competitionContext";
import { matchCode, matchPhoto, roundLabel } from "../lib/data";
import { formatDate, formatSchoolYear } from "../lib/format";
import { useMediaQuery } from "../lib/hooks";
import type { Match, QualifyingEntry } from "../types";

function Pending() {
  return <span className="font-normal text-ink-muted">Đang cập nhật</span>;
}

/** Quán quân hiển thị ở khung thông tin. */
export interface InfoChampion {
  id: string;
  class: string;
  school: string;
  /** Mùa (để lấy ảnh đúng mùa) */
  season?: number;
  /** Ảnh riêng cho dải Quán quân (trang mùa: ảnh win đúng mùa, `championSeasonPhoto`) */
  photo?: string;
}

/** "Tên (Bán kết + Chung kết)" → tên + phần trong ngoặc "(Bán kết, Chung kết)" chữ thường màu `ink-muted`. */
export function HostLine({ text }: { text: string }) {
  const m = /^(.*?)\s*\((.+)\)\s*$/.exec(text);
  if (!m) return <>{text}</>;
  return (
    <>
      {m[1]} <span className="font-normal text-ink-muted">({m[2].replace(/\s*\+\s*/g, ", ")})</span>
    </>
  );
}

/** Khung thông tin (v0.26): nền `surface`, viền `line`, bo 20px; dải người thắng ở đầu (nếu có) rồi bảng 2 cột. */
export function InfoCard({ band, rows, className = "" }: { band?: ReactNode; rows: { label: string; value: ReactNode }[]; className?: string }) {
  return (
    <aside className={`overflow-hidden rounded-[20px] border border-line bg-surface ${className}`.trim()} aria-label="Thông tin nhanh">
      {band}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2.5 px-5 py-4 text-sm">
        {rows.map((r) => (
          <Fragment key={r.label}>
            <dt className="text-ink-muted">{r.label}</dt>
            <dd className="font-semibold text-ink">{r.value}</dd>
          </Fragment>
        ))}
      </dl>
    </aside>
  );
}

/**
 * Khung thông tin nhanh của một mùa. Trường trống (null, mảng rỗng) hiện "Đang cập nhật".
 * `extraRows`: thêm dòng ở cuối (vd Đơn vị tổ chức).
 */
export function SeasonInfobox({
  code,
  schoolYear,
  startDate,
  finalDate,
  hosts,
  champions,
  extraRows,
  className = "",
}: {
  code: string;
  schoolYear: string;
  startDate: string | null;
  finalDate: string | null;
  hosts: string[];
  champions: InfoChampion[];
  extraRows?: { label: string; value: ReactNode }[];
  className?: string;
}) {
  const comp = useCompetition();
  const time =
    startDate && finalDate ? `${formatDate(startDate)} – ${formatDate(finalDate)}` : startDate ? formatDate(startDate) : finalDate ? formatDate(finalDate) : null;
  const band = champions.map((c) => (
    <WinnerBand
      key={c.id}
      label="Quán quân"
      name={comp.personName(c.id)}
      detail={`Lớp ${c.class} · ${comp.schoolName(c.school)}`}
      to={comp.personTo(c.id)}
      photo={c.photo ?? comp.avatar(c.id, c.season)}
      seed={c.id}
    />
  ));
  return (
    <InfoCard
      className={className}
      band={band.length ? band : undefined}
      rows={[
        { label: "Tên khác", value: code },
        { label: "Năm học", value: formatSchoolYear(schoolYear) },
        { label: "Thời gian", value: time ? <span className="tabular-nums">{time}</span> : <Pending /> },
        {
          label: "Dẫn chương trình",
          value: hosts.length ? (
            <ul className="space-y-1">
              {hosts.map((h) => (
                <li key={h}>
                  <HostLine text={h} />
                </li>
              ))}
            </ul>
          ) : (
            <Pending />
          ),
        },
        ...(champions.length ? [] : [{ label: "Quán quân", value: <Pending /> }]),
        ...(extraRows ?? []),
      ]}
    />
  );
}

/**
 * Đoạn văn chỉ được ngắt giữa các cụm: mỗi cụm `nowrap`, giữa các cụm là dấu cách thường.
 * Từ `sm` mỗi phần (`lines[i]`) là một dòng riêng; dưới `sm` các phần nối nhau bằng dấu cách.
 */
function ChunkedLines({ lines, className = "" }: { lines: string[][]; className?: string }) {
  return (
    <p className={className}>
      {lines.map((chunks, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="sm:block">
            {chunks.map((c, j) => (
              <Fragment key={j}>
                {j > 0 && " "}
                <span className="whitespace-nowrap">{c}</span>
              </Fragment>
            ))}
          </span>
        </Fragment>
      ))}
    </p>
  );
}

/** "Ngày dd/mm/yyyy" hoặc undefined. */
const dayLabel = (date?: string | null) => (date ? `Ngày ${formatDate(date)}` : undefined);

/**
 * Các phần thi của một mùa (v0.26), theo thứ tự: Vòng loại, Vòng Bán kết (mỗi trận một `MatchCard`), Trận Chung kết
 * (bảng huy chương, rồi biểu đồ | ảnh). Phần nào rỗng thì ẩn. Mỗi phần là một `section` con trực tiếp, nơi gọi lo khoảng cách.
 */
export default function CompetitionSections({
  quals,
  semis,
  final,
  seededDraw,
  qualifyingDate,
  finalCaption,
  qualifyingExtra,
}: {
  quals: QualifyingEntry[];
  semis: Match[];
  final?: Match;
  seededDraw: boolean;
  /** Ngày Vòng loại (trang mùa: `startDate`) */
  qualifyingDate?: string | null;
  /** Chú thích ảnh Chung kết, vd "Các thí sinh trận Chung kết mùa 10" */
  finalCaption: string;
  /** Khối thêm giữa đoạn dẫn và bảng Vòng loại (trang mùa OSS: số liệu đăng kí) */
  qualifyingExtra?: ReactNode;
}) {
  const comp = useCompetition();
  // Bán kết: các trận cùng ngày thì ghi một ngày ở hàng tiêu đề; khác ngày thì ghi trong từng ô trận
  const semiDates = new Set(semis.map((m) => m.date ?? ""));
  const semiSameDay = semiDates.size === 1 && !semiDates.has("");
  const finalPhoto = final ? matchPhoto(final.id) : undefined;
  const wide = useMediaQuery("(min-width: 1000px)");

  return (
    <>
      {quals.length > 0 && (
        <section id="vong-loai" className="section-anchor">
          <SectionHead title="Vòng loại" date={dayLabel(qualifyingDate)} />
          <ChunkedLines
            className="mt-3 max-w-[820px] text-ink-soft"
            lines={[
              [`${quals.length} thí sinh có kết quả cao nhất`, "vào vòng Bán kết."],
              ...(seededDraw
                ? [
                    ["Các thí sinh được chia vào 3 trận Bán kết", "bằng bốc thăm theo nhóm hạt giống:"],
                    ["nhóm 1 gồm hạng 1–3,", "nhóm 2 hạng 4–6,", "nhóm 3 hạng 7–9,", "nhóm 4 hạng 10–12."],
                  ]
                : []),
            ]}
          />
          {qualifyingExtra}
          <div className="table-box mt-5">
            <ScrollTable>
              <table className="card-table md:min-w-[36rem]">
                <thead>
                  <tr>
                    <th scope="col" className="num num-start w-16">
                      Hạng
                    </th>
                    <th scope="col" className="sticky-start">
                      Thí sinh
                    </th>
                    <th scope="col" className="hidden md:table-cell">
                      Lớp
                    </th>
                    <th scope="col" className="hidden md:table-cell">
                      Trường
                    </th>
                    <th scope="col" className="num">
                      Điểm
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {quals.map((q) => (
                    <tr key={q.person}>
                      <td className="num num-start font-display font-bold">{q.rank}</td>
                      <td className="sticky-start">
                        <div className="flex items-center gap-2.5">
                          <PersonAvatar id={q.person} photo={{ season: q.season }} />
                          <div className="min-w-0 whitespace-nowrap md:whitespace-normal">
                            <PersonLink id={q.person} className="font-semibold" />
                            {/* Dưới md: "{lớp} - {trường}" thành dòng nhỏ (cột Lớp, Trường bị ẩn) */}
                            <span className="block text-[13px] text-ink-muted md:hidden">
                              {q.class} - {comp.schoolName(q.school)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell">{q.class}</td>
                      <td className="hidden md:table-cell">{comp.schoolName(q.school)}</td>
                      <td className="num font-display font-bold">
                        <ScoreText value={q.score} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollTable>
          </div>
          <RelatedStories season={quals[0].season} code="vl" />
        </section>
      )}

      {semis.length > 0 && (
        <section id="ban-ket" className="section-anchor">
          <SectionHead
            title="Vòng Bán kết"
            legend={{ label: "Chú thích bảng Bán kết", body: <SemiLegendBody /> }}
            date={semiSameDay ? dayLabel(semis[0].date) : undefined}
          />
          <div className="mt-5 space-y-5">
            {semis.map((m) => {
              const photo = matchPhoto(m.id);
              return (
                <MatchCard
                  key={m.id}
                  id={`ban-ket-${m.number}`}
                  title={roundLabel(m)}
                  date={semiSameDay ? undefined : dayLabel(m.date)}
                  photo={photo ? { src: photo, caption: `Các thí sinh của trận Bán kết ${m.number}` } : undefined}
                  footer={<RelatedStories season={m.season} code={matchCode(m)} />}
                >
                  <MatchTable match={m} />
                </MatchCard>
              );
            })}
          </div>
        </section>
      )}

      {final && (
        <section id="chung-ket" className="section-anchor">
          <SectionHead title="Trận Chung kết" legend={{ label: "Chú thích bảng Chung kết", body: <FinalLegendBody /> }} date={dayLabel(final.date)} />
          <div className="table-box mt-5">
            <MatchTable match={final} boxed />
          </div>
          {/* v0.27: biểu đồ ~38% (dạng hẹp-cao) | ảnh ~62% giữ đúng 3:2 để không mất mặt thí sinh ở 2 mép; dưới 1000px xếp dọc */}
          <div className={`mt-5 grid gap-5 ${finalPhoto ? "min-[1000px]:grid-cols-[minmax(0,2fr)_minmax(0,3.2fr)]" : ""}`}>
            {finalPhoto && wide ? (
              // Ô biểu đồ cao đúng bằng ảnh 3:2: nội dung đặt tuyệt đối, biểu đồ co theo chỗ còn lại
              <div className="relative rounded-[20px] border border-line bg-surface">
                <div className="absolute inset-[22px]">
                  <ClimbChart match={final} tall />
                </div>
              </div>
            ) : (
              <div className="rounded-[20px] border border-line bg-surface p-5 md:p-[22px]">
                <ClimbChart match={final} />
              </div>
            )}
            {finalPhoto && (
              <ZoomPhoto src={finalPhoto} caption={finalCaption} rounded="rounded-[20px]" className="aspect-[3/2] self-start" />
            )}
          </div>
          <RelatedStories season={final.season} code={matchCode(final)} />
        </section>
      )}
    </>
  );
}
