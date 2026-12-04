import { Link } from "react-router";
import PageHeader from "../../components/PageHeader";
import SchoolBadge from "../../components/SchoolBadge";
import { schoolPath, schoolStats, type SchoolStat } from "../../lib/data";
import { usePageTitle } from "../../lib/hooks";

const MEDALS = [
  { key: "champions", label: "Quán quân", tone: "is-gold" },
  { key: "runnersUp", label: "Á quân", tone: "is-silver" },
  { key: "thirds", label: "Quý quân", tone: "is-bronze" },
] as const;

/**
 * Một hàng trường (v0.28): logo | tên + số | thanh lượt vào top 12 | 3 vòng huy chương.
 * Cả hàng là 1 link (link ở tên, `::after` phủ hàng). Vòng bằng 0 thì ẩn (máy tính giữ chỗ để các cột thẳng hàng).
 */
function SchoolRow({ stat }: { stat: SchoolStat }) {
  const { school } = stat;
  const anyMedal = MEDALS.some((m) => stat[m.key] > 0);
  return (
    <div className="school-row">
      <SchoolBadge school={school} className="size-14 min-[900px]:size-16" textClass="text-lg" />
      <div className="min-w-0">
        <h2 className="school-row-name">
          <Link to={schoolPath(school.id)} className="school-row-link">
            {school.name}
          </Link>
        </h2>
        <p className="mt-0.5 text-sm text-ink-muted">
          <strong className="font-bold text-ink-soft tabular-nums">{stat.people.length}</strong> thí sinh ·{" "}
          <strong className="font-bold text-ink-soft tabular-nums">{stat.top12}</strong> lượt top 12
        </p>
      </div>
      <div className="school-row-bar">
        <p className="flex items-baseline justify-between gap-3">
          <span className="text-[13px] text-ink-muted">Lượt vào top 12</span>
          <span className="text-sm font-bold text-ink tabular-nums">{`${stat.share}%`}</span>
        </p>
        <span
          role="img"
          aria-label={`Chiếm ${stat.share}% trong ${stat.totalTop12} lượt vào top 12`}
          className="mt-2 block h-2 overflow-hidden rounded-full bg-oss-soft"
        >
          <span className="block h-full rounded-full bg-oss" style={{ width: `${(stat.top12 / stat.totalTop12) * 100}%` }} />
        </span>
      </div>
      <ul className="school-medals" data-empty={!anyMedal || undefined} aria-hidden={!anyMedal || undefined}>
        {MEDALS.map((m) => {
          const value = stat[m.key];
          return (
            <li key={m.key} className="school-medal" data-zero={value === 0 || undefined} aria-hidden={value === 0 || undefined}>
              <span className={`school-medal-ring ${m.tone}`} aria-hidden>
                {value}
              </span>
              <span className="school-medal-label" aria-hidden>
                {m.label}
              </span>
              <span className="sr-only">{`${value} ${m.label}`}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function SchoolList() {
  usePageTitle("Các trường · OSSPEDIA");
  const stats = schoolStats();
  return (
    <>
      <PageHeader breadcrumb={[{ to: "/wiki", label: "OSSPEDIA" }, { label: "Trường" }]} title="Các trường" titleSize="lg" />
      <section className="mx-auto max-w-6xl px-5 pb-12 md:pb-16">
        <ul className="space-y-3.5">
          {stats.map((s) => (
            <li key={s.school.id}>
              <SchoolRow stat={s} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
