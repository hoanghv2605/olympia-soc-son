import PersonAvatar from "./PersonAvatar";
import PersonLink from "./PersonLink";
import ScrollTable from "./ScrollTable";
import { useCompetition } from "../lib/competitionContext";
import { PLACEMENT_LABEL, tiebreakInfo } from "../lib/data";
import { formatScore, joinViText, noBreakRange, scoreAria } from "../lib/format";
import { MEDAL_SWATCH } from "../lib/medal";
import type { Match, MatchResult } from "../types";

/** Nhì cao điểm nhất: người hạng Nhì vẫn được vào Chung kết. */
function isBestSecond(r: MatchResult) {
  return r.rank === 2 && !!r.advanced;
}

/**
 * Kiểu dòng Bán kết, dùng chung cho bảng và dòng chú thích màu (CSS trong index.css theo `data-tone`):
 * Nhất trận: nền oss, chữ trắng; Nhì cao điểm nhất: không tô nền, viền oss 2px quanh dòng, tên đậm.
 */
export const SEMI_TONE = {
  winner: { tone: "winner", swatch: "bg-oss", label: "Nhất trận, vào Chung kết" },
  bestSecond: { tone: "outline", swatch: "border-2 border-oss", label: "Nhì cao điểm nhất, vào Chung kết" },
} as const;

/** 4 cột điểm: tiêu đề viết tắt (để bảng không vỡ trên điện thoại), rê chuột hiện tên đầy đủ. */
export const SCORE_COLUMNS = [
  { abbr: "KĐ", full: "Khởi động" },
  { abbr: "VCNV", full: "Vượt chướng ngại vật" },
  { abbr: "TT", full: "Tăng tốc" },
  { abbr: "VĐ", full: "Về đích" },
] as const;

/** Các ô tiêu đề cột điểm KĐ / VCNV / TT / VĐ dùng `<abbr>`. */
export function ScoreHeads() {
  return (
    <>
      {SCORE_COLUMNS.map((c) => (
        <th key={c.abbr} scope="col" className="num text-right">
          <abbr title={c.full} className="cursor-help">
            {c.abbr}
          </abbr>
        </th>
      ))}
    </>
  );
}

/** Dòng giải nghĩa chữ viết tắt cột điểm. */
function ScoreLegendLine() {
  return <p className="mt-3 text-xs text-ink-soft">{SCORE_COLUMNS.map((c) => `${c.abbr}: ${c.full}`).join(" · ")}</p>;
}

/** Nội dung hộp chú thích (nút ⓘ) của vòng Bán kết: 2 ô màu mẫu + giải nghĩa cột điểm. */
export function SemiLegendBody() {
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
      <ScoreLegendLine />
    </>
  );
}

/** Nội dung hộp chú thích của trận Chung kết: vàng / bạc / đồng + giải nghĩa cột điểm. */
export function FinalLegendBody() {
  const items = [
    { medal: "gold", label: PLACEMENT_LABEL["vo-dich"] },
    { medal: "silver", label: PLACEMENT_LABEL["a-quan"] },
    { medal: "bronze", label: PLACEMENT_LABEL["giai-ba"] },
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
      <ScoreLegendLine />
    </>
  );
}

/** Điểm hiển thị: điểm âm có dấu trừ thật "−", trình đọc màn hình đọc "âm N". */
export function ScoreText({ value }: { value: number | null | undefined }) {
  const spoken = scoreAria(value);
  if (!spoken) return <>{formatScore(value)}</>;
  return (
    <>
      <span aria-hidden>{formatScore(value)}</span>
      <span className="sr-only">{spoken}</span>
    </>
  );
}

/** Thứ hạng huy chương → khóa `data-medal` của hàng tô (`.medal-row` ở index.css). */
export const PLACEMENT_MEDAL = { "vo-dich": "gold", "a-quan": "silver", "giai-ba": "bronze" } as const;

/**
 * Bảng điểm một trận Bán kết / Chung kết (v0.26), đặt trong `MatchCard` (Bán kết) hoặc ô bảng huy chương (Chung kết).
 * Giữ đúng thứ tự thí sinh trong matches.json (thứ tự đứng trên sân khấu), không sắp xếp lại theo điểm.
 * Bán kết: Nhất trận nền `oss`, Nhì cao điểm nhất viền `oss` 2px. Chung kết: hàng tô `--fill-*`, dưới tên là
 * "**Danh hiệu** · lớp - trường". Tên không bao giờ bị cắt: máy tính xuống dòng, điện thoại 1 dòng + vuốt ngang.
 */
export default function MatchTable({ match, boxed = false }: { match: Match; /** đặt trong `.table-box` (không đệm): chú thích có đệm riêng */ boxed?: boolean }) {
  const comp = useCompetition();
  const isFinal = match.round === "chung-ket";
  const tiebreak = tiebreakInfo(match);

  return (
    <>
      <ScrollTable>
        <table className={`card-table min-w-[34rem] ${isFinal ? "is-medal" : ""}`}>
          <thead>
            <tr>
              <th scope="col" className="sticky-start">
                Thí sinh
              </th>
              <ScoreHeads />
              <th scope="col" className="sticky-end num">
                Tổng
              </th>
            </tr>
          </thead>
          <tbody>
            {match.results.map((r) => {
              const medal = isFinal && r.placement ? PLACEMENT_MEDAL[r.placement] : undefined;
              const semiTone = isFinal ? undefined : r.rank === 1 ? SEMI_TONE.winner : isBestSecond(r) ? SEMI_TONE.bestSecond : undefined;
              const onDark = semiTone?.tone === "winner";
              return (
                <tr
                  key={r.person}
                  className={medal ? "medal-row on-light" : undefined}
                  data-medal={medal}
                  data-tone={medal ? "medal" : semiTone?.tone}
                >
                  <td className="sticky-start">
                    <div className="flex items-center gap-2.5">
                      <PersonAvatar id={r.person} photo={{ season: match.season }} ring={onDark ? "on-oss" : medal ? "white" : undefined} />
                      <div className="min-w-[8rem] whitespace-nowrap md:whitespace-normal">
                        <PersonLink
                          id={r.person}
                          className={onDark ? "font-bold !text-on-oss decoration-on-oss focus-visible:outline-on-oss" : "font-semibold"}
                        />
                        {tiebreak?.winner === r.person && <span aria-hidden>*</span>}
                        {semiTone && <span className="sr-only">. {semiTone.label}</span>}
                        <span className={`block text-[13px] ${onDark ? "text-on-oss/80" : medal ? "" : "text-ink-muted"}`}>
                          {medal && r.placement && (
                            <>
                              <strong className="font-bold">{PLACEMENT_LABEL[r.placement]}</strong> ·{" "}
                            </>
                          )}
                          {r.class} - {comp.schoolName(r.school)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="num">
                    <ScoreText value={r.kd} />
                  </td>
                  <td className="num">
                    <ScoreText value={r.vcnv} />
                  </td>
                  <td className="num">
                    <ScoreText value={r.tt} />
                  </td>
                  <td className="num">
                    <ScoreText value={r.vd} />
                  </td>
                  <td className="sticky-end num font-display text-base font-bold">
                    <ScoreText value={r.total} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollTable>
      {(!!tiebreak || !!match.notes?.length) && (
        <div className={boxed ? "px-4 pb-4 md:px-5" : ""}>
          {tiebreak && <TiebreakNote winner={tiebreak.winner} tiedWith={tiebreak.tiedWith} />}
          {match.notes?.map((n) => (
            <p key={n} className="mt-2 text-sm text-ink-soft">
              {noBreakRange(n)}
            </p>
          ))}
        </div>
      )}
    </>
  );
}

/** "* A thắng câu hỏi phụ trước B." */
export function TiebreakNote({ winner, tiedWith }: { winner: string; tiedWith: string[] }) {
  const { personName } = useCompetition();
  return (
    <p className="mt-2 text-sm text-ink-soft">
      * {personName(winner)} thắng câu hỏi phụ{tiedWith.length > 0 && ` trước ${joinViText(tiedWith.map(personName))}`}.
    </p>
  );
}
