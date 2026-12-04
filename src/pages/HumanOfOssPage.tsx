import { Link } from "react-router";
import { PiPenNib } from "react-icons/pi";
import PersonPhoto from "../components/PersonPhoto";
import { HUMAN_SLOTS, humanImage, humanPath, humans } from "../lib/data";
import { formatDate } from "../lib/format";
import { usePageTitle } from "../lib/hooks";

/** Tên + vai trò: một bản dưới ảnh (máy tính), một bản ở đầu bong bóng (dưới 640px); CSS bật / tắt. */
function Who({ name, title, where }: { name: string; title?: string; where: "side" | "bubble" }) {
  return (
    <span className={where === "side" ? "hum-who hum-who-side" : "hum-who hum-who-bubble"}>
      <span className="hum-name">{name}</span>
      {title && <span className="hum-role">{title}</span>}
    </span>
  );
}

/**
 * Human of OSS (v0.29): danh sách dạng trò chuyện. Mỗi hàng là 1 link: cột người (ảnh tròn, nhãn "Tập n",
 * tên, vai trò) | bong bóng lời nói (câu trích, ngày, tiêu đề bài). Hàng lẻ sát trái, hàng chẵn sát phải và đảo.
 * Còn thiếu thì thêm ô "Sắp ra mắt" cho đủ HUMAN_SLOTS.
 */
export default function HumanOfOssPage() {
  usePageTitle("Human of OSS · Olympia Sóc Sơn");
  const comingSoon = Math.max(0, HUMAN_SLOTS - humans.length);
  return (
    <>
      <header className="mx-auto max-w-6xl px-5 pt-12 md:pt-16">
        <h1 className="osspedia-h1 text-ink">Human of OSS</h1>
        <p className="mt-5 text-[18px] leading-[1.6] text-ink-soft">
          <span className="inline-block">Những con người và câu chuyện</span> <span className="inline-block">phía sau Olympia Sóc Sơn.</span>
        </p>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
        <ul className="hum-list">
          {humans.map((h, i) => (
            <li key={h.slug} className="hum-item" data-side={i % 2 === 1 ? "right" : "left"}>
              <Link to={humanPath(h.slug)} className="hum-row">
                <span className="hum-person">
                  <span className="hum-photo-wrap">
                    <PersonPhoto decorative src={humanImage(h)} seed={h.slug} name={h.name} className="hum-photo" />
                    <span className="hum-ep">{`Tập ${h.stt}`}</span>
                  </span>
                  <Who name={h.name} title={h.title} where="side" />
                </span>
                <span className="hum-bubble">
                  <Who name={h.name} title={h.title} where="bubble" />
                  <span aria-hidden className="hum-mark">
                    “
                  </span>
                  <span className="hum-quote">{h.quote}</span>
                  <span className="hum-foot">
                    <span className="hum-date">{h.date ? formatDate(h.date) : ""}</span>
                    <span className="hum-headline">
                      {`${h.headline}\u00a0`}
                      <span aria-hidden className="hum-arrow">
                        →
                      </span>
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
          {Array.from({ length: comingSoon }, (_, i) => {
            const idx = humans.length + i;
            return (
              <li key={`slot-${i}`} aria-hidden="true" className="hum-item" data-side={idx % 2 === 1 ? "right" : "left"}>
                <div className="hum-row is-soon">
                  <span className="hum-person">
                    <span className="hum-photo-wrap">
                      <span className="hum-photo hum-photo-soon">
                        <PiPenNib />
                      </span>
                      <span className="hum-ep">{`Tập ${idx + 1}`}</span>
                    </span>
                    <Who name="Sắp ra mắt" where="side" />
                  </span>
                  <span className="hum-bubble">
                    <Who name="Sắp ra mắt" where="bubble" />
                    <span className="hum-quote">Một gương mặt của Olympia Sóc Sơn sẽ xuất hiện tại đây.</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
        {comingSoon > 0 && <p className="sr-only">{`Còn ${comingSoon} câu chuyện sắp ra mắt.`}</p>}
      </section>
    </>
  );
}
