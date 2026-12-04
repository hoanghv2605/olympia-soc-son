import { useParams } from "react-router";
import PageHeader from "../components/PageHeader";
import PhotoGrid from "../components/PhotoGrid";
import PillLinks, { type PillLinkItem } from "../components/PillLinks";
import NotFound from "./NotFound";
import { eventLibraryCount, eventLibraryPath, eventNeighbors, eventPath, eventPhotos, eventTimeLabel, getEvent } from "../lib/data";
import { usePageTitle } from "../lib/hooks";

export default function LibraryEventPage() {
  const { id } = useParams();
  const event = getEvent(id);
  usePageTitle(event && `Thư viện ảnh ${event.name} · Olympia Sóc Sơn`);
  if (!event) return <NotFound />;

  const photos = eventPhotos(event.id);
  // Chỉ chuyển sang sự kiện trước / sau đang có ảnh
  const { prev, next } = eventNeighbors(event.id, (e) => eventLibraryCount(e.id) > 0);
  const links: PillLinkItem[] = [
    { to: eventPath(event.id), label: "Trang sự kiện" },
    ...(prev ? [{ to: eventLibraryPath(prev.id), label: "Sự kiện trước", dir: "prev" as const, title: prev.name }] : []),
    ...(next ? [{ to: eventLibraryPath(next.id), label: "Sự kiện sau", dir: "next" as const, title: next.name }] : []),
  ];

  return (
    <>
      <PageHeader
        breadcrumb={[{ to: "/thu-vien", label: "Thư viện" }, { label: event.name }]}
        title={`Thư viện ảnh ${event.name}`}
        titleSize="lg"
        below={
          <>
            <p className="mt-3 text-[16px] text-ink-soft tabular-nums">{`${eventTimeLabel(event)} · ${photos.length} ảnh`}</p>
            <PillLinks items={links} className="mt-5" />
          </>
        }
      />
      <section className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
        <PhotoGrid photos={photos} emptyTitle="Sự kiện này chưa có ảnh" />
      </section>
    </>
  );
}
