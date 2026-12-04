import { Link } from "react-router";
import Photo from "./Photo";
import StripLabel from "./StripLabel";
import { useChartTooltip } from "./ChartTooltip";
import { coverPhoto, seasonPath, seasons } from "../lib/data";
import { PLACEHOLDER_TONES } from "../lib/placeholder";

/** Lưới dùng chung cho dải bìa mùa và dải logo trường (v0.25): 10 cột bằng nhau, cách 8px; dưới 760px 5 cột. */
export const STRIP_GRID = "relative z-10 grid grid-cols-5 gap-2 min-[760px]:grid-cols-10";

/** Dải ảnh bìa vuông của các mùa (mùa 1 → mới nhất), lấp đầy bề ngang ô; mùa mới nhất viền tím. Chưa có bìa: số mùa. */
export default function SeasonStrip() {
  const { bind, tooltip } = useChartTooltip();
  return (
    <>
      <div className="mt-5">
        <StripLabel to="/wiki/cuoc-thi">Mùa giải</StripLabel>
        <ul className={STRIP_GRID}>
          {seasons.map(({ season }, i) => {
            const tone = PLACEHOLDER_TONES[(season - 1) % PLACEHOLDER_TONES.length];
            const latest = i === seasons.length - 1;
            return (
              <li key={season}>
                <Link to={seasonPath(season)} aria-label={`Mùa ${season}`} {...bind({ title: `Mùa ${season}`, lines: [] })} className="block rounded-[10px]">
                  <Photo
                    src={coverPhoto(season)}
                    alt=""
                    decorative
                    className={`block aspect-square w-full rounded-[10px] ${
                      latest ? "ring-2 ring-oss ring-offset-2 ring-offset-surface" : "ring-1 ring-line"
                    }`}
                    fallback={
                      <span className="font-display absolute inset-0 grid place-items-center text-base font-bold" style={{ backgroundColor: tone.bg, color: tone.ink }}>
                        {season}
                      </span>
                    }
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      {tooltip}
    </>
  );
}
