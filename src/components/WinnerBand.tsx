import { Link } from "react-router";
import PersonPhoto from "./PersonPhoto";

/**
 * Dải người thắng ở đầu khung thông tin (v0.26; trang mùa: Quán quân, sự kiện: `winner`).
 * Màu theo token `hof*` của khối "Chân dung những nhà vô địch". Có hồ sơ (`to`) thì cả dải là link.
 */
export default function WinnerBand({
  label,
  name,
  detail,
  to,
  photo,
  seed,
}: {
  /** Nhãn nhỏ, vd "Quán quân" */
  label: string;
  name: string;
  /** Dòng phụ, vd "Lớp 11A5 · THPT Sóc Sơn" */
  detail?: string;
  to?: string;
  photo?: string;
  seed: string;
}) {
  const body = (
    <>
      <PersonPhoto
        decorative
        src={photo}
        seed={seed}
        name={name}
        className="size-14 shrink-0 rounded-full shadow-[0_0_0_3px_var(--color-hof),0_0_0_5px_var(--color-hof-ring)]"
      />
      <span className="min-w-0">
        <span className="block text-[13px] text-hof-text">{label}</span>
        <span className="block text-[19px] leading-snug font-bold text-hof-ink group-hover:underline">{name}</span>
        {detail && <span className="block text-[13px] text-hof-text">{detail}</span>}
      </span>
    </>
  );
  const cls = "flex items-center gap-4 bg-hof px-5 py-4";
  return to ? (
    <Link to={to} className={`group ${cls}`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
