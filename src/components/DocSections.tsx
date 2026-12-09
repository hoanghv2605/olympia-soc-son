import type { ReactNode } from "react";
import { CoverPlaceholder } from "./EventCover";
import MatchCard from "./MatchCard";
import { SEMI_TONE } from "./MatchTable";
import PersonLink from "./PersonLink";
import PersonPhoto from "./PersonPhoto";
import Placeholder from "./Placeholder";
import ScrollTable from "./ScrollTable";
import SectionHead from "./SectionHead";
import { EVENT_RESULT_LABEL, eventParticipantPhoto, eventResultMedal, getPerson, schoolName } from "../lib/data";
import { formatDate, formatScoreVi } from "../lib/format";
import { MEDAL_SWATCH } from "../lib/medal";
import type { DocData, DocResult, SiteEvent } from "../types";

const dayLabel = (date?: string | null) => (date ? `Ngày ${formatDate(date)}` : undefined);
const SOON = "Sắp diễn ra";

/** 4 hàng giữ chỗ của trận chưa diễn ra (mùa đang diễn ra): ảnh tròn giữ chỗ, "Chưa xác định", không kết quả. */
function PendingRows({ seed }: { seed: string }) {
  return (
    <>
      {[1, 2, 3, 4].map((pos) => (
        <tr key={pos}>
          <td className="sticky-start">
            <div className="flex items-center gap-2.5">
              <span className="relative block size-9 shrink-0 overflow-hidden rounded-full">
                <Placeholder seed={`${seed}-${pos}`} name="" />
              </span>
              <span className="whitespace-nowrap text-ink-muted">Chưa xác định</span>
            </div>
          </td>
          <td className="sticky-end" />
        </tr>
      ))}
    </>
  );
}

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
    ...(doc.final ? [{ id: "chung-ket", label: "Chung kết" }] : []),
  ];
}

/**
 * Các phần thi của sự kiện dạng mùa thi (DOC1–DOC5) như trang mùa OSS (v0.26): Vòng loại (bảng thường, điểm kiểu 62,5),
 * Vòng Bán kết (mỗi trận một `MatchCard`, chỉ cột Kết quả, người vào Chung kết tô theo `SEMI_TONE`),
 * Trận Chung kết (bảng huy chương, ảnh trao giải bên cạnh). Không có điểm Bán kết / Chung kết nên không có biểu đồ.
 * Mùa đang diễn ra: trận có mặt mà `results: []` thành ô tạm (4 hàng "Chưa xác định", ô ảnh giữ chỗ, ngày hoặc "Sắp diễn ra");
 * điền kết quả vào file dữ liệu là bảng thật tự thay vào. `semifinals: []` / không có `final` thì ẩn mục.
 */
export default function DocSections({ event, doc, award }: { event: SiteEvent; doc: DocData; award?: { src: string; caption: string } }) {
  // Người vào Chung kết: người Nhất mỗi trận + người Nhì cao nhất (xác định bằng việc có tên trong Chung kết)
  const final = doc.final;
  const finalPending = !!final && final.results.length === 0;
  // Chung kết đã có tên người vào nhưng chưa ai có kết quả: bảng thật, cột Kết quả trống, chưa có ảnh trao giải
  const finalUnresolved = !!final && final.results.length > 0 && final.results.every((r) => !r.result);
  const finalists = new Set([...(final?.results ?? []).map((r) => r.name), ...(doc.finalists ?? [])]);
  const photoPlaceholder = <CoverPlaceholder type={event.type} index={event.stt} />;
  const semiTone = (r: DocResult) => {
    if (!finalists.has(r.name)) return undefined;
    return r.result === "giai-nhat" ? SEMI_TONE.winner : SEMI_TONE.bestSecond;
  };
  const semiDates = new Set(doc.semifinals.map((m) => m.date ?? ""));
  const semiSameDay = semiDates.size === 1 && !semiDates.has("");
  // ⓘ Bán kết giải nghĩa màu nổi (dựa vào người vào Chung kết, `finalists` hoặc tên trong Chung kết): chỉ hiện khi đã có người nào
  const semiHasReal = doc.semifinals.some((m) => m.results.length > 0) && finalists.size > 0;
  // Chưa trận nào có ngày mà có trận chưa diễn ra: ghi "Sắp diễn ra" ở tiêu đề mục
  const semiHeadDate = semiSameDay
    ? dayLabel(doc.semifinals[0].date)
    : doc.semifinals.every((m) => !m.date) && doc.semifinals.some((m) => m.results.length === 0)
      ? SOON
      : undefined;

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
            legend={semiHasReal ? { label: "Chú thích bảng Bán kết", body: <SemiLegend /> } : undefined}
            date={semiHeadDate}
          />
          <div className="mt-5 space-y-5">
            {doc.semifinals.map((m) => {
              const pending = m.results.length === 0;
              return (
                <MatchCard
                  key={m.no}
                  id={`ban-ket-${m.no}`}
                  title={`Bán kết ${m.no}`}
                  date={semiHeadDate ? undefined : (dayLabel(m.date) ?? (pending ? SOON : undefined))}
                  photoPlaceholder={pending ? photoPlaceholder : undefined}
                >
                  <ScrollTable>
                    <table className="card-table">
                      <thead>{resultHead}</thead>
                      <tbody>
                        {pending && <PendingRows seed={`${event.id}-bk${m.no}`} />}
                        {m.results.map((r) => {
                          const tone = semiTone(r);
                          const onDark = tone?.tone === "winner";
                          return (
                            <tr key={r.name} data-tone={tone?.tone}>
                              <td className="sticky-start">
                                <PersonCell event={event} p={r} ring={onDark ? "on-oss" : undefined} onDark={onDark} />
                                {tone && <span className="sr-only">. {tone.label}</span>}
                              </td>
                              <td className="sticky-end text-right font-semibold whitespace-nowrap">{r.result ? EVENT_RESULT_LABEL[r.result] : ""}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </ScrollTable>
                </MatchCard>
              );
            })}
          </div>
        </section>
      )}

      {final && (
        <section id="chung-ket" className="section-anchor">
          <SectionHead
            title="Trận Chung kết"
            legend={finalPending || finalUnresolved ? undefined : { label: "Chú thích bảng Chung kết", body: <FinalLegend /> }}
            date={dayLabel(final.date) ?? (finalPending || finalUnresolved ? SOON : undefined)}
          />
          <div className="mt-5">
            <MatchCard photo={award} photoPlaceholder={finalPending || finalUnresolved ? photoPlaceholder : undefined} layout="award">
              <ScrollTable className="flex flex-col [&>div]:flex-1">
                <table className={`card-table h-full ${finalPending ? "" : "is-medal"}`}>
                  <thead>{resultHead}</thead>
                  <tbody>
                    {finalPending && <PendingRows seed={`${event.id}-ck`} />}
                    {final.results.map((r) => {
                      const medal = (r.result && eventResultMedal(r.result)) || undefined;
                      return (
                        <tr key={r.name} className={medal ? "medal-row on-light" : undefined} data-medal={medal} data-tone={medal ? "medal" : undefined}>
                          <td className="sticky-start">
                            <PersonCell event={event} p={r} ring={medal ? "white" : undefined} />
                          </td>
                          <td className="sticky-end text-right font-bold whitespace-nowrap">{r.result ? EVENT_RESULT_LABEL[r.result] : ""}</td>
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
