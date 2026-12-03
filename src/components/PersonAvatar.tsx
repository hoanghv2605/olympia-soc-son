import PersonPhoto from "./PersonPhoto";
import { useCompetition } from "../lib/competitionContext";
import type { PhotoOptions } from "../lib/data";

/**
 * Ảnh tròn nhỏ cạnh tên (bảng trận, bảng Vòng loại): 36px (v0.26). Ảnh thật nếu có, chưa có thì chữ cái đầu
 * (tông màu như ảnh giữ chỗ). Ảnh trang trí (alt rỗng) vì tên đã nằm ngay cạnh.
 */
export default function PersonAvatar({ id, photo, ring }: { id: string; photo?: PhotoOptions; ring?: "on-oss" | "white" }) {
  const comp = useCompetition();
  return (
    <PersonPhoto
      decorative
      src={comp.avatar(id, photo?.season)}
      seed={id}
      name={comp.personName(id)}
      className={`size-9 shrink-0 rounded-full ${ring === "on-oss" ? "ring-2 ring-on-oss" : ring === "white" ? "ring-2 ring-white" : ""}`}
    />
  );
}
