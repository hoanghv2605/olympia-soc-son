import { Link } from "react-router";
import SchoolStrip from "./SchoolStrip";
import SearchTrigger from "./SearchTrigger";
import SeasonStrip from "./SeasonStrip";
import StoryEntry from "./StoryEntry";

/** Lối tắt trong ô OSSPEDIA (mùa giải và trường đã có dải ảnh riêng, kèm nhãn dẫn tới danh sách). */
const SHORTCUTS = [
  { to: "/wiki/thi-sinh", label: "Danh sách thí sinh" },
  { to: "/wiki/su-kien", label: "Sự kiện khác" },
];

/** Ô OSSPEDIA: cả ô là link (::after của .entry-link); dải bìa mùa, dải logo trường, lối tắt và ô tìm kiếm ở đáy ô. */
function WikiEntry() {
  return (
    <div className="entry-card flex min-w-0 flex-col px-[30px] py-7">
      <h3 className="font-display text-[28px] leading-[1.25] font-bold text-ink">
        <Link to="/wiki" className="entry-link">
          OSSPEDIA
        </Link>
      </h3>
      <p className="mt-1.5 text-[15px] text-ink-soft">Các mùa giải, hồ sơ thí sinh, các trường và sự kiện khác.</p>
      <SeasonStrip />
      <SchoolStrip />
      {/* Lối tắt: nằm trên lớp link phủ ô (relative z-10) */}
      <ul className="relative z-10 mt-4 mb-4 flex flex-wrap gap-2">
        {SHORTCUTS.map((sc) => (
          <li key={sc.to}>
            <Link
              to={sc.to}
              className="inline-flex min-h-9 items-center rounded-full border border-line-2 bg-surface px-3.5 text-sm font-semibold text-oss hover:border-oss hover:bg-oss-soft"
            >
              {sc.label}
            </Link>
          </li>
        ))}
      </ul>
      <SearchTrigger label="Tìm thí sinh, mùa giải, trường, sự kiện" className="relative z-10 mt-auto" />
    </div>
  );
}

/** Trang chủ (v0.25): 2 ô OSSPEDIA | Human of OSS, từ md rộng bằng nhau, cao bằng nhau; điện thoại xếp dọc. */
export default function HomeEntrances() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <WikiEntry />
      <StoryEntry />
    </div>
  );
}
