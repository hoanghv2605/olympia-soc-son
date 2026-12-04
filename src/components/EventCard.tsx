import { Link } from "react-router";
import EventCover from "./EventCover";
import { EVENT_TYPE_LABEL, eventDateLabel, eventImage, eventLibraryCount, eventLibraryPath, eventPath, eventTimeLabel } from "../lib/data";
import type { SiteEvent } from "../types";

/**
 * Thẻ một sự kiện ở trang Sự kiện khác (v0.28): ảnh bìa vuông, chip loại (chữ), tên, ngày, link Thư viện ảnh ở đáy.
 * Cả thẻ là 1 link (link ở tên, `::after` phủ thẻ); link thư viện nằm trên lớp đó, không lồng link.
 */
export default function EventCard({ event }: { event: SiteEvent }) {
  const photos = eventLibraryCount(event.id);
  return (
    <article className="event-card">
      <EventCover square type={event.type} index={event.stt} src={eventImage(event.id)} />
      <div className="event-card-body">
        <span className="event-card-chip">{EVENT_TYPE_LABEL[event.type]}</span>
        <h2 className="event-card-name">
          <Link to={eventPath(event.id)} className="event-card-link">
            {event.name}
          </Link>
        </h2>
        <p className="text-[13px] text-ink-muted tabular-nums">{eventDateLabel(event) ?? eventTimeLabel(event)}</p>
        {photos > 0 && (
          <Link to={eventLibraryPath(event.id)} className="link-strong event-card-library">
            {`Thư viện ảnh (${photos})`}
          </Link>
        )}
      </div>
    </article>
  );
}
