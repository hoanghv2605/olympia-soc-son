import { PiHouse } from "react-icons/pi";
import LogoMark from "../components/LogoMark";
import PillLinks from "../components/PillLinks";
import SearchTrigger from "../components/SearchTrigger";
import { usePageTitle } from "../lib/hooks";
import { NAV } from "../lib/nav";

/** Trang 404 (v0.30): trái là lời nhắn, ô tìm kiếm, 5 nút viên; phải (trang trí) là chữ "404" chuyển màu + khối lập phương. */
export default function NotFound() {
  usePageTitle("Không tìm thấy trang · Olympia Sóc Sơn");
  const links = [
    { to: "/", label: "Về trang chủ", primary: true, icon: PiHouse },
    ...NAV.filter((n) => n.to !== "/ve-chung-toi").map((n) => ({ to: n.to, label: n.label })),
  ];
  return (
    <section className="nf">
      <div className="nf-text">
        <p className="text-[15px] font-[650] text-ink-muted">Lỗi 404</p>
        <h1 className="nf-h1">Không tìm thấy trang này</h1>
        <p className="mt-[18px] max-w-[34em] text-[17px] leading-[1.65] text-ink-soft">
          Đường dẫn có thể đã thay đổi hoặc nội dung chưa được đăng. Bạn thử tìm, hoặc đi tới một mục dưới đây.
        </p>
        <SearchTrigger size="lg" label="Tìm thí sinh, mùa giải, trường, sự kiện…" className="nf-search mt-7" />
        <PillLinks items={links} size="lg" className="mt-[22px]" />
      </div>
      <div aria-hidden className="nf-art">
        <span className="nf-404">404</span>
        <LogoMark className="nf-cube" />
      </div>
    </section>
  );
}
