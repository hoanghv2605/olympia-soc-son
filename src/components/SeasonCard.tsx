import type { ReactNode } from "react";
import { Link } from "react-router";
import SeasonCover from "./SeasonCover";
import { coverPhoto, seasonPath } from "../lib/data";
import { formatSchoolYear } from "../lib/format";
import type { Season } from "../types";

/**
 * Thẻ một mùa (v0.28, trang Các mùa giải): chỉ ảnh bìa vuông + 2 viên "Mùa n" / năm học đè góc dưới.
 * Cả thẻ là 1 link. Chưa có bìa thì ô giữ chỗ số mùa (không lùi về ảnh Chung kết vì ảnh ngang bị cắt trong khung vuông).
 * Thư viện (v0.30) dùng lại: `to` / `ariaLabel` riêng, viên phải là số ảnh (`right`); `disabled` = mùa chưa có ảnh
 * (không phải link, mờ .55).
 */
export default function SeasonCard({
  season,
  to,
  ariaLabel,
  right,
  disabled = false,
}: {
  season: Season;
  to?: string;
  ariaLabel?: string;
  /** Nội dung viên phải (mặc định: năm học) */
  right?: ReactNode;
  disabled?: boolean;
}) {
  const n = season.season;
  const year = formatSchoolYear(season.schoolYear);
  const body = (
    <>
      <SeasonCover season={n} src={coverPhoto(n)} />
      <span aria-hidden className="season-card-pills">
        <span className="season-card-no">{`Mùa ${n}`}</span>
        <span className="season-card-year">{right ?? year}</span>
      </span>
    </>
  );
  const label = ariaLabel ?? `Olympia Sóc Sơn mùa ${n}, năm học ${year}`;
  if (disabled) {
    return (
      <div role="img" aria-label={label} className="season-card is-disabled">
        {body}
      </div>
    );
  }
  return (
    <Link to={to ?? seasonPath(n)} aria-label={label} className="season-card">
      {body}
    </Link>
  );
}
