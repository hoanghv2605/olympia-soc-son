import { Link } from "react-router";
import SeasonCover from "./SeasonCover";
import { coverPhoto, seasonPath } from "../lib/data";
import { formatSchoolYear } from "../lib/format";
import type { Season } from "../types";

/**
 * Thẻ một mùa ở trang Các mùa giải (v0.28): chỉ ảnh bìa vuông + 2 viên "Mùa n" / năm học đè góc dưới.
 * Cả thẻ là 1 link. Chưa có bìa thì ô giữ chỗ số mùa (không lùi về ảnh Chung kết vì ảnh ngang bị cắt trong khung vuông).
 */
export default function SeasonCard({ season }: { season: Season }) {
  const n = season.season;
  const year = formatSchoolYear(season.schoolYear);
  return (
    <Link to={seasonPath(n)} aria-label={`Olympia Sóc Sơn mùa ${n}, năm học ${year}`} className="season-card">
      <SeasonCover season={n} src={coverPhoto(n)} />
      <span aria-hidden className="season-card-pills">
        <span className="season-card-no">{`Mùa ${n}`}</span>
        <span className="season-card-year">{year}</span>
      </span>
    </Link>
  );
}
