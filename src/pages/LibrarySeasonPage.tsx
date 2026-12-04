import { useParams } from "react-router";
import PhotoGrid from "../components/PhotoGrid";
import PillLinks, { type PillLinkItem } from "../components/PillLinks";
import { formatSchoolYear } from "../lib/format";
import PageHeader from "../components/PageHeader";
import NotFound from "./NotFound";
import { getSeason, libraryCount, libraryPath, libraryPhotos, seasonPath } from "../lib/data";
import { usePageTitle } from "../lib/hooks";

export default function LibrarySeasonPage() {
  const { slug } = useParams();
  const n = Number(slug?.replace("mua-", ""));
  const season = Number.isInteger(n) ? getSeason(n) : undefined;
  usePageTitle(season && `Thư viện ảnh mùa ${n} · Olympia Sóc Sơn`);
  if (!season) return <NotFound />;

  const photos = libraryPhotos(n);
  // Chỉ chuyển sang mùa kế tiếp / trước đó đang có ảnh
  const prev = [...Array(n - 1).keys()].map((i) => n - 1 - i).find((m) => getSeason(m) && libraryCount(m) > 0);
  const next = Array.from({ length: 30 }, (_, i) => n + 1 + i).find((m) => getSeason(m) && libraryCount(m) > 0);
  const links: PillLinkItem[] = [
    { to: seasonPath(n), label: `Trang mùa ${n}` },
    ...(prev ? [{ to: libraryPath(prev), label: `Mùa ${prev}`, dir: "prev" as const }] : []),
    ...(next ? [{ to: libraryPath(next), label: `Mùa ${next}`, dir: "next" as const }] : []),
  ];

  return (
    <>
      <PageHeader
        breadcrumb={[{ to: "/thu-vien", label: "Thư viện" }, { label: `Mùa ${n}` }]}
        title={`Thư viện ảnh mùa ${n}`}
        titleSize="lg"
        below={
          <>
            <p className="mt-3 text-[16px] text-ink-soft tabular-nums">{`${formatSchoolYear(season.schoolYear)} · ${photos.length} ảnh`}</p>
            <PillLinks items={links} className="mt-5" />
          </>
        }
      />
      <section className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
        <PhotoGrid photos={photos} emptyTitle="Mùa này chưa có ảnh" />
      </section>
    </>
  );
}
