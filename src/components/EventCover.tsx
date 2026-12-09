import type { CSSProperties } from "react";
import CubeOutline from "./CubeOutline";
import Photo from "./Photo";
import { EVENT_ICON } from "../lib/eventIcons";
import { PLACEHOLDER_TONES } from "../lib/placeholder";
import type { EventType } from "../types";

/**
 * Ô giữ chỗ khi chưa có ảnh sự kiện: nền tông màu (theo `index`) + khối lập phương nét + icon loại 48px. Phủ kín khung cha (absolute).
 * Dùng cho bìa sự kiện chưa có ảnh và ô ảnh của trận DOC chưa diễn ra (`DocSections`).
 */
export function CoverPlaceholder({ type, index }: { type: EventType; index: number }) {
  const tone = PLACEHOLDER_TONES[(index - 1) % PLACEHOLDER_TONES.length];
  const Icon = EVENT_ICON[type];
  return (
    <span
      aria-hidden
      className="cover-placeholder absolute inset-0 overflow-hidden"
      style={{ "--ph-bg": tone.bg, "--ph-ink": tone.ink } as CSSProperties}
    >
      <CubeOutline color="currentColor" className="absolute -right-[22%] -bottom-[18%] w-[78%]" />
      <span className="absolute inset-0 grid place-items-center">
        <Icon className="size-12" />
      </span>
    </span>
  );
}

/**
 * Ảnh bìa một sự kiện: có ảnh thì ảnh, chưa có thì nền tông màu với icon loại 48px.
 * Mặc định 3:2 (hiện chưa nơi nào dùng); `square` (thẻ sự kiện v0.28, Thư viện, ô chuyển sự kiện): khung vuông, ảnh hiện trọn trên nền mờ của chính nó.
 */
export default function EventCover({
  type,
  index,
  src,
  square = false,
}: {
  type: EventType;
  /** Số thứ tự (stt) để chọn tông màu */
  index: number;
  src?: string;
  square?: boolean;
}) {
  return (
    <Photo
      src={src}
      alt=""
      className={`w-full ${square ? "aspect-square" : "aspect-[3/2]"}`}
      contain={square}
      fallback={<CoverPlaceholder type={type} index={index} />}
    />
  );
}
