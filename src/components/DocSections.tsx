import type { ReactNode } from "react";
import MatchCard from "./MatchCard";
import { SEMI_TONE } from "./MatchTable";
import PersonLink from "./PersonLink";
import PersonPhoto from "./PersonPhoto";
import ScrollTable from "./ScrollTable";
import SectionHead from "./SectionHead";
import { EVENT_RESULT_LABEL, eventParticipantPhoto, eventResultMedal, getPerson, schoolName } from "../lib/data";
import { formatDate, formatScoreVi } from "../lib/format";
import { MEDAL_SWATCH } from "../lib/medal";
import type { DocData, DocResult, SiteEvent } from "../types";

const dayLabel = (date?: string | null) => (date ? `Ngày ${formatDate(date)}` : undefined);

/** Tên thí sinh: link hồ sơ nếu có `ossPerson` và người đó có hồ sơ OSSPEDIA, còn lại chữ thường. */
function DocName({ p, className = "" }: { p: { name: string; ossPerson?: string }; className?: string }) {
  return p.ossPerson && getPerson(p.ossPerson) ? (
    <PersonLink id={p.ossPerson} className={`font-semibold ${className}`} />
  ) : (
    <span className={`font-semibold ${className}`}>{p.name}</span>
  );
}

/** Ô "Thí sinh": ảnh tròn 36px + tên; dòng phụ "lớp - trường" (luôn hiện nếu `sub`, nếu không chỉ dưới md). */
function PersonCell({
  event,
  p,
  ring,
  onDark = false,
  sub = "always",
}: {
  event: SiteEvent;
  p: { name: string; class: string; school: string; ossPerson?: string };
  ring?: "on-oss" | "white";
  onDark?: boolean;
  /** "always": dòng phụ luôn hiện; "mobile": chỉ dưới md (bảng có cột Lớp, Trường) */
  sub?: "always" | "mobile";
}) {
  return (
    <div className="flex items-center gap-2.5">
      <PersonPhoto
        decorative
        src={eventParticipantPhoto(event, p)}
        seed={p.ossPerson ?? p.name}
        name={p.name}
        className={`size-9 shrink-0 rounded-full ${ring === "on-oss" ? "ring-2 ring-on-oss" : ring === "white" ? "ring-2 ring-white" : ""}`}
      />
      <div className="min-w-[8rem] whitespace-nowrap md:whitespace-normal">
        <DocName p={p} className={onDark ? "!font-bold !text-on-oss decoration-on-oss focus-visible:outline-on-oss" : ""} />
        <span className={`block text-[13px] ${sub === "mobile" ? "md:hidden" : ""} ${onDark ? "text-on-oss/80" : "text-ink-muted"}`}>
          {p.class} - {schoolName(p.school)}
        </span>
      </div>
    </div>
  );
}

/** Chú thích ⓘ của Bán kết DOC: Nhất trận / Nhì cao điểm nhất. */
function SemiLegend() {
  return (
    <>
      <ul className="chart-legend flex-col gap-2">
        {Object.values(SEMI_TONE).map((t) => (
          <li key={t.label} className="legend-item gap-2">
            <span className={`legend-swatch size-4 rounded-sm ${t.swatch}`} aria-hidden />
            {t.label}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-soft">Thứ tự theo vị trí đứng của thí sinh trong trận.</p>
    </>
  );
}

/** Chú thích ⓘ của Chung kết DOC: vàng / bạc / đồng. */
function FinalLegend() {
  const items = [
    { medal: "gold", label: EVENT_RESULT_LABEL["quan-quan"] },
    { medal: "silver", label: EVENT_RESULT_LABEL["a-quan"] },
    { medal: "bronze", label: EVENT_RESULT_LABEL["quy-quan"] },
  ] as const;
  return (
    <>
      <ul className="chart-legend flex-col gap-2">
        {items.map((it) => (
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

/** Mục lục của trang DOC (Tổng quan · Vòng loại · Bán kết · Chung kết), bỏ mục không có dữ liệu. */
export function docNavItems(doc: DocData) {
  return [
    { id: "tong-quan", label: "Tổng quan" },
    ...(doc.qualifying.length ? [{ id: "vong-loai", label: "Vòng loại" }] : []),
    ...(doc.semifinals.length ? [{ id: "ban-ket", label: "Bán kết" }] : []),
    ...(doc.final.results.length ? [{ id: "chung-ket", label: "Chung kết" }] : []),
  ];
}

/**
 * Các phần thi của sự kiện dạng mùa thi (DOC3, DOC4) như trang mùa OSS (v0.26): Vòng loại (bảng thường, điểm kiểu 62,5),
 * Vòng Bán kết (mỗi trận một `MatchCard`, chỉ cột Kết quả, người vào Chung kết tô theo `SEMI_TONE`),
 * Trận Chung kết (bảng huy chương, ảnh trao giải bên cạnh). Không có điểm Bán kết / Chung kết nên không có biểu đồ.
 */
export default function DocSections({ event, doc, award }: { event: SiteEvent; doc: DocData; award?: { src: string; caption: string } }) {
  // Người vào Chung kết: người Nhất mỗi trận + người Nhì cao nhất (xác định bằng việc có tên trong Chung kết)
  const finalists = new Set(doc.final.results.map((r) => r.name));
  const semiTone = (r: DocResult) => {
    if (!finalists.has(r.name)) return undefined;
    return r.result === "giai-nhat" ? SEMI_TONE.winner : SEMI_TONE.bestSecond;
  };
  const semiDates = new Set(doc.semifinals.map((m) => m.date ?? ""));
  const semiSameDay = semiDates.size === 1 && !semiDates.has("");

  const resultHead: ReactNode = (
    <tr>
      <th scope="col" className="sticky-start">
        Thí sinh
      </th>
      <th scope="col" className="sticky-end text-right">
        Kết quả
      </th>
    </tr>
  );

  return (
    <>
      {doc.qualifying.length > 0 && (
        <section id="vong-loai" className="section-anchor">
          <SectionHead title="Vòng loại" date={dayLabel(doc.qualifyingDate)} />
          <p className="text-pretty mt-3 max-w-[820px] text-ink-soft">{doc.qualifying.length} thí sinh có kết quả cao nhất vào vòng Bán kết.</p>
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
                  {doc.qualifying.map((q) => (
                    <tr key={q.name}>
                      <td className="num num-start font-display font-bold">{q.rank}</td>
                      <td className="sticky-start">
                        <PersonCell event={event} p={q} sub="mobile" />
                      </td>
                      <td className="hidden md:table-cell">{q.class}</td>
                      <td className="hidden md:table-cell">{schoolName(q.school)}</td>
                      <td className="num font-display font-bold">{formatScoreVi(q.score)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollTable>
          </div>
        </section>
      )}

      {doc.semifinals.length > 0 && (
        <section id="ban-ket" className="section-anchor">
          <SectionHead
            title="Vòng Bán kết"
            legend={{ label: "Chú thích bảng Bán kết", body: <SemiLegend /> }}
            date={semiSameDay ? dayLabel(doc.semifinals[0].date) : undefined}
          />
          <div className="mt-5 space-y-5">
            {doc.semifinals.map((m) => (
              <MatchCard key={m.no} id={`ban-ket-${m.no}`} title={`Bán kết ${m.no}`} date={semiSameDay ? undefined : dayLabel(m.date)}>
                <ScrollTable>
                  <table className="card-table">
                    <thead>{resultHead}</thead>
                    <tbody>
                      {m.results.map((r) => {
                        const tone = semiTone(r);
                        const onDark = tone?.tone === "winner";
                        return (
                          <tr key={r.name} data-tone={tone?.tone}>
                            <td className="sticky-start">
                              <PersonCell event={event} p={r} ring={onDark ? "on-oss" : undefined} onDark={onDark} />
                              {tone && <span className="sr-only">. {tone.label}</span>}
                            </td>
                            <td className="sticky-end text-right font-semibold whitespace-nowrap">{EVENT_RESULT_LABEL[r.result]}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </ScrollTable>
              </MatchCard>
            ))}
          </div>
        </section>
      )}

      {doc.final.results.length > 0 && (
        <section id="chung-ket" className="section-anchor">
          <SectionHead title="Trận Chung kết" legend={{ label: "Chú thích bảng Chung kết", body: <FinalLegend /> }} date={dayLabel(doc.final.date)} />
          <div className="mt-5">
            <MatchCard photo={award} layout="award">
              <ScrollTable className="flex flex-col [&>div]:flex-1">
                <table className="card-table is-medal h-full">
                  <thead>{resultHead}</thead>
                  <tbody>
                    {doc.final.results.map((r) => {
                      const medal = eventResultMedal(r.result) ?? undefined;
                      return (
                        <tr key={r.name} className={medal ? "medal-row on-light" : undefined} data-medal={medal} data-tone={medal ? "medal" : undefined}>
                          <td className="sticky-start">
                            <PersonCell event={event} p={r} ring={medal ? "white" : undefined} />
                          </td>
                          <td className="sticky-end text-right font-bold whitespace-nowrap">{EVENT_RESULT_LABEL[r.result]}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </ScrollTable>
            </MatchCard>
          </div>
        </section>
      )}
    </>
  );
}
