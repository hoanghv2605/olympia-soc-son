// Một cửa duy nhất để lấy dữ liệu. Các trang chỉ import từ đây,
// sau này đổi nguồn dữ liệu (JSON → Google Sheets/Supabase) chỉ cần sửa file này.
// Mọi số liệu tính được (quán quân, kỷ lục, thống kê...) đều TÍNH ở đây, không gõ tay.
import { formatDate, formatSchoolYear, formatScoreVi, inSentence, joinViText } from "./format";
import { hasImage, listImages } from "./images";
import { departmentPhotoFile, eventPersonPhotoFile, eventPhotoFiles, humanPhotoFile, personPhotoFiles } from "./photo-names";
import { type Medal } from "./medal";
import siteJson from "../data/site.json";
import schoolsJson from "../data/schools.json";
import peopleJson from "../data/people.json";
import seasonsJson from "../data/seasons.json";
import qualifyingJson from "../data/qualifying.json";
import matchesJson from "../data/matches.json";
import olympiaJson from "../data/olympia.json";
import olympiaMatchesJson from "../data/olympia-tran.json";
import milestonesJson from "../data/milestones.json";
import statsJson from "../data/stats.json";
import departmentsJson from "../data/departments.json";
import contactsJson from "../data/contacts.json";
import humansJson from "../data/humans.json";
import testimonialsJson from "../data/testimonials.json";
import partnersJson from "../data/partners.json";
import eventsJson from "../data/events.json";
import registrationJson from "../data/dang-ky.json";
import type {
  Competition,
  ContactPerson,
  DocData,
  EventResult,
  EventType,
  Department,
  HumanStory,
  Match,
  MatchResult,
  Milestone,
  OlympiaMatch,
  OlympiaMatchResult,
  OlympiaPeriod,
  OlympiaRecord,
  OlympiaStage,
  Partner,
  Person,
  Placement,
  QualifyingEntry,
  Gender,
  RegistrationData,
  SeasonRegistration,
  School,
  Site,
  SiteEvent,
  Season,
  Stat,
  StatEntry,
  StatGroup,
  StatScope,
  Testimonial,
  TimelineItem,
  PartnerGroup,
} from "../types";

// ===== Dữ liệu gốc =====

export const site: Site = siteJson;
export const schools = schoolsJson as School[];
/** Mở rộng chữ viết tắt tên vòng trong chữ nhập tay: "BK" → "Bán kết", "CK" → "Chung kết". */
function expandRoundAbbr(text: string) {
  return text.replace(/\bBK\b/g, "Bán kết").replace(/\bCK\b/g, "Chung kết");
}

export const seasons: Season[] = (seasonsJson as Season[])
  .map((s) => ({ ...s, hosts: s.hosts.map(expandRoundAbbr) }))
  .sort((a, b) => a.season - b.season);
export const qualifying = (qualifyingJson as QualifyingEntry[])
  .slice()
  .sort((a, b) => a.season - b.season || a.rank - b.rank);
export const matches = (matchesJson as Match[])
  .slice()
  .sort((a, b) => a.season - b.season || roundOrder(a) - roundOrder(b));
export const olympia = olympiaJson as OlympiaRecord[];

/** Trận Đường lên đỉnh Olympia có thí sinh OSS (mỗi trận 4 người, `results` theo `pos`). */
export const olympiaMatches: OlympiaMatch[] = (olympiaMatchesJson as OlympiaMatch[]).map((m) => ({
  ...m,
  results: m.results.slice().sort((a, b) => a.pos - b.pos),
}));
const olympiaMatchById = new Map(olympiaMatches.map((m) => [m.id, m]));

/** Trận của một dòng `olympia.json` (qua `match`), không có thì `undefined`. */
export function olympiaMatchOf(record: OlympiaRecord): OlympiaMatch | undefined {
  return record.match ? olympiaMatchById.get(record.match) : undefined;
}

export interface OlympiaTie {
  /** Những người cùng `total`, theo hạng rồi vị trí đứng */
  people: OlympiaMatchResult[];
  total: number;
  /** true = cùng hạng (cùng giải); false = câu hỏi phụ tách hạng, người đầu tiên thắng */
  sameRank: boolean;
  /** Giải chung khi `sameRank` */
  award: string;
}

/** Các nhóm ≥ 2 người bằng `total` trong trận. */
export function olympiaTieInfo(match: OlympiaMatch): OlympiaTie[] {
  const groups = new Map<number, OlympiaMatchResult[]>();
  for (const r of match.results) groups.set(r.total, [...(groups.get(r.total) ?? []), r]);
  return [...groups.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([total, list]) => {
      const people = list.slice().sort((a, b) => a.rank - b.rank || a.pos - b.pos);
      return { people, total, sameRank: people.every((p) => p.rank === people[0].rank), award: people[0].award };
    })
    .sort((a, b) => a.people[0].rank - b.people[0].rank);
}

/**
 * Câu chú thích dưới bảng cả trận ĐLĐO: trận có `note` thì dùng `note`; không thì mỗi nhóm bằng điểm một câu
 * ("A và B cùng 260 điểm, A thắng câu hỏi phụ." / "A và B cùng 140 điểm, cùng nhận giải Nhì."). Không có ai bằng điểm thì "".
 */
export function olympiaTieText(match: OlympiaMatch): string {
  if (match.note) return match.note;
  return olympiaTieInfo(match)
    .map((t) => {
      const names = joinViText(t.people.map((p) => p.name));
      return t.sameRank
        ? `${names} cùng ${t.total} điểm, cùng nhận ${inSentence(t.award)}.`
        : `${names} cùng ${t.total} điểm, ${t.people[0].name} thắng câu hỏi phụ.`;
    })
    .join(" ");
}
/** Số liệu đăng kí dự thi (chỉ số đếm). Khai báo ở đầu file vì "Con số ấn tượng" bên dưới cần tới. */
const registration = registrationJson as unknown as RegistrationData;
export const departments = departmentsJson as Department[];
export const contacts = contactsJson as ContactPerson[];
/** Câu chuyện Human of OSS, xếp theo `stt` tăng dần (stt trùng nhau thì build báo lỗi, xem scripts/gen-image-manifest.mjs). */
export const humans = (humansJson as HumanStory[]).slice().sort((a, b) => a.stt - b.stt);
/** Nhận xét (trang chủ), theo thứ tự trong file; mục thiếu trích dẫn thì bỏ */
export const testimonials = (testimonialsJson as Testimonial[]).filter((t) => t.quote?.trim());
/** Đơn vị đồng hành (trang chủ), theo thứ tự trong file */
export const partners = partnersJson as Partner[];
/** Nhóm đơn vị đồng hành theo thứ tự hiển thị; nhóm trống thì ẩn. */
export const PARTNER_GROUPS: { group: PartnerGroup; label: string }[] = [
  { group: "phoi-hop", label: "Đơn vị phối hợp tổ chức" },
  { group: "tai-tro", label: "Nhà tài trợ" },
  { group: "dong-hanh", label: "Đơn vị đồng hành" },
];
export const partnerGroups = PARTNER_GROUPS.map((g) => ({ ...g, items: partners.filter((p) => p.group === g.group) })).filter((g) => g.items.length > 0);

/** Số ô ở trang Human of OSS (định nghĩa ở photo-names.js để script Node dùng chung). */
export { HUMAN_SLOTS } from "./photo-names";

/** Tên gọi (từ cuối) để xếp theo thứ tự ABC kiểu Việt Nam. */
function lastNameKey(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return `${parts[parts.length - 1]} ${fullName}`;
}

export function byVietnameseName(a: Person, b: Person) {
  return lastNameKey(a.name).localeCompare(lastNameKey(b.name), "vi");
}

/** Mọi người trong people.json (gồm cả người chỉ thi Đường lên đỉnh Olympia, không thi OSS). Chỉ dùng nội bộ. */
const allPeople: Person[] = (peopleJson as Person[]).slice().sort(byVietnameseName);

/** Thí sinh OSS = người có ít nhất 1 dòng trong qualifying.json. */
const ossIds = new Set(qualifying.map((q) => q.person));

export function isOssContestant(id: string) {
  return ossIds.has(id);
}

/** Thí sinh OSS (OSSPEDIA chỉ dùng danh sách này). */
export const people: Person[] = allPeople.filter((p) => ossIds.has(p.id));

function roundOrder(m: Match) {
  return m.round === "chung-ket" ? 100 : m.number;
}

// ===== Tra cứu =====

const peopleById = new Map(people.map((p) => [p.id, p]));
const allPeopleById = new Map(allPeople.map((p) => [p.id, p]));
const schoolsById = new Map(schools.map((s) => [s.id, s]));

/** Thí sinh OSS theo mã (người không thi OSS → undefined, nên hồ sơ ra 404). */
export function getPerson(id: string | undefined) {
  return id ? peopleById.get(id) : undefined;
}

export function personName(id: string) {
  return allPeopleById.get(id)?.name ?? id;
}

export function getSchool(id: string | undefined) {
  return id ? schoolsById.get(id) : undefined;
}

export function schoolName(id: string) {
  return schoolsById.get(id)?.name ?? id;
}

export function getSeason(n: number) {
  return seasons.find((s) => s.season === n);
}

export function seasonSlug(n: number) {
  return `mua-${n}`;
}

export function seasonPath(n: number) {
  return `/wiki/cuoc-thi/${seasonSlug(n)}`;
}

export function libraryPath(n: number) {
  return `/thu-vien/mua-${n}`;
}

export function personPath(id: string) {
  return `/wiki/thi-sinh/${id}`;
}

export function schoolPath(id: string) {
  return `/wiki/truong/${id}`;
}

export const PLACEMENT_LABEL: Record<Placement, string> = {
  "vo-dich": "Quán quân",
  "a-quan": "Á quân",
  "giai-ba": "Quý quân",
};

/** Tên vòng đầy đủ (không viết tắt): không truyền trận = "Vòng loại"; "Bán kết 3"; "Chung kết". */
export function roundLabel(match?: Match) {
  if (!match) return "Vòng loại";
  return match.round === "chung-ket" ? "Chung kết" : `Bán kết ${match.number}`;
}

// ===== Mã trận trong đường dẫn: ?tran=vl | bk1 | bk2 | bk3 | ck (trang mùa và trang sự kiện dạng mùa thi) =====

/** Mã ổn định của một vòng / trận: không truyền trận = Vòng loại. */
export function matchCode(match?: Pick<Match, "round" | "number">) {
  if (!match) return "vl";
  return match.round === "chung-ket" ? "ck" : `bk${match.number}`;
}

/** Mã trận → id phần tử trên trang (`vong-loai`, `ban-ket-n`, `chung-ket`); mã sai → undefined. */
export function matchAnchor(code: string | null | undefined) {
  if (code === "vl") return "vong-loai";
  if (code === "ck") return "chung-ket";
  const semi = /^bk(\d+)$/.exec(code ?? "");
  return semi ? `ban-ket-${semi[1]}` : undefined;
}

/** Ngược lại: id phần tử → mã trận; mục không phải một trận (vd "ban-ket") → undefined. */
export function anchorCode(anchor: string) {
  if (anchor === "vong-loai") return "vl";
  if (anchor === "chung-ket") return "ck";
  const semi = /^ban-ket-(\d+)$/.exec(anchor);
  return semi ? `bk${semi[1]}` : undefined;
}

/** Đường dẫn mở trang mùa đúng trận (không truyền trận = Vòng loại). */
export function matchPath(season: number, match?: Match) {
  return `${seasonPath(season)}?tran=${matchCode(match)}`;
}

const SEMI_RESULT = ["Giải Nhất", "Giải Nhì", "Giải Ba", "Giải Ba"];

/**
 * Kết quả của một thí sinh ở một vòng:
 * - Vòng loại (không truyền trận): "Hạng {rank}";
 * - Bán kết: theo `rank` (đã tính sẵn đồng hạng, câu hỏi phụ): 1 → Giải Nhất, 2 → Giải Nhì, 3 hoặc 4 → Giải Ba;
 * - Chung kết: theo `placement` → Quán quân / Á quân / Quý quân.
 */
export function resultLabel(match: Match | undefined, entry: { rank: number; placement?: Placement }) {
  if (!match) return `Hạng ${entry.rank}`;
  if (match.round === "chung-ket") return entry.placement ? PLACEMENT_LABEL[entry.placement] : `Hạng ${entry.rank}`;
  return SEMI_RESULT[entry.rank - 1] ?? "Giải Ba";
}

// ===== Sự kiện khác: src/data/events.json (nằm ngoài mọi thống kê OSS) =====

/** Sự kiện xếp theo `stt` tăng dần (= theo ngày; thứ tự hiển thị ở mọi nơi). */
export const events = (eventsJson as SiteEvent[]).slice().sort((a, b) => a.stt - b.stt);

// Dữ liệu sự kiện dạng mùa thi (DOC3, DOC4…): src/data/su-kien/*.json, tách khỏi mọi thống kê OSS
const docModules = import.meta.glob("../data/su-kien/*.json", { eager: true, import: "default" }) as Record<string, DocData>;
/** Dữ liệu thi đấu của sự kiện dạng "mua-thi" (theo `dataFile`); undefined nếu không có. */
export function getDoc(event: SiteEvent | undefined): DocData | undefined {
  return event?.dataFile ? docModules[`../data/${event.dataFile}`] : undefined;
}
const docsByEvent: Record<string, DocData> = Object.fromEntries(events.flatMap((e) => {
  const d = getDoc(e);
  return d ? [[e.id, d] as const] : [];
}));

export const EVENT_TYPE_LABEL: Record<EventType, string> = {
  "rung-chuong-vang": "Rung chuông vàng",
  "toa-dam": "Tọa đàm",
  "giao-luu": "Giao lưu",
  "dac-biet": "Sự kiện đặc biệt",
  "cuoc-thi": "Cuộc thi",
};

export const EVENT_ROLE_LABEL = {
  "to-chuc": "Tổ chức",
  "dong-to-chuc": "Đồng tổ chức",
  "tham-gia": "Tham gia",
} as const;

export const EVENT_RESULT_LABEL: Record<EventResult, string> = {
  "giai-nhat": "Giải Nhất",
  "giai-nhi": "Giải Nhì",
  "giai-ba": "Giải Ba",
  "giai-khuyen-khich": "Giải Khuyến khích",
  "quan-quan": "Quán quân",
  "a-quan": "Á quân",
  "quy-quan": "Quý quân",
  "tham-du": "Tham dự",
  "khach-moi": "Khách mời",
};

const EVENT_RESULT_MEDAL: Partial<Record<EventResult, Medal>> = {
  "giai-nhat": "gold",
  "quan-quan": "gold",
  "giai-nhi": "silver",
  "a-quan": "silver",
  "giai-ba": "bronze",
  "quy-quan": "bronze",
};
/** Màu huy chương của kết quả sự kiện; Giải Khuyến khích, Tham dự, Khách mời không có màu (null). */
export function eventResultMedal(result: EventResult | undefined): Medal | null {
  return (result && EVENT_RESULT_MEDAL[result]) || null;
}

export function getEvent(id: string | undefined) {
  return id ? events.find((e) => e.id === id) : undefined;
}

export function eventPath(id: string) {
  return `/wiki/su-kien/${id}`;
}

export function eventLibraryPath(id: string) {
  return `/thu-vien/su-kien/${id}`;
}

/** Nhãn thời gian: "Năm học 2023–2024" (có schoolYear) hoặc "{year}"; `short` bỏ chữ "Năm học". */
export function eventTimeLabel(e: SiteEvent, opts: { short?: boolean } = {}) {
  if (!e.schoolYear) return String(e.year);
  const y = formatSchoolYear(e.schoolYear);
  return opts.short ? y : `Năm học ${y}`;
}

/** Ngày của sự kiện: "18/02/2024" hoặc "19/05/2024 – 25/05/2024" (có `endDate`); null nếu chưa có ngày. */
export function eventDateLabel(e: SiteEvent) {
  if (!e.date) return null;
  return e.endDate ? `${formatDate(e.date)} – ${formatDate(e.endDate)}` : formatDate(e.date);
}

/** Sự kiện trước / sau theo `stt`; `only` lọc (vd chỉ sự kiện có ảnh). */
export function eventNeighbors(id: string, only: (e: SiteEvent) => boolean = () => true) {
  const i = events.findIndex((e) => e.id === id);
  return {
    prev: events.slice(0, Math.max(i, 0)).reverse().find(only),
    next: events.slice(i + 1).find(only),
  };
}

/** Quán quân của sự kiện dạng mùa thi (từ Chung kết trong file dữ liệu). */
export function docChampions(event: SiteEvent) {
  return getDoc(event)?.final.results.filter((r) => r.result === "quan-quan") ?? [];
}

/** Một người tham gia sự kiện: kết quả (nếu có) và ngữ cảnh ("Trận 2", "đội A", "Bán kết 3"). */
export interface PersonEvent {
  event: SiteEvent;
  result?: EventResult;
  context?: string;
}

/** Kết quả của một người ở một sự kiện (theo `person` / `ossPerson`); undefined nếu người đó không tham gia. */
function participationOf(event: SiteEvent, personId: string): Omit<PersonEvent, "event"> | undefined {
  const matchList = event.matches ?? [];
  for (const m of matchList) {
    const p = m.participants.find((x) => x.person === personId);
    if (p) return { result: p.result, context: matchList.length > 1 ? m.title : undefined };
  }
  const p = event.participants?.find((x) => x.person === personId);
  if (p) return { result: p.result };
  for (const t of event.teams ?? []) {
    if (t.members?.some((m) => m.person === personId)) return { result: t.result, context: `đội ${t.name}` };
  }
  const doc = getDoc(event);
  if (doc) {
    const fin = doc.final.results.find((r) => r.ossPerson === personId);
    if (fin) return { result: fin.result };
    for (const semi of doc.semifinals) {
      const r = semi.results.find((x) => x.ossPerson === personId);
      if (r) return { result: r.result, context: `Bán kết ${semi.no}` };
    }
    if (doc.qualifying.some((q) => q.ossPerson === personId)) return {};
  }
  return undefined;
}

/** Các sự kiện một người tham gia (theo ngày) kèm kết quả, để hiện ở hồ sơ. */
export function eventsOfPerson(personId: string): PersonEvent[] {
  return events.flatMap((event): PersonEvent[] => {
    const part = participationOf(event, personId);
    return part ? [{ event, ...part }] : [];
  });
}

/** "Giải Nhất (Trận 2)", "Giải Khuyến khích (đội A)", "Tham dự"; không có kết quả thì "Tham dự". */
export function personEventText(pe: Pick<PersonEvent, "result" | "context">) {
  const { label, context } = personEventParts(pe);
  return context ? `${label} (${context})` : label;
}

/** Kết quả sự kiện tách 2 phần: nhãn ("Giải Ba") và ngữ cảnh ("Trận 2"), để nhãn đặc chỉ bọc phần giải. */
export function personEventParts(pe: Pick<PersonEvent, "result" | "context">) {
  return { label: pe.result ? EVENT_RESULT_LABEL[pe.result] : "Tham dự", context: pe.context };
}

/** Ảnh bìa sự kiện: images/bia/{id}-bia.jpg (ngang 3:2) nếu có thật. */
export function eventCoverPhoto(id: string) {
  const path = `images/bia/${id}-bia.jpg`;
  return hasImage(path) ? path : undefined;
}

/** Ảnh trao giải (images/{awardPhoto.src}) nếu có thật. */
export function eventAwardPhoto(e: SiteEvent) {
  const src = e.awardPhoto && `images/${e.awardPhoto.src}`;
  return e.awardPhoto && hasImage(src) ? { src, caption: e.awardPhoto.caption } : undefined;
}

/** Một ảnh trong thư viện: `alt` đầy đủ, `label` nhãn ngắn trên viên chú thích của lưới (v0.30). */
export interface LibraryPhoto {
  src: string;
  alt: string;
  label: string;
}

/** Ảnh trong thư viện sự kiện: ảnh bìa → ảnh trao giải → ảnh trong images/thu-vien/su-kien/{id}/ (tên file kiểu tự nhiên). */
export function eventPhotos(id: string): LibraryPhoto[] {
  const event = getEvent(id);
  const name = event?.name ?? id;
  const out: LibraryPhoto[] = [];
  const cover = eventCoverPhoto(id);
  if (cover) out.push({ src: cover, alt: `Ảnh bìa ${name}`, label: "Ảnh bìa" });
  const award = event && eventAwardPhoto(event);
  if (award) out.push({ src: award.src, alt: award.caption, label: award.caption });
  listImages(`images/thu-vien/su-kien/${id}/`).forEach((src, i) => out.push({ src, alt: `Ảnh ${name} (${i + 1})`, label: `Ảnh ${i + 1}` }));
  return out;
}

export function eventLibraryCount(id: string) {
  return eventPhotos(id).length;
}

/** Ảnh dùng làm bìa (thẻ, ô thư viện, dải ảnh mờ): ảnh bìa → ảnh trao giải → ảnh đầu tiên của thư viện sự kiện. */
export function eventImage(id: string) {
  return eventPhotos(id)[0]?.src;
}

// ===== Nguồn dữ liệu cuộc thi cho bảng / biểu đồ dùng chung =====

/** OSS (mặc định): mọi thí sinh trong trận đều có hồ sơ OSSPEDIA. */
export const ossCompetition: Competition = {
  personName,
  personTo: personPath,
  previewId: (id) => id,
  schoolName,
  avatar: (id, season) => personPhoto(id, { season }),
  seasonLabel: (m) => `mùa ${m.season}`,
};

// ===== Human of OSS: thông tin trong humans.json, nội dung trong src/content/human-of-oss/<slug>.md =====

// File bắt đầu bằng "_" (vd _mau.md) là file mẫu, không nạp
const humanBodies = import.meta.glob(["../content/human-of-oss/*.md", "!../content/human-of-oss/_*.md"], {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

/** Bài viết Human of OSS kèm nội dung markdown (chuỗi rỗng nếu chưa có file .md). */
export function getHuman(slug: string | undefined) {
  const story = humans.find((h) => h.slug === slug);
  if (!story) return undefined;
  return { ...story, body: humanBodies[`../content/human-of-oss/${story.slug}.md`] ?? "" };
}

/** Các tập Human of OSS của một người (theo `person`), xếp theo `stt`. */
export function humansOfPerson(personId: string) {
  return humans.filter((h) => h.person === personId);
}

/** Trận được nhắc tới trong một bài (`tranLienQuan`): tên vòng, mùa và link tới đúng trận. */
export function storyMatches(story: HumanStory) {
  return (story.tranLienQuan ?? []).flatMap(({ mua, tran }) => {
    const match = matches.find((m) => m.season === mua && matchCode(m) === tran);
    if (!match && !(tran === "vl" && getSeason(mua))) return [];
    return [{ season: mua, label: roundLabel(match), to: matchPath(mua, match) }];
  });
}

/** Các bài Human of OSS kể về một trận (mã `tran`) của mùa. */
export function storiesOfMatch(season: number, code: string) {
  return humans.filter((h) => h.tranLienQuan?.some((t) => t.mua === season && t.tran === code));
}

export function humanPath(slug: string) {
  return `/human-of-oss/${slug}`;
}

// ===== Ảnh theo quy ước tên file (không khai báo trong JSON) =====

/**
 * Ảnh thí sinh theo quy ước `thi-sinh/s{mùa}-{slug họ tên}-{mã trường}.jpg` (mỗi lượt vào top 12 một ảnh;
 * người chỉ thi Đường lên đỉnh Olympia: `o{năm}-...`). Tên file tính ở photo-names.js (dùng chung với script Node).
 */
const photoFilesByPerson = new Map<string, ReturnType<typeof personPhotoFiles>>();
for (const f of personPhotoFiles({
  people: peopleJson as Person[],
  qualifying: qualifyingJson as QualifyingEntry[],
  olympia: olympiaJson as OlympiaRecord[],
  schools: schoolsJson as School[],
  matches: matchesJson as Match[],
})) {
  photoFilesByPerson.set(f.personId, [...(photoFilesByPerson.get(f.personId) ?? []), f]);
}
// Ảnh người chơi tại sự kiện (tách riêng, không lẫn vào ảnh mùa OSS / Olympia)
const eventPhotoList = eventPhotoFiles(events, schoolsJson as School[], docsByEvent);

/** Tùy chọn chọn ảnh: `season` = ưu tiên ảnh mùa đó; `olympia: true` = ưu tiên ảnh Đường lên đỉnh Olympia; `event` = ưu tiên ảnh tại sự kiện. */
export interface PhotoOptions {
  season?: number;
  olympia?: boolean;
  /** Mã sự kiện: ưu tiên ảnh người đó tại sự kiện (thi-sinh/{photoKey}-…), rồi theo thứ tự mặc định. */
  event?: string;
}

/**
 * Danh sách ảnh ứng viên của một người, theo thứ tự ưu tiên, chỉ lấy ảnh có thật (ảnh mẫu không tính):
 * - mặc định: mùa mới nhất → cũ hơn; có `season` → ảnh đúng mùa đó trước, rồi các mùa khác (mới trước);
 * - `olympia: true`: ảnh `o…` (năm mới trước) → ảnh mùa OSS mới nhất → mùa cũ hơn;
 * - người chỉ thi Đường lên đỉnh Olympia (không có ảnh mùa): ảnh `o…`.
 * Không có ảnh nào → mảng rỗng (dùng ảnh giữ chỗ).
 */
export function personPhotos(personId: string, opts: PhotoOptions = {}): string[] {
  const files = photoFilesByPerson.get(personId) ?? [];
  const oss = files.filter((f) => f.kind === "oss").sort((a, b) => (b.season ?? 0) - (a.season ?? 0));
  if (opts.season !== undefined) oss.sort((a, b) => Number(b.season === opts.season) - Number(a.season === opts.season));
  const olym = files.filter((f) => f.kind === "olympia").sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  const ordered = opts.olympia ? [...olym, ...oss] : oss.length ? oss : olym;
  const ev = opts.event ? eventPhotoList.filter((f) => f.personId === personId && f.eventId === opts.event) : [];
  return [...ev, ...ordered].map((f) => `images/thi-sinh/${f.file}`).filter((p) => hasImage(p));
}

/** Ảnh đầu tiên có thật (xem `personPhotos`), hoặc undefined nếu chưa có ảnh. */
export function personPhoto(personId: string, opts: PhotoOptions = {}): string | undefined {
  return personPhotos(personId, opts)[0];
}

/** Ảnh Hall of Fame của Quán quân: `…-win.jpg` của mùa vô địch gần nhất (mùa lớn nhất) → ảnh mùa đó → ảnh mùa khác. */
export function championPhoto(personId: string): string | undefined {
  const wins = (photoFilesByPerson.get(personId) ?? []).filter((f) => f.kind === "win");
  const win = wins.reduce<(typeof wins)[number] | undefined>((best, f) => (!best || (f.season ?? 0) > (best.season ?? 0) ? f : best), undefined);
  const winPath = win && `images/thi-sinh/${win.file}`;
  if (winPath && hasImage(winPath)) return winPath;
  return personPhoto(personId, { season: win?.season });
}

/** Ảnh Quán quân ở khung thông tin trang mùa: `…-win.jpg` đúng mùa đó (có thật) → ảnh mùa đó (`personPhoto`). */
export function championSeasonPhoto(personId: string, season: number): string | undefined {
  const win = photoFilesByPerson.get(personId)?.find((f) => f.kind === "win" && f.season === season);
  const winPath = win && `images/thi-sinh/${win.file}`;
  if (winPath && hasImage(winPath)) return winPath;
  return personPhoto(personId, { season });
}

/** Ảnh Đường lên đỉnh Olympia đúng năm đó (không lùi về năm khác); dùng ở hồ sơ thí sinh khi chọn "O{năm}". */
export function personOlympiaPhoto(personId: string, year: number): string | undefined {
  const f = photoFilesByPerson.get(personId)?.find((x) => x.kind === "olympia" && x.year === year);
  const path = f && `images/thi-sinh/${f.file}`;
  return path && hasImage(path) ? path : undefined;
}

/** Ảnh đúng mùa đó (không lùi về mùa khác); dùng ở hồ sơ thí sinh khi chọn mùa. */
export function personSeasonPhoto(personId: string, season: number): string | undefined {
  const f = photoFilesByPerson.get(personId)?.find((x) => x.kind === "oss" && x.season === season);
  const path = f && `images/thi-sinh/${f.file}`;
  return path && hasImage(path) ? path : undefined;
}

/** Ảnh người đó tại sự kiện (không lùi về ảnh khác); dùng ở hồ sơ thí sinh khi chọn nút sự kiện. */
export function personEventPhoto(personId: string, eventId: string): string | undefined {
  const f = eventPhotoList.find((x) => x.personId === personId && x.eventId === eventId);
  const path = f && `images/thi-sinh/${f.file}`;
  return path && hasImage(path) ? path : undefined;
}

/** Ảnh một người chơi ở sự kiện: ảnh tại sự kiện → ảnh mặc định của người đó (nếu có) → undefined (giữ chỗ). */
export function eventParticipantPhoto(event: SiteEvent, p: { name: string; person?: string; ossPerson?: string; school?: string }): string | undefined {
  if (event.photoKey && p.school && schools.some((s) => s.id === p.school)) {
    const own = `images/thi-sinh/${eventPersonPhotoFile(event.photoKey, p.name, p.school, schoolsJson as School[])}`;
    if (hasImage(own)) return own;
  }
  const person = p.person ?? p.ossPerson;
  return person && getPerson(person) ? personPhoto(person) : undefined;
}

export function milestonePhoto(date: string) {
  return `images/cot-moc/${date}.jpg`;
}

/** Ảnh ban: images/ban/ban-<id>.jpg (ngang 4:3), suy ra từ `id` ban. */
export function departmentPhoto(d: Department) {
  return `images/${departmentPhotoFile(d.id)}`;
}

/** Ảnh trận đấu: images/tran-dau/<id trận>.jpg (ngang 3:2). Trả về đường dẫn nếu có trong danh sách ảnh. */
export function matchPhoto(matchId: string) {
  const path = `images/tran-dau/${matchId}.jpg`;
  return hasImage(path) ? path : undefined;
}

/** Ảnh bìa mùa n: images/bia/oss{n}-bia.jpg (ngang 3:2) nếu có thật (ảnh mẫu không tính). */
export function coverPhoto(season: number) {
  const path = `images/bia/oss${season}-bia.jpg`;
  return hasImage(path) ? path : undefined;
}

/** Ảnh trong thư viện của mùa n: ảnh bìa đứng đầu, rồi ảnh trận đấu có thật (Bán kết 1…, rồi Chung kết), sau đó ảnh trong images/thu-vien/mua-{n}/ (tên file kiểu tự nhiên). */
export function libraryPhotos(season: number): LibraryPhoto[] {
  const out: LibraryPhoto[] = [];
  const cover = coverPhoto(season);
  if (cover) out.push({ src: cover, alt: `Ảnh bìa Olympia Sóc Sơn mùa ${season}`, label: "Ảnh bìa" });
  for (const m of semifinalsOf(season).slice().sort((a, b) => a.number - b.number)) {
    const src = matchPhoto(m.id);
    if (src) out.push({ src, alt: `Các thí sinh trận Bán kết ${m.number} mùa ${season}`, label: `Bán kết ${m.number}` });
  }
  const final = finalOf(season);
  const finalSrc = final && matchPhoto(final.id);
  if (finalSrc) out.push({ src: finalSrc, alt: `Các thí sinh trận Chung kết mùa ${season}`, label: "Chung kết" });
  listImages(`images/thu-vien/mua-${season}/`).forEach((src, i) =>
    out.push({ src, alt: `Ảnh Olympia Sóc Sơn mùa ${season} (${i + 1})`, label: `Ảnh ${i + 1}` }),
  );
  return out;
}

export function libraryCount(season: number) {
  return libraryPhotos(season).length;
}

/** Ảnh Chung kết của mùa n (images/tran-dau/oss{n}-ck.jpg) nếu có thật. */
export function finalPhoto(season: number) {
  const f = finalOf(season);
  return f ? matchPhoto(f.id) : undefined;
}

/** Mùa lớn nhất có ảnh Chung kết thật: lấy ảnh lớn trang chủ (undefined nếu chưa mùa nào có). */
export function heroSeason() {
  return seasons
    .map((x) => x.season)
    .sort((a, b) => b - a)
    .find((n) => !!finalPhoto(n));
}

/** Ảnh Human of OSS: images/human-of-oss/{stt 2 chữ số}.jpg */
export function humanPhoto(stt: number) {
  return `images/${humanPhotoFile(stt)}`;
}

/** Ảnh hiển thị của một câu chuyện: ảnh riêng → ảnh thí sinh mùa mới nhất (nếu có `person`) → undefined (ảnh giữ chỗ). */
export function humanImage(h: HumanStory): string | undefined {
  const own = humanPhoto(h.stt);
  if (hasImage(own)) return own;
  return h.person ? personPhoto(h.person) : undefined;
}

/** Tập trước / tập sau (chỉ các tập thật). */
export function humanNeighbors(slug: string) {
  const i = humans.findIndex((h) => h.slug === slug);
  return { prev: i > 0 ? humans[i - 1] : undefined, next: i >= 0 ? humans[i + 1] : undefined };
}

/** Bài gốc và ảnh của một nhận xét: người trong bài có hồ sơ OSSPEDIA thì dùng ảnh hồ sơ, không thì ảnh giữ chỗ (chữ viết tắt). */
export function testimonialSource(t: Testimonial) {
  const story = humans.find((h) => h.slug === t.humanSlug);
  const person = story?.person ? getPerson(story.person) : undefined;
  return { story, seed: person?.id ?? t.id, photo: person ? personPhoto(person.id) : undefined };
}

/** Logo đối tác: .svg rồi .png trong public/images/doi-tac/. */
export function partnerLogoCandidates(id: string) {
  return [`images/doi-tac/${id}.svg`, `images/doi-tac/${id}.png`];
}

/** Logo trường: thử lần lượt .svg rồi .png trong public/images/truong/. */
export function schoolLogoCandidates(id: string) {
  return [`images/truong/${id}.svg`, `images/truong/${id}.png`];
}

// ===== Theo mùa =====

export function qualifyingOf(season: number) {
  return qualifying.filter((q) => q.season === season);
}

export function semifinalsOf(season: number) {
  return matches.filter((m) => m.season === season && m.round === "ban-ket");
}

export function finalOf(season: number) {
  return matches.find((m) => m.season === season && m.round === "chung-ket");
}

/** Mùa lớn nhất đã có trận Chung kết (khối "Mùa gần nhất" ở trang chủ). */
export function latestFinalSeason() {
  const n = Math.max(...matches.filter((m) => m.round === "chung-ket").map((m) => m.season));
  return Number.isFinite(n) ? getSeason(n) : undefined;
}

export interface PlacedResult {
  person: Person;
  result: MatchResult;
}

function placed(match: Match | undefined, placement: Placement): PlacedResult[] {
  if (!match) return [];
  return match.results
    .filter((r) => r.placement === placement)
    .sort((a, b) => a.rank - b.rank || (b.total ?? -1) - (a.total ?? -1))
    .map((r) => ({ person: getPerson(r.person) ?? { id: r.person, name: r.person, school: r.school }, result: r }));
}

/** Quán quân / Á quân / Quý quân của một mùa, lấy từ `placement` trận Chung kết (mảng vì có thể đồng hạng). */
export function podium(season: number) {
  const final = finalOf(season);
  return {
    champions: placed(final, "vo-dich"),
    runnersUp: placed(final, "a-quan"),
    thirds: placed(final, "giai-ba"),
  };
}

/** Quán quân từng mùa, dùng cho Trang chủ, Bảng vàng, danh sách mùa. */
export function championsList() {
  return seasons.map((s) => ({ season: s, ...podium(s.season) }));
}

// ===== Thí sinh =====

export interface SeasonParticipation {
  season: number;
  qualifying?: QualifyingEntry;
  matches: { match: Match; result: MatchResult }[];
}

export interface Title {
  season: number;
  placement: Placement;
}

export function participationsOf(personId: string): SeasonParticipation[] {
  const seasonNums = new Set<number>();
  qualifying.forEach((q) => q.person === personId && seasonNums.add(q.season));
  matches.forEach((m) => m.results.some((r) => r.person === personId) && seasonNums.add(m.season));
  return [...seasonNums]
    .sort((a, b) => a - b)
    .map((season) => ({
      season,
      qualifying: qualifying.find((q) => q.season === season && q.person === personId),
      matches: matches
        .filter((m) => m.season === season)
        .flatMap((match) => {
          const result = match.results.find((r) => r.person === personId);
          return result ? [{ match, result }] : [];
        }),
    }));
}

/** Danh hiệu OSS (từ trận Chung kết). */
export function titlesOf(personId: string): Title[] {
  return matches.flatMap((m) => {
    if (m.round !== "chung-ket") return [];
    const r = m.results.find((x) => x.person === personId);
    return r?.placement ? [{ season: m.season, placement: r.placement }] : [];
  });
}

export function olympiaOf(personId: string) {
  return olympia.filter((o) => o.person === personId);
}

export function personProfile(id: string | undefined) {
  const person = getPerson(id);
  if (!person) return undefined;
  return {
    person,
    school: getSchool(person.school),
    participations: participationsOf(person.id),
    titles: titlesOf(person.id),
    olympia: olympiaOf(person.id),
    timeline: personTimeline(person.id),
  };
}

/** Các năm Đường lên đỉnh Olympia (tăng dần, không lặp) của một người. */
export function olympiaYearsOf(personId: string) {
  return [...new Set(olympiaOf(personId).map((r) => r.year))].sort((a, b) => a - b);
}

/**
 * Người chỉ dự Đường lên đỉnh Olympia (v0.28): có trong people.json và olympia.json nhưng không phải thí sinh OSS.
 * Không có hồ sơ OSSPEDIA, không có thẻ xem nhanh; chỉ dùng cho tìm kiếm.
 */
export const olympiaOnlyPeople: Person[] = allPeople.filter((p) => !ossIds.has(p.id) && olympiaOf(p.id).length > 0);

/** Thông tin cho thẻ xem nhanh thí sinh (rê chuột vào tên). Chỉ thí sinh OSS. */
export function personPreview(id: string) {
  const person = getPerson(id);
  if (!person) return undefined;
  const top = titleBadges(id)[0];
  return {
    person,
    school: schoolName(person.school),
    seasons: participationsOf(id).map((p) => p.season),
    /** Danh hiệu OSS cao nhất, vd "Quán quân mùa 9" (thứ tự Quán quân > Á quân > Quý quân) */
    topTitle: top?.text,
    /** Loại danh hiệu cao nhất (chọn màu nhãn) */
    topPlacement: top?.placement,
    olympiaYears: olympiaYearsOf(id),
  };
}

/** "Quán quân mùa 5, 6" ... gộp danh hiệu theo loại. */
export function describeTitles(titles: Title[]) {
  return (Object.keys(PLACEMENT_LABEL) as Placement[]).flatMap((p) => {
    const ss = titles.filter((t) => t.placement === p).map((t) => t.season);
    return ss.length ? [`${PLACEMENT_LABEL[p]} mùa ${ss.join(", ")}`] : [];
  });
}

/** Như `describeTitles` nhưng giữ loại danh hiệu (để chọn màu nhãn): mỗi loại một nhãn "Quán quân mùa 1, 2". */
export function titleBadges(personId: string): { placement: Placement; text: string }[] {
  const titles = titlesOf(personId);
  return (Object.keys(PLACEMENT_LABEL) as Placement[]).flatMap((p) => {
    const ss = titles.filter((t) => t.placement === p).map((t) => t.season);
    return ss.length ? [{ placement: p, text: `${PLACEMENT_LABEL[p]} mùa ${ss.join(", ")}` }] : [];
  });
}

// ===== Trường =====

export interface SchoolStat {
  school: School;
  top12: number;
  champions: number;
  runnersUp: number;
  thirds: number;
  people: Person[];
  /** Tổng lượt vào top 12 của mọi trường (= số dòng qualifying.json). */
  totalTop12: number;
  /** Phần trăm lượt top 12 của trường trên tổng, làm tròn số nguyên. */
  share: number;
}

export function schoolStat(school: School): SchoolStat {
  const finals = matches.filter((m) => m.round === "chung-ket").flatMap((m) => m.results);
  const count = (p: Placement) => finals.filter((r) => r.school === school.id && r.placement === p).length;
  const top12 = qualifying.filter((q) => q.school === school.id).length;
  return {
    school,
    top12,
    totalTop12: qualifying.length,
    share: qualifying.length ? Math.round((top12 / qualifying.length) * 100) : 0,
    champions: count("vo-dich"),
    runnersUp: count("a-quan"),
    thirds: count("giai-ba"),
    people: people.filter((p) => p.school === school.id),
  };
}

/** Thống kê các trường: lượt top 12 giảm dần → số thí sinh giảm dần → tên trường. */
export function schoolStats() {
  return schools
    .map(schoolStat)
    .sort(
      (a, b) =>
        b.top12 - a.top12 || b.people.length - a.people.length || a.school.name.localeCompare(b.school.name, "vi"),
    );
}

/** Câu tổng quan trang Các trường: số thí sinh OSS, số trường có thí sinh, số mùa. */
export function schoolsOverview() {
  return {
    people: people.length,
    schools: new Set(people.map((p) => p.school)).size,
    seasons: seasons.length,
  };
}

// ===== Đăng kí dự thi =====
// Số cộng nhiều mùa tính theo LƯỢT. Khi so với top 12 chỉ tính những mùa đã có số liệu đăng kí.

/** Các mùa đã có số liệu đăng kí, tăng dần. */
export const registrations: SeasonRegistration[] = registration.seasons.slice().sort((a, b) => a.season - b.season);

export function registrationOf(season: number) {
  return registrations.find((r) => r.season === season);
}

export function totalRegistrations() {
  return registrations.reduce((sum, r) => sum + r.total, 0);
}

/** Tên trường: schools.json trước, rồi tới otherSchools (vd "THPT Kim Anh", "Các trường THCS"). */
export function schoolLabel(id: string) {
  return schoolsById.get(id)?.name ?? registration.otherSchools.find((s) => s.id === id)?.name ?? id;
}

function countBy<T>(list: T[], keyOf: (item: T) => string | undefined) {
  const out: Record<string, number> = {};
  for (const item of list) {
    const key = keyOf(item);
    if (key !== undefined) out[key] = (out[key] ?? 0) + 1;
  }
  return out;
}

/** 12 người vào Bán kết của một mùa, đếm riêng theo từng tiêu chí (không chia chéo). */
export function top12Breakdown(season: number) {
  const rows = qualifying.filter((q) => q.season === season);
  return {
    total: rows.length,
    byGrade: countBy(rows, (q) => /^\d+/.exec(q.class)?.[0]),
    byGender: countBy(rows, (q) => allPeopleById.get(q.person)?.gender),
    bySchool: countBy(rows, (q) => q.school),
  };
}

/** Mỗi mùa đã có số liệu: số đăng kí và số suất vào Bán kết (số dòng qualifying.json). */
export function registrationOverview() {
  const rows = registrations.map((r) => ({
    season: r.season,
    total: r.total,
    nam: r.byGender.nam ?? 0,
    nu: r.byGender.nu ?? 0,
    slots: qualifying.filter((q) => q.season === r.season).length,
  }));
  return {
    rows,
    total: totalRegistrations(),
    slots: rows.reduce((sum, r) => sum + r.slots, 0),
    max: Math.max(0, ...rows.map((r) => r.total)),
  };
}

/** 5 chặng ở trang trường, theo thứ tự trên thanh. */
export const SCHOOL_STAGES = [
  { id: "vong-loai", label: "Dừng ở Vòng loại" },
  { id: "ban-ket", label: "Dừng ở Bán kết" },
  { id: "quy-quan", label: PLACEMENT_LABEL["giai-ba"] },
  { id: "a-quan", label: PLACEMENT_LABEL["a-quan"] },
  { id: "quan-quan", label: PLACEMENT_LABEL["vo-dich"] },
] as const;

export type SchoolStageCounts = Record<(typeof SCHOOL_STAGES)[number]["id"], number>;

/**
 * Đăng kí của một trường theo mùa và cộng dồn (tính theo lượt). Mỗi lượt đăng kí tính vào chặng xa nhất nó đi được,
 * nên 5 chặng cộng lại bằng số đăng kí (dữ liệu làm chặng nào âm thì kiem-tra-du-lieu báo lỗi).
 */
/** Số mùa trường tham dự: mùa có ít nhất 1 lượt đăng kí hoặc 1 thí sinh vào top 12. */
export function schoolSeasonCount(schoolId: string) {
  const set = new Set<number>();
  registrations.forEach((r) => (r.bySchool[schoolId] ?? 0) > 0 && set.add(r.season));
  qualifying.forEach((q) => q.school === schoolId && set.add(q.season));
  return set.size;
}

export function schoolRegistration(schoolId: string) {
  const rows = registrations.map((r) => {
    const registered = r.bySchool[schoolId] ?? 0;
    const top12 = qualifying.filter((q) => q.season === r.season && q.school === schoolId).length;
    const finalists = (finalOf(r.season)?.results ?? []).filter((x) => x.school === schoolId);
    const placed = (p: Placement) => finalists.filter((x) => x.placement === p).length;
    const stages: SchoolStageCounts = {
      "vong-loai": registered - top12,
      "ban-ket": top12 - finalists.length,
      "quy-quan": placed("giai-ba"),
      "a-quan": placed("a-quan"),
      "quan-quan": placed("vo-dich"),
    };
    return { season: r.season, registered, top12, stages };
  });
  const sum = (of: (row: (typeof rows)[number]) => number) => rows.reduce((n, row) => n + of(row), 0);
  const total = {
    registered: sum((r) => r.registered),
    top12: sum((r) => r.top12),
    stages: Object.fromEntries(SCHOOL_STAGES.map((s) => [s.id, sum((r) => r.stages[s.id])])) as SchoolStageCounts,
  };
  return { rows, total, max: Math.max(0, ...rows.map((r) => r.registered)) };
}

export interface GenderStage {
  id: "dang-ky" | "top-12" | "chung-ket" | "quan-quan";
  label: string;
  nam: number;
  nu: number;
}

/** Số nam / nữ ở 4 chặng, tính theo lượt (một người vào top 12 ở hai mùa được tính hai lượt). */
export function genderFunnel(): GenderStage[] {
  const counted = (season: number) => registrationOf(season) !== undefined;
  const byGender = (rows: { person: string }[]) => {
    const g = (x: Gender) => rows.filter((r) => allPeopleById.get(r.person)?.gender === x).length;
    return { nam: g("nam"), nu: g("nu") };
  };
  const finals = matches.filter((m) => m.round === "chung-ket" && counted(m.season)).flatMap((m) => m.results);
  const sum = (x: Gender) => registrations.reduce((n, r) => n + (r.byGender[x] ?? 0), 0);
  return [
    { id: "dang-ky", label: "Đăng kí dự thi", nam: sum("nam"), nu: sum("nu") },
    { id: "top-12", label: "Top 12", ...byGender(qualifying.filter((q) => counted(q.season))) },
    { id: "chung-ket", label: "Chung kết", ...byGender(finals) },
    { id: "quan-quan", label: "Quán quân", ...byGender(finals.filter((r) => r.placement === "vo-dich")) },
  ];
}

// ===== Kỷ lục =====

export type RecordField = "vl" | "kd" | "vcnv" | "tt" | "vd" | "total";
export const RECORD_FIELDS: RecordField[] = ["vl", "kd", "vcnv", "tt", "vd", "total"];

/** Các mục của trang Bảng vàng (id phần tử = giá trị `?muc=`), dùng cho trang và ô tìm kiếm. */
export const BOARD_SECTIONS = ["hall-of-fame", "olympia", "ky-luc", "chung-ket-lien-tiep"] as const;
export type BoardSection = (typeof BOARD_SECTIONS)[number];

export function boardPath(section: BoardSection, field?: RecordField) {
  return `/bang-vang?muc=${section}${field ? `&o=${field}` : ""}`;
}

export const RECORD_LABEL: Record<RecordField, string> = {
  vl: "Vòng loại",
  kd: "Khởi động",
  vcnv: "Vượt chướng ngại vật",
  tt: "Tăng tốc",
  vd: "Về đích",
  total: "Tổng điểm",
};

export interface RecordRow {
  person: Person;
  season: number;
  match?: Match;
  value: number;
  /** Hạng kiểu Olympic (1-1-3): bằng điểm cùng hạng, người tiếp theo nhảy hạng. */
  rank: number;
}

/**
 * Bảng xếp hạng một chỉ số: lấy mọi dòng có điểm ≥ điểm của dòng thứ n
 * (top n + những người bằng điểm hạng n). Bỏ qua ô null.
 */
export function topRecords(field: RecordField, n = 10): RecordRow[] {
  const rows: Omit<RecordRow, "rank">[] =
    field === "vl"
      ? qualifying.flatMap((q) =>
          q.score === null ? [] : [{ person: getPerson(q.person)!, season: q.season, value: q.score }],
        )
      : matches.flatMap((m) =>
          m.results.flatMap((r) => {
            const value = r[field];
            return value === null ? [] : [{ person: getPerson(r.person)!, season: m.season, match: m, value }];
          }),
        );
  rows.sort((a, b) => b.value - a.value || a.season - b.season);
  const threshold = rows.length > n ? rows[n - 1].value : -Infinity;
  return rows
    .filter((r) => r.value >= threshold)
    .map((r) => ({ ...r, rank: 1 + rows.filter((x) => x.value > r.value).length }));
}

/** Thí sinh có mặt ở Chung kết mùa n và mùa n+1 (kèm danh hiệu 2 mùa đó). */
export function consecutiveFinalists() {
  const finals = matches.filter((m) => m.round === "chung-ket");
  const out: { person: Person; entries: { season: number; placement?: Placement }[] }[] = [];
  finals.forEach((m) => {
    const next = finals.find((x) => x.season === m.season + 1);
    if (!next) return;
    m.results.forEach((r) => {
      const r2 = next.results.find((x) => x.person === r.person);
      if (!r2) return;
      out.push({
        person: getPerson(r.person)!,
        entries: [
          { season: m.season, placement: r.placement },
          { season: next.season, placement: r2.placement },
        ],
      });
    });
  });
  return out.sort((a, b) => a.entries[0].season - b.entries[0].season || byVietnameseName(a.person, b.person));
}

/** Quán quân gộp theo người (mỗi người 1 thẻ), xếp theo mùa vô địch đầu tiên. */
export function championCards() {
  const map = new Map<string, { person: Person; wins: { season: number; total: number | null }[] }>();
  championsList().forEach(({ season, champions }) =>
    champions.forEach((c) => {
      const e = map.get(c.person.id) ?? { person: c.person, wins: [] };
      e.wins.push({ season: season.season, total: c.result.total });
      map.set(c.person.id, e);
    }),
  );
  return [...map.values()];
}

/**
 * Hall of Fame theo dòng mùa (v0.29): đi mùa 1 → mùa cuối, lấy Quán quân Chung kết; các mùa liền nhau cùng một người
 * gộp thành một ô. `start` = mùa đầu (cột lưới), `span` = số mùa liền (số cột). Không dùng thay `championCards()`.
 */
export function championRuns() {
  const runs: { person: Person; start: number; span: number; seasons: number[] }[] = [];
  championsList().forEach(({ season, champions }) =>
    champions.forEach((c) => {
      const n = season.season;
      const last = runs[runs.length - 1];
      if (last && last.person.id === c.person.id && last.start + last.span === n) {
        last.span += 1;
        last.seasons.push(n);
      } else runs.push({ person: c.person, start: n, span: 1, seasons: [n] });
    }),
  );
  return runs;
}

/** Mốc của biểu đồ "Diễn biến điểm số" (trục ngang). */
export const CLIMB_STEPS = ["Xuất phát", "Khởi động", "Vượt chướng ngại vật", "Tăng tốc", "Về đích"] as const;

export interface ClimbLine {
  person: string;
  name: string;
  placement?: Placement;
  /** 5 điểm cộng dồn: 0 → kd → kd+vcnv → kd+vcnv+tt → total (null nếu thiếu dữ liệu) */
  points: (number | null)[];
  total: number | null;
}

/**
 * Điểm cộng dồn của từng thí sinh trong trận (dùng cho trận Chung kết).
 * Điểm cuối lấy đúng `total` trong dữ liệu (đã áp quy tắc tổng không âm). Ô null → mốc đó null.
 */
export function climbSeries(match: Match, nameOf: (id: string) => string = personName): ClimbLine[] {
  return match.results.map((r) => {
    const after = (vals: (number | null)[]) => (vals.some((v) => v === null) ? null : (vals as number[]).reduce((a, b) => a + b, 0));
    return {
      person: r.person,
      name: nameOf(r.person),
      placement: r.placement,
      points: [0, after([r.kd]), after([r.kd, r.vcnv]), after([r.kd, r.vcnv, r.tt]), r.total],
      total: r.total,
    };
  });
}

/** Câu hỏi phụ của trận: người thắng và những người bằng điểm với người đó. */
export function tiebreakInfo(match: Match) {
  const winner = match.results.find((r) => r.person === match.tiebreakWinner);
  if (!winner) return undefined;
  return {
    winner: winner.person,
    tiedWith: match.results.filter((r) => r.person !== winner.person && r.total === winner.total).map((r) => r.person),
  };
}

/** Thí sinh bảo vệ thành công ngôi Quán quân (Quán quân hai mùa liền nhau). */
export function defendingChampions() {
  const list = championsList();
  const out: { person: Person; seasons: [number, number] }[] = [];
  for (let i = 1; i < list.length; i++) {
    const prev = list[i - 1];
    const cur = list[i];
    if (cur.season.season !== prev.season.season + 1) continue;
    cur.champions.forEach((c) => {
      if (prev.champions.some((p) => p.person.id === c.person.id)) {
        out.push({ person: c.person, seasons: [prev.season.season, cur.season.season] });
      }
    });
  }
  return out;
}

// ===== Đường lên đỉnh Olympia =====

/**
 * Tên vòng thi Đường lên đỉnh Olympia để hiển thị. Phần chưa biết đã được bỏ khỏi dữ liệu (không bao giờ hiện "?"):
 * cuộc thi tuần thiếu số tuần → "Cuộc thi tuần" hoặc "Cuộc thi tuần · Tháng 2 - Quý 3".
 */
export function olympiaRoundLabel(r: OlympiaRecord) {
  if (r.stage === "tuan" && !r.round?.startsWith("Tuần")) {
    return r.round ? `Cuộc thi tuần · ${r.round}` : "Cuộc thi tuần";
  }
  return r.round ?? "";
}

/** "Giải Ba cuộc thi tuần", "Giải Nhất Tuần 3 - Tháng 1 - Quý 3" (kết quả + vòng thi trên một dòng chữ). */
export function olympiaAchievement(r: OlympiaRecord) {
  const round = olympiaRoundLabel(r);
  return `${r.result} ${round.startsWith("Cuộc thi") ? `c${round.slice(1)}` : round}`;
}

/**
 * Dòng Đường lên đỉnh Olympia trong phạm vi:
 * - trường: "soc-son" = chỉ thí sinh THPT Sóc Sơn, "all" = mọi trường;
 * - thời gian: "oss" = từ OSS (ossSeason khác null, không beforeOss), "all" = toàn bộ.
 */
export function olympiaRows(school: StatScope = "all", period: OlympiaPeriod = "all") {
  return olympia.filter(
    (o) =>
      (school === "all" || allPeopleById.get(o.person)?.school === school) &&
      (period === "all" || (o.ossSeason !== null && !o.beforeOss)),
  );
}

/** Thí sinh Đường lên đỉnh Olympia trong phạm vi, xếp theo năm Olympia đầu tiên. `records` chỉ gồm các dòng trong phạm vi. */
export function olympiaPeople(school: StatScope = "all", period: OlympiaPeriod = "all") {
  const rows = olympiaRows(school, period);
  const ids = [...new Set(rows.map((o) => o.person))];
  return ids
    .map((id) => {
      const records = rows.filter((o) => o.person === id);
      const ossSeasons = olympiaOf(id).flatMap((r) => (r.ossSeason === null ? [] : [r.ossSeason]));
      const person = allPeopleById.get(id) ?? { id, name: id, school: "" };
      return {
        person,
        records,
        /** Các năm Olympia (năm thứ ...) trong phạm vi, tăng dần: thẻ ghi "Olympia năm thứ 17, 18". */
        years: [...new Set(records.map((r) => r.year))].sort((a, b) => a - b),
        ossSeason: ossSeasons.length ? Math.min(...ossSeasons) : null,
        isOss: ossIds.has(id),
      };
    })
    .sort((a, b) => a.years[0] - b.years[0] || (a.ossSeason ?? 0) - (b.ossSeason ?? 0) || byVietnameseName(a.person, b.person));
}

export const OLYMPIA_STAGES: { id: OlympiaStage; label: string; short: string }[] = [
  { id: "tuan", label: "Tuần", short: "Tuần" },
  { id: "thang", label: "Tháng", short: "Tháng" },
  { id: "quy", label: "Quý", short: "Quý" },
  { id: "nam", label: "Chung kết năm", short: "Chung kết" },
];

/** Thứ tự kết quả Đường lên đỉnh Olympia (nhỏ = cao hơn), dùng chọn kết quả cao nhất của một chặng. */
const OLYMPIA_RESULT_RANK: Record<string, number> = {
  "Quán quân": 0,
  "Giải Nhất": 0,
  "Á quân": 1,
  "Giải Nhì": 1,
  "Quý quân": 2,
  "Giải Ba": 2,
};

/**
 * Bảng "Đường lên đỉnh" ở Bảng vàng (v0.29): mỗi hàng là một người trong một năm thi (người dự 2 năm thì 2 hàng),
 * năm tăng dần; mỗi chặng lấy kết quả cao nhất trong năm đó (null = chưa thi chặng này).
 */
export function olympiaStageRows(school: StatScope = "soc-son", period: OlympiaPeriod = "all") {
  return olympiaPeople(school, period)
    .flatMap(({ person, records, years, isOss }) =>
      years.map((year) => {
        const stages = Object.fromEntries(
          OLYMPIA_STAGES.map(({ id }) => {
            const best = records
              .filter((r) => r.year === year && r.stage === id)
              .sort((a, b) => (OLYMPIA_RESULT_RANK[a.result] ?? 9) - (OLYMPIA_RESULT_RANK[b.result] ?? 9))[0];
            return [id, best?.result ?? null];
          }),
        ) as Record<OlympiaStage, string | null>;
        return { person, year, isOss, stages };
      }),
    )
    .sort((a, b) => a.year - b.year);
}

/**
 * Link cho người chỉ dự Đường lên đỉnh Olympia (không có hồ sơ OSSPEDIA): bài Human of OSS của họ nếu có, không thì undefined.
 * Thí sinh OSS dùng `personPath`.
 */
export function olympiaOnlyStoryPath(personId: string) {
  const story = humans.find((h) => h.person === personId);
  return story ? humanPath(story.slug) : undefined;
}

/** Các mùa OSS mà thí sinh dự thi (theo qualifying.json), tăng dần. Người không thi OSS → []. */
export function ossSeasonsOf(personId: string) {
  return [...new Set(qualifying.filter((q) => q.person === personId).map((q) => q.season))].sort((a, b) => a - b);
}

/** Ngày bắt đầu của mùa OSS (seasons.json), dùng xếp nút ảnh ở hồ sơ. */
export function seasonStartDate(n: number) {
  return seasons.find((s) => s.season === n)?.startDate ?? "";
}

/**
 * Ngày dùng xếp nút "O{năm}" ở hồ sơ: `date` sớm nhất của người đó trong năm thứ đó (olympia.json).
 * Nhiều dòng chưa có `date` → dự phòng 01/01 của năm 2000 + N (các trận có ngày đều rơi vào năm đó).
 */
export function olympiaPhotoDate(personId: string, year: number) {
  const dates = olympia.filter((o) => o.person === personId && o.year === year && o.date).map((o) => o.date as string);
  return dates.sort()[0] ?? `${2000 + year}-01-01`;
}

/**
 * Năm sinh = năm đầu của `schoolYear` mùa đã thi − khối (2 chữ số đầu của lớp) − 5. Không có dữ liệu OSS → undefined.
 * Mọi lượt thi của một người phải ra cùng năm (kiểm ở scripts/kiem-tra-nam-sinh.mjs).
 */
export function birthYearOf(personId: string): number | undefined {
  const q = qualifying.find((x) => x.person === personId);
  const season = q && seasons.find((s) => s.season === q.season);
  const grade = q && Number(/^\d{2}/.exec(q.class)?.[0]);
  const start = season && Number(season.schoolYear.slice(0, 4));
  return start && grade ? start - grade - 5 : undefined;
}

export function olympiaContestantCount(school: StatScope = "all", period: OlympiaPeriod = "all") {
  return new Set(olympiaRows(school, period).map((o) => o.person)).size;
}

/** Vòng nguyệt quế = số lần đạt "Giải Nhất". */
export function olympiaLaurelCount(school: StatScope = "all", period: OlympiaPeriod = "all") {
  return olympiaRows(school, period).filter((o) => o.result === "Giải Nhất").length;
}

/** Cầu truyền hình = số lần đạt "Giải Nhất" cuộc thi Quý. */
export function olympiaTvBridgeCount(school: StatScope = "all", period: OlympiaPeriod = "all") {
  return olympiaRows(school, period).filter((o) => o.stage === "quy" && o.result === "Giải Nhất").length;
}

// ===== Con số ấn tượng =====

// Con số Đường lên đỉnh Olympia ở trang Giới thiệu tính theo phạm vi "từ OSS".
const COMPUTED_STATS: Record<string, (scope: StatScope) => number> = {
  seasons: () => seasons.length,
  registrations: () => totalRegistrations(),
  olympiaContestants: (scope) => olympiaContestantCount(scope, "oss"),
  olympiaLaurels: (scope) => olympiaLaurelCount(scope, "oss"),
  tvBridges: (scope) => olympiaTvBridgeCount(scope, "oss"),
};

export const stats: Stat[] = (statsJson as StatEntry[]).map((s) => {
  const compute = COMPUTED_STATS[s.key];
  const value = s.manual || !compute ? (s.value ?? "–") : String(compute(s.scope ?? "all"));
  return { key: s.key, value, label: s.label, icon: s.icon, group: s.group };
});

export const STAT_GROUPS: { id: StatGroup; label: string }[] = [
  { id: "oss", label: "Olympia Sóc Sơn" },
  { id: "soc-son-olympia", label: "Thí sinh OSS của THPT Sóc Sơn tại Đường lên đỉnh Olympia" },
];

/** Con số ấn tượng chia theo nhóm (theo thứ tự STAT_GROUPS). */
export function statGroups() {
  return STAT_GROUPS.map((g) => ({ ...g, stats: stats.filter((s) => s.group === g.id) })).filter((g) => g.stats.length);
}

// ===== Dòng thời gian =====

export const milestones: Milestone[] = (milestonesJson as Milestone[])
  .slice()
  .sort((a, b) => a.date.localeCompare(b.date));

export function toTimeline(list: Milestone[]): TimelineItem[] {
  return list.map(({ person, ...rest }) => ({
    ...rest,
    highlight: inSentence(rest.highlight),
    personId: person && getPerson(person) ? person : undefined,
    personName: person ? personName(person) : undefined,
  }));
}

/** Ngày đưa sự kiện lên dòng thời gian hồ sơ: ngày kết thúc nếu có, không thì ngày bắt đầu. */
const eventTimelineDate = (e: SiteEvent) => e.endDate ?? e.date;

/** Dòng "{tên} giành giải Nhất / trở thành Quán quân / tham dự" theo kết quả (chữ trong câu: `inSentence`). */
const EVENT_ACTION: Record<EventResult, { action?: string; highlight: string }> = {
  "giai-nhat": { action: "giành", highlight: inSentence(EVENT_RESULT_LABEL["giai-nhat"]) },
  "giai-nhi": { action: "giành", highlight: inSentence(EVENT_RESULT_LABEL["giai-nhi"]) },
  "giai-ba": { action: "giành", highlight: inSentence(EVENT_RESULT_LABEL["giai-ba"]) },
  "giai-khuyen-khich": { action: "giành", highlight: inSentence(EVENT_RESULT_LABEL["giai-khuyen-khich"]) },
  "quan-quan": { action: "trở thành", highlight: EVENT_RESULT_LABEL["quan-quan"] },
  "a-quan": { action: "trở thành", highlight: EVENT_RESULT_LABEL["a-quan"] },
  "quy-quan": { action: "trở thành", highlight: EVENT_RESULT_LABEL["quy-quan"] },
  "tham-du": { highlight: "tham dự" },
  "khach-moi": { action: "là", highlight: "khách mời" },
};

/** Dòng thời gian trong hồ sơ: mỗi sự kiện người đó tham gia (dòng phụ là tên sự kiện).
 *  Sự kiện dạng mùa thi (DAPHUC) không có dòng riêng: các vòng của nó đã có dòng ở `personRoundMilestones`. */
function personEventMilestones(personId: string): TimelineItem[] {
  return eventsOfPerson(personId).flatMap(({ event, result }): TimelineItem[] => {
    if (event.format === "mua-thi") return [];
    const date = eventTimelineDate(event);
    if (!date) return [];
    const a = EVENT_ACTION[result ?? "tham-du"];
    return [{ date, kind: "event", personId, personName: personName(personId), action: a.action, highlight: a.highlight, detail: event.name, detailTo: eventPath(event.id) }];
  });
}

/** Một dòng vòng thi: câu chính chỉ chứa thành tích, tên vòng / giải nằm ở dòng phụ. */
function roundItem(
  personId: string,
  date: string,
  order: number,
  kind: "round" | "event",
  action: string,
  highlight: string,
  detail?: string,
  detailTo?: string,
): TimelineItem {
  return { date, order, kind, personId, personName: personName(personId), action, highlight, detail, detailTo };
}

/** Vòng loại / Bán kết / Chung kết của OSS và của DAPHUC Olympia Championship mà người đó tham gia (trận chưa có ngày thì bỏ). */
function personRoundMilestones(personId: string): TimelineItem[] {
  const items: TimelineItem[] = [];
  const hasPerson = !!getPerson(personId);
  if (!hasPerson) return items;

  // OSS
  for (const q of qualifying) {
    if (q.person !== personId) continue;
    const date = getSeason(q.season)?.startDate;
    if (!date) continue;
    items.push(roundItem(personId, date, 0, "round", "đạt", `hạng ${q.rank}`,
      `Vòng loại · Olympia Sóc Sơn mùa ${q.season}${q.score != null ? ` · ${formatScoreVi(q.score)} điểm` : ""}`,
      matchPath(q.season)));
  }
  for (const m of matches) {
    const r = m.results.find((x) => x.person === personId);
    if (!r || !m.date) continue;
    if (m.round === "ban-ket") {
      items.push(roundItem(personId, m.date, 1, "round", "giành", inSentence(resultLabel(m, r)),
        `${roundLabel(m)} · Olympia Sóc Sơn mùa ${m.season}`, matchPath(m.season, m)));
    } else if (r.placement === "a-quan" || r.placement === "giai-ba") {
      // Quán quân đã có dòng riêng (cột mốc), không thêm dòng trùng
      items.push(roundItem(personId, m.date, 2, "round", "trở thành", `${PLACEMENT_LABEL[r.placement]} Olympia Sóc Sơn mùa ${m.season}`));
    }
  }

  // DAPHUC Olympia Championship (chỉ người có ossPerson)
  for (const event of events) {
    const doc = getDoc(event);
    if (!doc) continue;
    const q = doc.qualifying.find((x) => x.ossPerson === personId);
    if (q && doc.qualifyingDate) {
      items.push(roundItem(personId, doc.qualifyingDate, 0, "event", "đạt", `hạng ${q.rank}`,
        `Vòng loại · ${event.name} · ${formatScoreVi(q.score)} điểm`, `${eventPath(event.id)}?tran=vl`));
    }
    for (const semi of doc.semifinals) {
      const r = semi.results.find((x) => x.ossPerson === personId);
      if (!r || !semi.date) continue;
      const label = EVENT_RESULT_LABEL[r.result];
      items.push(roundItem(personId, semi.date, 1, "event", "giành", inSentence(label), `Bán kết ${semi.no} · ${event.name}`,
        `${eventPath(event.id)}?tran=bk${semi.no}`));
    }
    const fin = doc.final.results.find((x) => x.ossPerson === personId);
    if (fin && doc.final.date) {
      items.push(roundItem(personId, doc.final.date, 2, "event", "trở thành", `${EVENT_RESULT_LABEL[fin.result]} ${event.name}`));
    }
  }
  return items;
}

/** Theo ngày; cùng ngày thì theo thứ tự vòng (vòng loại → bán kết → chung kết), rồi dòng sự kiện / Olympia. */
const byDate = (a: TimelineItem, b: TimelineItem) => a.date.localeCompare(b.date) || (a.order ?? 3) - (b.order ?? 3);

/** Dòng thời gian trang Giới thiệu: chỉ cột mốc (sự kiện khác chỉ hiện ở dòng thời gian hồ sơ). */
export const timeline = toTimeline(milestones);

/** Dòng thời gian trong hồ sơ thí sinh: cột mốc của người đó + sự kiện người đó tham gia. */
export function personTimeline(personId: string): TimelineItem[] {
  const own = toTimeline(milestones.filter((m) => m.person === personId)).map((m): TimelineItem => {
    // Quán quân OSS: mục nổi bật (nền vàng)
    if (m.kind === "oss" && /^Quán quân/.test(m.highlight)) return { ...m, featured: true };
    // Mục Đường lên đỉnh Olympia có trận: dòng phụ mở đúng trận ở bảng ĐLĐO của hồ sơ
    if (m.kind === "olympia") {
      const rec = olympia.find((o) => o.person === personId && o.date === m.date && o.match);
      if (rec) return { ...m, detailTo: `${personPath(personId)}?dldo=${rec.match}` };
    }
    return m;
  });
  return [...own, ...personEventMilestones(personId), ...personRoundMilestones(personId)].sort(byDate);
}
