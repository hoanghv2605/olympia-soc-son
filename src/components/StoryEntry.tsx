import { useState } from "react";
import { Link } from "react-router";
import PersonPhoto from "./PersonPhoto";
import { humanImage, humanPath, humans } from "../lib/data";
import { formatDate } from "../lib/format";

const BUTTON = "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-semibold";

/**
 * Ô Human of OSS ở trang chủ (v0.25): một câu chuyện chọn ngẫu nhiên khi ô được dựng (không đổi khi vẽ lại).
 * Hàng trên: tên + vai trò, ảnh tròn 88px bên phải; dưới là câu trích (font trích dẫn, tối đa 4 dòng), "Tập n · ngày",
 * 2 nút ở đáy ô. Ô có 2 nút riêng nên cả ô không phải là link.
 */
export default function StoryEntry() {
  const [story] = useState(() => humans[Math.floor(Math.random() * humans.length)]);
  return (
    <div className="entry-card flex min-w-0 flex-col px-[30px] py-7">
      <h3 className="font-display text-[28px] leading-[1.25] font-bold text-ink">Human of OSS</h3>
      {story && (
        <>
          <div className="mt-4 flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold text-oss">{story.name}</p>
              <p className="text-sm text-ink-soft">{story.title}</p>
            </div>
            <PersonPhoto
              key={story.slug}
              src={humanImage(story)}
              seed={story.slug}
              name={story.name}
              decorative
              className="size-[88px] shrink-0 rounded-full shadow-[0_0_0_3px_var(--color-surface),0_0_0_5px_var(--color-oss)]"
            />
          </div>
          <p className="font-quote mt-4 line-clamp-4 text-[22px] leading-[1.45] text-ink">“{story.quote}”</p>
          <p className="mt-2 text-[13px] text-ink-muted tabular-nums">
            Tập {story.stt}
            {story.date && ` · ${formatDate(story.date)}`}
          </p>
        </>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {story && (
          <Link to={humanPath(story.slug)} className={`${BUTTON} border-oss bg-oss text-on-oss hover:bg-oss-deep`}>
            Đọc câu chuyện
          </Link>
        )}
        <Link to="/human-of-oss" className={`${BUTTON} border-line-2 bg-surface text-oss hover:border-oss hover:bg-oss-soft`}>
          Tất cả câu chuyện
        </Link>
      </div>
    </div>
  );
}
