import { Link } from "react-router";
import ChartLegend from "./ChartLegend";
import { useChartTooltip, type TooltipContent } from "./ChartTooltip";
import { matchPath, schoolRegistration, SCHOOL_STAGES, type SchoolStageCounts } from "../lib/data";
import { percent } from "../lib/format";
import type { School } from "../types";

/** Màu 5 chặng: 2 token riêng + màu huy chương (đồng, bạc, vàng). */
const STAGE_COLOR: Record<keyof SchoolStageCounts, string> = {
  "vong-loai": "var(--stage-vong-loai)",
  "ban-ket": "var(--stage-ban-ket)",
  "quy-quan": "var(--color-bronze)",
  "a-quan": "var(--color-silver)",
  "quan-quan": "var(--color-gold)",
};

/** Bề rộng tối thiểu của một phần và khe giữa các phần (px). */
const MIN_PART = 5;
const PART_GAP = 2;

interface BarData {
  stages: SchoolStageCounts;
  registered: number;
}

/**
 * Một thanh chia 5 chặng, trong thanh không ghi số. `head`: "Tổng" / "Mùa n"; `width`: phần trăm bề ngang.
 * Rê chuột / chạm / Tab vào một đoạn: hộp nổi ngay trên đoạn đó, các đoạn khác (cả trang) mờ 35%.
 */
function StageBar({
  rowKey,
  head,
  data,
  width,
  bind,
  activeId,
}: {
  rowKey: string;
  head: string;
  data: BarData;
  width: number;
  bind: (content: TooltipContent) => object;
  activeId: string | undefined;
}) {
  const parts = SCHOOL_STAGES.filter((s) => data.stages[s.id] > 0);
  const title = `${head} · ${data.registered} lượt đăng kí`;
  return (
    <div
      role="group"
      aria-label={title}
      className="flex h-5 overflow-hidden rounded-[6px]"
      style={{ width: `${width}%`, gap: PART_GAP, minWidth: parts.length * (MIN_PART + PART_GAP) }}
    >
      {parts.map((s) => {
        const count = data.stages[s.id];
        const id = `${rowKey}-${s.id}`;
        const line = `${s.label}: ${count} lượt · ${percent(count, data.registered)}%`;
        return (
          <span
            key={s.id}
            role="img"
            aria-label={`${title}. ${line.replace(" · ", ", ")}`}
            className="stage-seg block basis-0"
            style={{
              flexGrow: count,
              minWidth: MIN_PART,
              backgroundColor: STAGE_COLOR[s.id],
              opacity: activeId && activeId !== id ? 0.35 : 1,
            }}
            {...bind({ title, lines: [line], swatch: STAGE_COLOR[s.id], id })}
          />
        );
      })}
    </div>
  );
}

const ROW = "grid grid-cols-[56px_minmax(0,1fr)_52px] items-center gap-2 py-[5px] min-[860px]:grid-cols-[72px_minmax(0,1fr)_72px] min-[860px]:gap-3.5";

/**
 * Mục "Đăng kí dự thi" ở trang trường (v0.27): hàng Tổng rồi từng mùa có lượt đăng kí (mùa không có thì không có dòng),
 * mỗi thanh chia theo chặng xa nhất mỗi lượt đi được; số lượt ở cuối dòng. Chú thích chỉ các chặng có ở trường này.
 */
export default function SchoolRegistration({ school }: { school: School }) {
  const { rows, total, max } = schoolRegistration(school.id);
  const { bind, tooltip, activeId } = useChartTooltip({ placement: "above" });
  const shown = rows.filter((r) => r.registered > 0);
  if (!shown.length) return null;
  const stagesHere = SCHOOL_STAGES.filter((s) => total.stages[s.id] > 0);
  return (
    <section aria-labelledby="dang-ki" className="mt-14">
      <h2 id="dang-ki" className="section-h2 text-ink">
        Đăng kí dự thi
      </h2>
      <div className="mt-5 rounded-[20px] border border-line bg-surface px-4 py-5 sm:px-6">
        <div className={`${ROW} mb-2 border-b border-line pb-3`}>
          <p className="text-sm font-bold text-ink">Tổng</p>
          <StageBar rowKey="tong" head="Tổng" data={total} width={100} bind={bind} activeId={activeId} />
          <p className="text-right font-display text-base font-bold text-ink tabular-nums">{total.registered}</p>
        </div>
        <ul>
          {shown.map((r) => (
            <li key={r.season} className={ROW}>
              <Link to={matchPath(r.season)} className="justify-self-start text-sm font-bold whitespace-nowrap text-oss hover:underline">
                Mùa {r.season}
              </Link>
              <StageBar rowKey={`mua-${r.season}`} head={`Mùa ${r.season}`} data={r} width={(r.registered / max) * 100} bind={bind} activeId={activeId} />
              <p className="text-right text-[13px] whitespace-nowrap text-ink-muted tabular-nums">{r.registered} lượt</p>
            </li>
          ))}
        </ul>
        <ChartLegend
          label="Chú thích"
          className="mt-4 gap-x-5 gap-y-1.5 text-[13px] text-ink-soft"
          items={stagesHere.map((s) => ({ key: s.id, label: s.label, swatch: STAGE_COLOR[s.id] }))}
        />
      </div>
      {tooltip}
    </section>
  );
}
