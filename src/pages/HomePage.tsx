import ChampionPortraits from "../components/ChampionPortraits";
import DidYouKnow from "../components/DidYouKnow";
import HomeEntrances from "../components/HomeEntrances";
import HomeHero from "../components/HomeHero";
import LatestSeason from "../components/LatestSeason";
import MapSection from "../components/MapSection";
import Partners from "../components/Partners";
import Testimonials from "../components/Testimonials";
import { partners, testimonials } from "../lib/data";
import { usePageTitle } from "../lib/hooks";

/** Khung nội dung của mỗi khối */
const WRAP = "mx-auto w-full max-w-6xl px-5";

/**
 * Trang chủ (v0.25): Ảnh lớn → Chân dung những nhà vô địch → OSSPEDIA | Human of OSS → Chung kết mùa n →
 * Bạn có biết? → Cảm nhận → Đồng hành → Tìm đến. Các khối cách đều nhau 64px từ md, 48px trên điện thoại.
 */
export default function HomePage() {
  usePageTitle("Olympia Sóc Sơn");

  return (
    <div className="flex flex-col gap-12 pt-6 pb-12 md:gap-16 md:pt-8 md:pb-16">
      <div className={WRAP}>
        <HomeHero />
      </div>

      <div className={WRAP}>
        <ChampionPortraits />
      </div>

      <section aria-labelledby="loi-vao" className={WRAP}>
        <h2 id="loi-vao" className="sr-only">
          Lối vào
        </h2>
        <HomeEntrances />
      </section>

      <div className={WRAP}>
        <LatestSeason />
      </div>

      <section aria-label="Bạn có biết?" className={WRAP}>
        <DidYouKnow />
      </section>

      {/* Cảm nhận: không tiêu đề; trình chiếu tự mang nhãn "Cảm nhận về Olympia Sóc Sơn" */}
      {testimonials.length > 0 && (
        <div className="paper-dark">
          <div className={`${WRAP} pt-9 pb-[26px]`}>
            <Testimonials />
          </div>
        </div>
      )}

      {partners.length > 0 && (
        <section aria-labelledby="doi-tac" className={`${WRAP} text-center`}>
          <h2 id="doi-tac" className="section-title text-brand-gradient mx-auto w-fit">
            Đồng hành cùng Olympia Sóc Sơn
          </h2>
          <p className="mt-2 text-ink-soft">{partners.length} đơn vị đã đồng hành cùng Olympia Sóc Sơn.</p>
          <div className="mt-8">
            <Partners />
          </div>
        </section>
      )}

      <section aria-labelledby="ban-do" className={WRAP}>
        <h2 id="ban-do" className="section-title text-brand-gradient w-fit">
          Tìm đến Olympia Sóc Sơn
        </h2>
        <div className="mt-8">
          <MapSection />
        </div>
      </section>
    </div>
  );
}
