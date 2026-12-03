import { Link } from "react-router";
import { PiTrophy } from "react-icons/pi";
import PersonPhoto from "./PersonPhoto";
import { championCards, championPhoto, personPath } from "../lib/data";
import { nameLines } from "../lib/format";

/**
 * Trang chủ: "Chân dung những nhà vô địch" (v0.25, thay ô Bảng vàng). Một khối rộng hết khung, căn giữa.
 * Màu theo token `hof*`: chế độ sáng nền tối chữ vàng, chế độ tối nền vàng kim chữ nâu đậm.
 * Mỗi nhà vô địch (thứ tự `championCards()`) là một link tới hồ sơ; từ md 8 người một hàng, điện thoại 4 người.
 */
export default function ChampionPortraits() {
  const champions = championCards();
  return (
    <section
      aria-labelledby="nha-vo-dich"
      className="rounded-[20px] border border-hof-line bg-hof px-2 py-[34px] text-center sm:px-[30px] [&_:focus-visible]:outline-hof-ink"
    >
      <h2 id="nha-vo-dich" className="font-display px-3 text-[clamp(1.7rem,2.8vw,2.3rem)] leading-[1.25] font-bold text-balance text-hof-ink">
        <Link to="/bang-vang" className="hover:underline">
          <PiTrophy className="mr-2.5 inline-block size-[0.9em] align-[-0.1em]" aria-hidden />
          Chân dung những nhà vô địch
        </Link>
      </h2>
      <ul className="mt-7 flex flex-wrap justify-center gap-y-6">
        {champions.map(({ person, wins }) => {
          const seasonsText = wins.map((w) => w.season).join(", ");
          const [first, rest] = nameLines(person.name);
          return (
            <li key={person.id} className="w-1/4 px-0.5 md:w-1/8">
              <Link
                to={personPath(person.id)}
                aria-label={`${person.name} · Quán quân mùa ${seasonsText}`}
                className="group flex flex-col items-center rounded-xl"
              >
                <PersonPhoto
                  src={championPhoto(person.id)}
                  seed={person.id}
                  name={person.name}
                  decorative
                  className="size-[50px] shrink-0 rounded-full shadow-[0_0_0_3px_var(--color-hof),0_0_0_5px_var(--color-hof-ring)] md:size-16"
                />
                <span aria-hidden className="mt-3 text-[13px] leading-snug font-semibold text-hof-ink min-[380px]:whitespace-nowrap group-hover:underline sm:text-sm lg:text-[15px]">
                  <span className="block">{first}</span>
                  {rest && <span className="block">{rest}</span>}
                </span>
                <span aria-hidden className="mt-0.5 text-[13px] text-hof-text tabular-nums">
                  Mùa {seasonsText}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link
        to="/bang-vang"
        className="mt-7 inline-flex min-h-10 items-center rounded-full border border-hof-ring px-5 text-sm font-semibold text-hof-ink hover:bg-hof-ink/10"
      >
        Vào Bảng vàng
      </Link>
    </section>
  );
}
