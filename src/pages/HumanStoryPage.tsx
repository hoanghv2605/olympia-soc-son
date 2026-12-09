import Markdown, { type Components } from "react-markdown";
import { Link, useParams } from "react-router";
import Breadcrumb from "../components/Breadcrumb";
import FitImg from "../components/FitImg";
import PersonPhoto from "../components/PersonPhoto";
import NotFound from "./NotFound";
import { getHuman, getPerson, humanImage, humanNeighbors, humanPath, personPath, storyMatches } from "../lib/data";
import { asset, formatDate } from "../lib/format";
import { usePageTitle } from "../lib/hooks";
import { imageSize } from "../lib/images";

/** Ảnh trong markdown: đường dẫn tương đối (vd images/...) tính từ thư mục public. */
function resolveSrc(src: string | undefined) {
  if (!src) return src;
  return /^(https?:)?\/\//.test(src) || src.startsWith("data:") ? src : asset(src);
}

/** react-markdown mặc định KHÔNG hiển thị HTML thô trong markdown. `---` thành "• • •". */
const MD: Components = {
  img: ({ src, alt }) => {
    const raw = typeof src === "string" ? src : undefined;
    const local = raw && !/^(https?:)?\/\//.test(raw) && !raw.startsWith("data:") ? raw.replace(/^\.?\//, "") : undefined;
    const size = imageSize(local);
    // Ảnh trong public/: chọn cỡ theo bề ngang bài; width / height giữ chỗ để trang không nhảy khi ảnh tải xong
    return local ? (
      <FitImg path={local} fit="width" alt={alt ?? ""} loading="lazy" decoding="async" width={size?.width} height={size?.height} />
    ) : (
      <img src={resolveSrc(raw)} alt={alt ?? ""} loading="lazy" />
    );
  },
  hr: () => (
    <div role="separator" className="story-sep">
      <span aria-hidden>• • •</span>
    </div>
  ),
};

/** Tách bài ở dòng `---` đầu tiên (bỏ dòng đó); không có thì tách sau đoạn đầu tiên. */
function splitBody(body: string): [string, string] {
  const text = body.trim();
  const hr = /^[ \t]*---[ \t]*$/m.exec(text);
  if (hr) return [text.slice(0, hr.index).trim(), text.slice(hr.index + hr[0].length).trim()];
  const gap = /\n[ \t]*\n/.exec(text);
  if (!gap) return [text, ""];
  return [text.slice(0, gap.index).trim(), text.slice(gap.index + gap[0].length).trim()];
}

/**
 * Trang bài Human of OSS (v0.29): đầu bài (tập · ngày, `h1` = headline, tên · vai trò), thẻ nhân vật dính bên phải
 * (ảnh 4:5, nút hồ sơ OSSPEDIA, trận đấu được nhắc tới), thân bài có khối trích `quote` đặt ở `---` đầu tiên,
 * cuối bài 2 thẻ Tập trước / Tập sau.
 */
export default function HumanStoryPage() {
  const { slug } = useParams();
  const story = getHuman(slug);
  usePageTitle(story && `${story.name} · Human of OSS`);
  if (!story) return <NotFound />;

  const { prev, next } = humanNeighbors(story.slug);
  const related = storyMatches(story);
  const owner = story.person ? getPerson(story.person) : undefined;
  const [lead, rest] = story.body.trim() ? splitBody(story.body) : ["", ""];

  return (
    <article className="story">
      <div className="story-main">
      <header className="story-head">
        <Breadcrumb items={[{ to: "/human-of-oss", label: "Human of OSS" }, { label: story.name }]} />
        <p className="story-ep">{story.date ? `Tập ${story.stt} · ${formatDate(story.date)}` : `Tập ${story.stt}`}</p>
        <h1 className="story-h1">{story.headline}</h1>
        <p className="story-by">
          <strong>{story.name}</strong>
          {story.title && ` · ${story.title}`}
        </p>
      </header>

      <aside className="story-card" aria-label="Nhân vật">
        <div className="story-card-top">
          <PersonPhoto decorative src={humanImage(story)} seed={story.slug} name={story.name} className="story-card-photo" />
          <div className="min-w-0">
            <p className="story-card-name">{story.name}</p>
            {story.title && <p className="story-card-role">{story.title}</p>}
          </div>
        </div>
        {owner && (
          <Link to={personPath(owner.id)} className="story-card-btn">
            Xem hồ sơ OSSPEDIA
          </Link>
        )}
        {related.length > 0 && (
          <div className="story-card-matches">
            <p className="story-card-label">Trận đấu được nhắc tới</p>
            <ul>
              {related.map((m) => (
                <li key={m.to}>
                  <Link to={m.to}>{`${m.label} mùa ${m.season}`}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      <div className="story-body">
        {lead && (
          <div className="story-part story-lead">
            <Markdown components={MD}>{lead}</Markdown>
          </div>
        )}
        {story.quote && (
          <figure className="story-quote">
            <span aria-hidden className="story-quote-mark">
              “
            </span>
            <blockquote>
              <p>{story.quote}</p>
            </blockquote>
            <figcaption>{`— ${story.name}`}</figcaption>
          </figure>
        )}
        {rest && (
          <div className="story-part">
            <Markdown components={MD}>{rest}</Markdown>
          </div>
        )}
      </div>
      </div>

      <nav aria-label="Các tập Human of OSS" className="story-nav">
        <div className="story-nav-grid">
          {prev ? (
            <Link to={humanPath(prev.slug)} className="story-nav-card">
              <span className="story-nav-label">
                <span aria-hidden className="text-oss">
                  ←
                </span>{" "}
                {`Tập trước · Tập ${prev.stt}`}
              </span>
              <span className="story-nav-title">{prev.headline}</span>
              <span className="story-nav-name">{prev.name}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={humanPath(next.slug)} className="story-nav-card is-next">
              <span className="story-nav-label">
                {`Tập sau · Tập ${next.stt}`}{" "}
                <span aria-hidden className="text-oss">
                  →
                </span>
              </span>
              <span className="story-nav-title">{next.headline}</span>
              <span className="story-nav-name">{next.name}</span>
            </Link>
          ) : (
            <span />
          )}
        </div>
        <p className="mt-6 text-center">
          <Link to="/human-of-oss" className="story-all">
            Tất cả bài Human of OSS
          </Link>
        </p>
      </nav>
    </article>
  );
}
