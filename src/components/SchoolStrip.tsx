import { Link } from "react-router";
import SchoolBadge from "./SchoolBadge";
import StripLabel from "./StripLabel";
import { STRIP_GRID } from "./SeasonStrip";
import { useChartTooltip } from "./ChartTooltip";
import { schoolPath, schools } from "../lib/data";

/** Dải logo các trường (thứ tự trong schools.json), cùng lưới với dải bìa mùa nên logo thẳng cột với các mùa đầu. */
export default function SchoolStrip() {
  const { bind, tooltip } = useChartTooltip();
  return (
    <div className="mt-3">
      <StripLabel to="/wiki/truong">Trường</StripLabel>
      <ul className={STRIP_GRID}>
        {schools.map((school) => (
          <li key={school.id}>
            <Link to={schoolPath(school.id)} aria-label={school.name} {...bind({ title: school.name, lines: [] })} className="block rounded-full">
              <SchoolBadge school={school} className="aspect-square w-full align-top" textClass="text-xs" />
            </Link>
          </li>
        ))}
      </ul>
      {tooltip}
    </div>
  );
}
