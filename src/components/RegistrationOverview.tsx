import RatioBar from "./RatioBar";
import ChartLegend from "./ChartLegend";
import SeasonColumnChart from "./SeasonColumnChart";
import { genderFunnel, registrationOverview } from "../lib/data";
import { ratioSegments } from "../lib/ratio";

/**
 * Mục "Toàn cảnh {n} mùa" ở trang Các mùa giải (v0.28): 2 ô cạnh nhau (dưới 1000px xếp dọc).
 * Trái: số đăng kí qua các mùa (biểu đồ cột). Phải: phễu Nam / Nữ 4 chặng, % ghi trong thanh.
 */
export default function RegistrationOverview() {
  const { rows, total, slots, max } = registrationOverview();
  if (!rows.length) return null;
  const stages = genderFunnel();
  return (
    <section className="mt-[72px]">
      <h2 className="section-h2 text-ink">{`Toàn cảnh ${rows.length} mùa`}</h2>
      <div className="overview-grid">
        <div className="overview-box">
          <h3 className="overview-h3">Thí sinh đăng kí qua các mùa</h3>
          <p className="mt-1 text-[15px] text-ink-soft tabular-nums">
            <strong className="font-bold text-oss">{total}</strong> lượt đăng kí cho <strong className="font-bold text-oss">{slots}</strong> suất vào Bán
            kết.
          </p>
          <SeasonColumnChart rows={rows} max={max} />
        </div>

        <div className="overview-box">
          <h3 className="overview-h3">Từ đơn đăng kí tới ngôi Quán quân</h3>
          <ol className="mt-5 space-y-4">
            {stages.map((stage) => {
              const sum = stage.nam + stage.nu;
              return (
                <li key={stage.id} className="funnel-row">
                  <p className="leading-snug">
                    <span className="block text-sm font-bold text-ink">{stage.label}</span>
                    <span className="block text-xs text-ink-muted tabular-nums">{`${sum} lượt`}</span>
                  </p>
                  <RatioBar
                    showPercent
                    title={stage.label}
                    segments={ratioSegments("gender", { nam: stage.nam, nu: stage.nu }, { nam: sum, nu: sum })}
                  />
                </li>
              );
            })}
          </ol>
          {/* Một chú thích chung cho cả 4 thanh */}
          <ChartLegend
            label="Chú thích"
            className="mt-5 gap-x-5 gap-y-1 text-sm"
            items={ratioSegments("gender", {}, { nam: 1, nu: 1 }).map((g) => ({ key: g.key, label: g.label, swatch: g.color }))}
          />
          <p className="mt-2 text-xs text-ink-muted">Tính theo lượt: một người vào top 12 ở hai mùa được tính hai lượt.</p>
        </div>
      </div>
    </section>
  );
}
