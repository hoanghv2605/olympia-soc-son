import { Link } from "react-router";
import ClimbChart from "./ClimbChart";
import PersonLink from "./PersonLink";
import PersonPhoto from "./PersonPhoto";
import { PLACEMENT_LABEL, finalOf, latestFinalSeason, personPhoto, podium, seasonPath } from "../lib/data";
import { formatDate, formatScore } from "../lib/format";
import type { Placement } from "../types";

/** Tô theo huy chương (biến `--fill-*` ở index.css: gradient + viền + chữ, đổi theo chế độ sáng / tối). */
const FILL: Record<Placement, string> = { "vo-dich": "gold", "a-quan": "silver", "giai-ba": "bronze" };
const fillStyle = (p?: Placement) =>
  p
    ? { background: `var(--fill-${FILL[p]})`, borderColor: `var(--fill-${FILL[p]}-line)`, color: `var(--fill-${FILL[p]}-ink)` }
    : undefined;

/**
 * Trang chủ: trận Chung kết của mùa gần nhất (mùa lớn nhất có Chung kết, tự tính), kiểu v0.25.
 * Hàng tiêu đề: tên khối bên trái, ngày + link "Xem toàn bộ mùa" bên phải.
 * Từ lg: trái là các hàng thí sinh bằng nhau (Quán quân trước, tô vàng / bạc / đồng), kéo giãn bằng chiều cao biểu đồ;
 * phải là biểu đồ diễn biến điểm trong một thẻ.
 */
export default function LatestSeason() {
  const season = latestFinalSeason();
  const final = season && finalOf(season.season);
  if (!season || !final) return null;
  const n = season.season;
  const { champions, runnersUp, thirds } = podium(n); // mỗi nhóm đã sắp theo hạng rồi điểm
  const rows = [...champions, ...runnersUp, ...thirds];

  return (
    <section aria-labelledby="chung-ket-moi-nhat">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="chung-ket-moi-nhat" className="section-title">
          Chung kết mùa {n}
        </h2>
        <p className="text-sm text-ink-soft">
          Ngày {formatDate(season.finalDate)} ·{" "}
          <Link to={seasonPath(n)} className="link-strong">
            Xem toàn bộ mùa {n}
          </Link>
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]">
        <ul className="flex flex-col gap-2.5">
          {rows.map((o) => {
            const placement = o.result.placement;
            return (
              <li
                key={o.person.id}
                className={`flex min-h-[72px] flex-1 items-center gap-3.5 rounded-2xl border px-4 py-2.5 ${
                  placement ? "on-light" : "border-line bg-surface text-ink"
                }`}
                style={fillStyle(placement)}
              >
                <PersonPhoto
                  src={personPhoto(o.person.id, { season: n })}
                  seed={o.person.id}
                  name={o.person.name}
                  decorative
                  className="size-[52px] shrink-0 rounded-full ring-2 ring-white"
                />
                <span className="min-w-0 flex-1">
                  <PersonLink id={o.person.id} className="block text-base !font-semibold !text-inherit" />
                  <span className="block text-[13px] font-bold opacity-75">{placement ? PLACEMENT_LABEL[placement] : ""}</span>
                </span>
                <span className="font-display text-[26px] leading-none font-bold tabular-nums">{formatScore(o.result.total)}</span>
              </li>
            );
          })}
        </ul>

        <div className="rounded-[20px] border border-line bg-surface p-4 md:p-5">
          <ClimbChart match={final} compact />
        </div>
      </div>
    </section>
  );
}
