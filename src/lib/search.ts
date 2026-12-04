// Tìm kiếm không dấu dùng chung (hộp tìm kiếm trên header, ô tìm ở trang chủ OSSPEDIA).
// Tìm thí sinh OSS (`people`), mùa giải, trường, sự kiện, Human of OSS và các mục của Bảng vàng.
import {
  EVENT_TYPE_LABEL,
  RECORD_FIELDS,
  RECORD_LABEL,
  boardPath,
  topRecords,
  type BoardSection,
  championsList,
  eventPath,
  eventTimeLabel,
  events,
  humanPath,
  humans,
  olympiaOnlyPeople,
  olympiaOnlyStoryPath,
  olympiaYearsOf,
  participationsOf,
  people,
  byVietnameseName,
  personPath,
  schoolName,
  schoolPath,
  schoolStat,
  schools,
  seasonPath,
  titleBadges,
} from "./data";
import type { Placement } from "../types";
import { formatSchoolYear, normalize } from "./format";

export type SearchKind = "person" | "season" | "school" | "event" | "human" | "board";

export interface SearchResult {
  id: string;
  kind: SearchKind;
  to: string;
  title: string;
  subtitle: string;
  /** Để vẽ hình đầu dòng (v0.28): thí sinh → id người, mùa → số mùa, trường → id trường, sự kiện → id sự kiện */
  personId?: string;
  season?: number;
  schoolId?: string;
  eventId?: string;
  /** Danh hiệu OSS cao nhất của thí sinh (nhãn ở cuối dòng) */
  placement?: Placement;
}

export interface SearchGroups {
  person: SearchResult[];
  season: SearchResult[];
  school: SearchResult[];
  event: SearchResult[];
  human: SearchResult[];
  board: SearchResult[];
}

export const SEARCH_GROUP_LABEL: Record<SearchKind, string> = {
  person: "Thí sinh",
  season: "Mùa giải",
  school: "Trường",
  event: "Sự kiện",
  human: "Human of OSS",
  board: "Bảng vàng",
};

export const SEARCH_GROUP_ORDER: SearchKind[] = ["person", "season", "school", "event", "human", "board"];

/** Số dòng tối đa mỗi nhóm */
const LIMIT = 6;
/** Riêng Bảng vàng: đủ để "ky luc" ra mục Kỷ lục và cả 6 ô */
const BOARD_LIMIT = 10;

const PLACEMENT_RANK: Record<Placement, number> = { "vo-dich": 0, "a-quan": 1, "giai-ba": 2 };

// Chỉ mục dựng sẵn 1 lần. Thí sinh OSS và người chỉ dự Đường lên đỉnh Olympia chung một danh sách, xếp tên kiểu Việt.
const PEOPLE = [...people, ...olympiaOnlyPeople].sort(byVietnameseName).map((p) => {
  const key = normalize(p.name);
  const seasons = participationsOf(p.id).map((s) => s.season);
  const top = titleBadges(p.id)[0]?.placement;
  // Người chỉ dự Đường lên đỉnh Olympia không có hồ sơ: dẫn tới bài Human of OSS của họ, không có thì mục Olympia ở Bảng vàng
  const storyPath = seasons.length ? undefined : olympiaOnlyStoryPath(p.id);
  const second = seasons.length ? `Mùa ${seasons.join(", ")}` : `Đường lên đỉnh Olympia năm ${olympiaYearsOf(p.id).join(", ")}`;
  return {
    key,
    words: key.split(" "),
    /** Danh hiệu OSS cao nhất: 0 Quán quân, 1 Á quân, 2 Quý quân, 3 chưa có */
    titleRank: top ? PLACEMENT_RANK[top] : 3,
    result: {
      id: p.id,
      kind: "person" as const,
      to: seasons.length ? personPath(p.id) : (storyPath ?? boardPath("olympia")),
      title: p.name,
      subtitle: [schoolName(p.school), second].filter(Boolean).join(" · "),
      personId: p.id,
      placement: top,
    } satisfies SearchResult,
  };
});

/** Mới nhất trước (gõ "mua" / "oss" hiện 6 mùa mới nhất). */
const SEASONS = championsList()
  .map(({ season: s, champions }) => ({
    n: s.season,
    result: {
      id: `mua-${s.season}`,
      kind: "season" as const,
      to: seasonPath(s.season),
      title: `Mùa ${s.season}`,
      subtitle: [
        formatSchoolYear(s.schoolYear),
        champions.length ? `Quán quân ${champions.map((c) => c.person.name).join(", ")}` : "Đang cập nhật",
      ].join(" · "),
      season: s.season,
    } satisfies SearchResult,
  }))
  .sort((a, b) => b.n - a.n);

const SCHOOLS = schools.map((s) => ({
  key: normalize(`${s.name} ${s.short}`),
  keyNoPrefix: normalize(s.name.replace(/^THPT\s+/i, "")),
  result: {
    id: s.id,
    kind: "school" as const,
    to: schoolPath(s.id),
    title: s.name,
    subtitle: `${schoolStat(s).people.length} thí sinh`,
    schoolId: s.id,
  } satisfies SearchResult,
}));

const EVENTS = events.map((e) => ({
  key: normalize(`${e.name} ${e.aka ?? ""} ${EVENT_TYPE_LABEL[e.type]}`),
  result: {
    id: e.id,
    kind: "event" as const,
    to: eventPath(e.id),
    title: e.name,
    subtitle: `${EVENT_TYPE_LABEL[e.type]} · ${eventTimeLabel(e)}`,
    eventId: e.id,
  } satisfies SearchResult,
}));

const HUMANS = humans.map((h) => ({
  key: normalize(`${h.name} ${h.headline} ${h.title}`),
  result: {
    id: h.slug,
    kind: "human" as const,
    to: humanPath(h.slug),
    title: h.name,
    subtitle: `Tập ${h.stt} · ${h.headline}`,
  } satisfies SearchResult,
}));

/** 4 mục lớn của Bảng vàng: tiêu đề + từ khóa thêm. */
const BOARD_SECTION_ITEMS: { section: BoardSection; title: string; keywords: string }[] = [
  { section: "hall-of-fame", title: "Hall of Fame", keywords: "quán quân các mùa" },
  { section: "olympia", title: "THPT Sóc Sơn tại Đường lên đỉnh Olympia", keywords: "vòng nguyệt quế cầu truyền hình" },
  { section: "ky-luc", title: "Kỷ lục", keywords: "kỷ lục điểm số" },
  { section: "chung-ket-lien-tiep", title: "Các thí sinh vào Chung kết 2 năm liên tiếp", keywords: "" },
];

const BOARD = [
  ...BOARD_SECTION_ITEMS.map((s) => ({
    key: normalize(`${s.title} ${s.keywords} bảng vàng`),
    value: undefined as number | undefined,
    result: { id: `board-${s.section}`, kind: "board" as const, to: boardPath(s.section), title: s.title, subtitle: "Bảng vàng" },
  })),
  // Từng ô kỷ lục: điểm và người giữ tính từ dữ liệu
  ...RECORD_FIELDS.flatMap((field) => {
    const holders = topRecords(field, 10).filter((r) => r.rank === 1);
    if (!holders.length) return [];
    const value = holders[0].value;
    const names = [...new Set(holders.map((h) => h.person.name))].join(", ");
    const title = `Kỷ lục ${RECORD_LABEL[field]} · ${value}`;
    return [
      {
        key: normalize(`${title} kỷ lục điểm ${RECORD_LABEL[field]} ${names} bảng vàng`),
        value: value as number | undefined,
        result: { id: `board-record-${field}`, kind: "board" as const, to: boardPath("ky-luc", field), title, subtitle: `Bảng vàng · ${names}` },
      },
    ];
  }),
];

/**
 * Tìm không dấu, chia 6 nhóm (mỗi nhóm tối đa 6 dòng):
 * - Thí sinh (kể cả người chỉ dự Đường lên đỉnh Olympia): tên chứa từ khóa. Xếp hạng: tên gọi (từ cuối) trùng từ khóa → có 1 từ trùng → có từ bắt đầu bằng
 *   từ khóa → chỉ chứa; cùng mức thì người có danh hiệu OSS cao hơn trước, rồi theo thứ tự ABC;
 * - Mùa giải: "mùa 4", "mua 4", "oss4", "4" → Mùa 4; gõ "mua" / "oss" → 6 mùa mới nhất;
 * - Trường: tên hoặc chữ viết tắt chứa từ khóa;
 * - Sự kiện: tên, tên ngắn, tên khác (aka) hoặc loại sự kiện chứa từ khóa (gõ số mùa ngắn như "4" thì không tìm sự kiện);
 * - Human of OSS: tên, tiêu đề bài hoặc chức danh;
 * - Bảng vàng (tối đa 10 dòng): tên mục, từ khóa, người giữ kỷ lục; gõ toàn chữ số thì chỉ khớp đúng điểm kỷ lục.
 */
export function searchAll(query: string): SearchGroups {
  const q = normalize(query).replace(/\s+/g, " ");
  if (!q) return { person: [], season: [], school: [], event: [], human: [], board: [] };

  const matchLevel = (p: (typeof PEOPLE)[number]) =>
    p.words[p.words.length - 1] === q ? 0 : p.words.includes(q) || ` ${p.key} `.includes(` ${q} `) ? 1 : ` ${p.key}`.includes(` ${q}`) ? 2 : 3;
  const person = PEOPLE.filter((p) => p.key.includes(q))
    .map((p, i) => ({ p, i, level: matchLevel(p) }))
    .sort((a, b) => a.level - b.level || a.p.titleRank - b.p.titleRank || a.i - b.i)
    .slice(0, LIMIT)
    .map((x) => x.p.result);

  const num = /^(?:mua|oss)?\s*(\d+)$/.exec(q);
  const season = num
    ? SEASONS.filter((s) => s.n === Number(num[1])).map((s) => s.result)
    : /^(mua|oss)$/.test(q)
      ? SEASONS.slice(0, LIMIT).map((s) => s.result)
      : [];

  const school = SCHOOLS.filter((s) => s.key.includes(q) || s.keyNoPrefix.includes(q))
    .slice(0, LIMIT)
    .map((s) => s.result);

  const event = num && q.length <= 2 ? [] : EVENTS.filter((e) => e.key.includes(q)).slice(0, LIMIT).map((e) => e.result);

  const human = num && q.length <= 2 ? [] : HUMANS.filter((h) => h.key.includes(q)).slice(0, LIMIT).map((h) => h.result);

  const digits = /^\d+$/.test(q);
  const board = BOARD.filter((b) => (digits ? String(b.value) === q : q.length >= 2 && b.key.includes(q)))
    .slice(0, BOARD_LIMIT)
    .map((b) => b.result);

  return { person, season, school, event, human, board };
}

/** Gộp các nhóm thành 1 danh sách theo thứ tự hiển thị (dùng cho phím ↑ ↓). */
export function flattenGroups(groups: SearchGroups) {
  return SEARCH_GROUP_ORDER.flatMap((k) => groups[k]);
}

export interface HighlightPart {
  text: string;
  hit: boolean;
}

/** Bỏ dấu một ký tự (như `normalize` nhưng không cắt khoảng trắng), giữ đúng 1 ký tự để vị trí khớp ứng đúng chữ gốc. */
function foldChar(c: string) {
  return c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}

/**
 * Chia `title` thành các đoạn để tô phần khớp với từ khoá (không dấu, chỉ lần khớp đầu tiên).
 * Từ khoá không nằm trong `title` (vd khớp ở chữ viết tắt của trường, ở dòng phụ) thì trả về nguyên chuỗi, không tô.
 */
export function highlightParts(title: string, query: string): HighlightPart[] {
  const q = normalize(query).replace(/\s+/g, " ");
  if (!q) return [{ text: title, hit: false }];
  const chars = Array.from(title);
  let folded = "";
  const at: number[] = []; // vị trí trong `folded` → chỉ số ký tự trong `chars`
  chars.forEach((c, i) => {
    const f = /\s/.test(c) ? " " : foldChar(c);
    for (const _ of f) at.push(i);
    folded += f;
  });
  const idx = folded.indexOf(q);
  if (idx < 0) return [{ text: title, hit: false }];
  const start = at[idx];
  const end = at[idx + q.length - 1] + 1;
  return [
    { text: chars.slice(0, start).join(""), hit: false },
    { text: chars.slice(start, end).join(""), hit: true },
    { text: chars.slice(end).join(""), hit: false },
  ].filter((p) => p.text);
}
