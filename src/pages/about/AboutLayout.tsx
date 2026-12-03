import { NavLink, Outlet } from "react-router";
import { usePageTitle } from "../../lib/hooks";

const TABS = [
  { to: "/ve-chung-toi", label: "Giới thiệu", end: true },
  { to: "/ve-chung-toi/co-cau-to-chuc", label: "Cơ cấu tổ chức" },
];

/** Khung chung của Về chúng tôi (v0.30): h1 cỡ lớn như OSSPEDIA, dòng mô tả 2 cụm, 2 tab dạng viên (không dính). */
export default function AboutLayout() {
  usePageTitle("Về chúng tôi · Olympia Sóc Sơn");
  return (
    <>
      <header className="mx-auto max-w-6xl px-5 pt-12 md:pt-16">
        <h1 className="osspedia-h1 text-ink">Về chúng tôi</h1>
        {/* Chỉ xuống dòng giữa 2 cụm */}
        <p className="mt-5 text-[18px] leading-[1.6] text-ink-soft">
          <span className="inline-block">Câu chuyện, chặng đường</span>{" "}
          <span className="inline-block">và bộ máy tổ chức của Olympia Sóc Sơn.</span>
        </p>
        <nav aria-label="Về chúng tôi" className="mt-7">
          <ul className="about-tabs">
            {TABS.map((t) => (
              <li key={t.to}>
                <NavLink end={t.end} to={t.to} className="about-tab">
                  {t.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <div className="mt-12">
        <Outlet />
      </div>
    </>
  );
}
