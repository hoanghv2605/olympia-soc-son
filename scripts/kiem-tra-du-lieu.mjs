// Kiểm tra dữ liệu trong src/data. Chạy tay: `npm run kiem-tra-du-lieu`; tự chạy trước `npm run build` (prebuild),
// nên cũng chạy trên GitHub Actions, và trong git hook pre-commit khi lần commit có file trong src/data/ hoặc src/content/.
// Chỉ đọc, KHÔNG sửa dữ liệu. Mỗi thông báo: file → mục: vấn đề. Cách sửa: …
// `npm run kiem-tra-du-lieu -- --anh-thua` in đủ danh sách ảnh không dùng ở đâu (mặc định chỉ 20 dòng).
// LỖI (dừng build): tham chiếu mã không tồn tại, trùng id / slug, ô điểm không phải số hoặc null, chuỗi "?",
//   Chung kết OSS không có đúng 1 Quán quân, trích dẫn nhận xét không còn trong bài Human of OSS,
//   số liệu đăng kí (dang-ky.json) lệch tổng / sai nhóm / ít hơn top 12, `gender` khác "nam" / "nu",
//   một trường vào Chung kết nhiều hơn top 12, dòng Chung kết thiếu `placement` hợp lệ.
//   (v0.32) tổng điểm / hạng trận OSS, `advanced` Bán kết ↔ Chung kết, kết quả DOC theo vòng (1 giải Nhất mỗi
//   trận Bán kết, 1 Quán quân, người Chung kết phải đạt Nhất / Nhì Bán kết), ngày không hợp lệ hoặc sai thứ tự,
//   ảnh có đuôi viết hoa, bài Human of OSS lệch giữa humans.json và file .md.
// CẢNH BÁO (không dừng): ảnh được tham chiếu nhưng không có file (web đã có ảnh thay thế),
//   mùa chưa có số liệu đăng kí, người từng vào top 12 chưa có `gender`, (v0.32) người Bán kết không có trong
//   Vòng loại, cùng tên khác lớp / trường trong một DOC, hồ sơ không ai nhắc tới, trùng họ tên, ảnh không dùng.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { eventPhotoFiles } from "../src/lib/photo-names.js";
import { expectedImageGroups } from "./lib/expected-images.mjs";
import { publicDir, root, scanImages, walk } from "./lib/scan-images.mjs";

const SHOW_ALL_UNUSED = process.argv.includes("--anh-thua");

// Hồ sơ trùng họ tên đã xác nhận là 2 người khác nhau (không cảnh báo). Thêm cặp mới vào đây khi đã kiểm.
const SAME_NAME_OK = [["nguyen-thi-ngoc-anh-xuan16", "nguyen-thi-ngoc-anh-soc23"]];

const errors = [];
const warnings = [];
const line = (file, item, reason, fix) => `${file} → ${item}: ${reason}.${fix ? ` Cách sửa: ${fix}` : ""}`;
const error = (file, item, reason, fix) => errors.push(line(file, item, reason, fix));
const warn = (file, item, reason, fix) => warnings.push(line(file, item, reason, fix));

const dataDir = join(root, "src", "data");
const contentDir = join(root, "src", "content", "human-of-oss");

// ===== Đọc mọi file JSON (trừ thư mục generated/) =====
const files = {};
for (const dir of ["", "su-kien"]) {
  for (const name of readdirSync(join(dataDir, dir)).filter((n) => n.endsWith(".json"))) {
    const rel = dir ? `${dir}/${name}` : name;
    try {
      files[rel] = JSON.parse(readFileSync(join(dataDir, rel), "utf8"));
    } catch (e) {
      console.error(
        `\n[du-lieu] LỖI: src/data/${rel} không đọc được (sai cú pháp JSON): ${e.message}. Cách sửa: mở file, tìm quanh vị trí báo lỗi xem thiếu / thừa dấu phẩy, ngoặc hoặc dấu ngoặc kép.\n`,
      );
      process.exit(1);
    }
  }
}
const path = (rel) => `src/data/${rel}`;
const read = (name) => files[`${name}.json`];

// ===== Chuỗi "?" =====
function scanQuestionMarks(rel, value, where) {
  if (typeof value === "string") {
    if (value.trim() === "?") error(path(rel), where, 'giá trị là "?"', "chưa biết thì ghi null, biết một phần thì chỉ ghi phần đã biết.");
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const label = Array.isArray(value) ? `${where}[${k}]${v?.id ?? v?.slug ?? v?.person ? ` (${v.id ?? v.slug ?? v.person})` : ""}` : `${where}.${k}`;
      scanQuestionMarks(rel, v, label);
    }
  }
}
for (const [rel, value] of Object.entries(files)) scanQuestionMarks(rel, value, "mục");

// ===== Trùng id / slug =====
function unique(file, list, keyOf, what) {
  const seen = new Set();
  for (const item of list) {
    const key = keyOf(item);
    if (key === undefined || key === null || key === "") error(file, what, `có mục thiếu ${what}`, `điền ${what} cho mục đó.`);
    else if (seen.has(key)) error(file, String(key), `trùng ${what}`, "mỗi mục cần một mã riêng: đổi mã của một trong hai mục (hoặc xoá mục bị lặp).");
    seen.add(key);
  }
  return seen;
}

const people = unique(path("people.json"), read("people"), (p) => p.id, "id người");
const schools = unique(path("schools.json"), read("schools"), (s) => s.id, "id trường");
const seasons = unique(path("seasons.json"), read("seasons"), (s) => s.season, "số mùa");
unique(path("matches.json"), read("matches"), (m) => m.id, "id trận");
unique(path("matches.json"), read("matches"), (m) => `mùa ${m.season} ${m.round} ${m.number}`, "trận (mùa, vòng, số)");
unique(path("qualifying.json"), read("qualifying"), (q) => `mùa ${q.season} ${q.person}`, "lượt vòng loại (mùa, người)");
const events = unique(path("events.json"), read("events"), (e) => e.id, "id sự kiện");
unique(path("events.json"), read("events"), (e) => e.stt, "stt sự kiện");
const stories = unique(path("humans.json"), read("humans"), (h) => h.slug, "slug bài");
unique(path("humans.json"), read("humans"), (h) => h.stt, "stt bài");
unique(path("testimonials.json"), read("testimonials"), (t) => t.id, "id nhận xét");
unique(path("partners.json"), read("partners"), (p) => p.id, "id đơn vị");
unique(path("departments.json"), read("departments"), (d) => d.id, "id ban");

// ===== Tham chiếu & ô điểm =====
/** `value` bỏ trống (undefined / null) thì bỏ qua trừ khi `required`. */
function ref(file, item, set, value, what, required = false) {
  if (value === undefined || value === null) {
    if (required) error(file, item, `thiếu ${what}`, `điền ${what}.`);
    return;
  }
  if (!set.has(value)) error(file, item, `${what} "${value}" không tồn tại`, "kiểm lại chính tả của mã, hoặc thêm mục còn thiếu vào file tương ứng.");
}
function score(file, item, value, field) {
  if (value !== null && !(typeof value === "number" && Number.isFinite(value))) {
    error(
      file,
      item,
      `ô điểm "${field}" phải là số hoặc null (đang là ${value === undefined ? "bị thiếu" : JSON.stringify(value)})`,
      "ghi số không có dấu ngoặc kép (vd 40.5); không có điểm thì ghi null.",
    );
  }
}

for (const q of read("qualifying")) {
  const f = path("qualifying.json");
  const item = `mùa ${q.season}, ${q.person}`;
  ref(f, item, seasons, q.season, "mùa", true);
  ref(f, item, people, q.person, "mã người", true);
  ref(f, item, schools, q.school, "mã trường", true);
  score(f, item, q.score, "score");
}

for (const m of read("matches")) {
  const f = path("matches.json");
  ref(f, m.id, seasons, m.season, "mùa", true);
  const inMatch = unique(f, m.results, (r) => r.person, `người trong trận ${m.id}`);
  for (const r of m.results) {
    const item = `${m.id}, ${r.person}`;
    ref(f, item, people, r.person, "mã người", true);
    ref(f, item, schools, r.school, "mã trường", true);
    for (const field of ["kd", "vcnv", "tt", "vd", "total"]) score(f, item, r[field], field);
  }
  ref(f, m.id, inMatch, m.tiebreakWinner, "tiebreakWinner (phải là người trong trận)");
  if (m.round === "chung-ket") {
    const champions = m.results.filter((r) => r.placement === "vo-dich").length;
    if (champions !== 1) error(f, m.id, `Chung kết phải có đúng 1 Quán quân (đang có ${champions})`, 'chỉ một người có "placement": "vo-dich".');
  }
}

// Thanh 5 chặng ở trang trường: mỗi lượt đăng kí tính vào chặng xa nhất, không chặng nào được âm.
// (Đăng kí ít hơn top 12 theo trường đã kiểm ở phần dang-ky.json bên dưới.)
for (const m of read("matches").filter((m) => m.round === "chung-ket")) {
  const f = path("matches.json");
  for (const r of m.results) {
    if (!["vo-dich", "a-quan", "giai-ba"].includes(r.placement)) {
      error(
        f,
        `${m.id}, ${r.person}`,
        `Chung kết thiếu "placement" hợp lệ (đang là ${JSON.stringify(r.placement) ?? "bị thiếu"})`,
        'ghi "vo-dich" (Quán quân), "a-quan" (Á quân) hoặc "giai-ba" (Quý quân).',
      );
    }
  }
  for (const school of new Set(m.results.map((r) => r.school))) {
    const inFinal = m.results.filter((r) => r.school === school).length;
    const inTop12 = read("qualifying").filter((q) => q.season === m.season && q.school === school).length;
    if (inFinal > inTop12) {
      error(f, m.id, `trường "${school}": ${inFinal} người vào Chung kết nhưng top 12 chỉ có ${inTop12}`, `kiểm lại "school" của các dòng này ở matches.json và qualifying.json.`);
    }
  }
}

// ===== Trận OSS: tổng điểm, hạng, người vào Chung kết (v0.32) =====
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
for (const m of read("matches")) {
  const f = path("matches.json");
  for (const r of m.results) {
    const parts = [r.kd, r.vcnv, r.tt, r.vd];
    if (parts.every(isNum) && isNum(r.total)) {
      const sum = parts.reduce((a, b) => a + b, 0);
      // Tổng không âm: 4 phần thi cộng ra số âm thì total = 0
      if (r.total !== Math.max(0, sum)) {
        error(f, `${m.id}, ${r.person}`, `"total" ${r.total} khác tổng 4 phần thi ${Math.max(0, sum)}`, "kiểm lại điểm Khởi động, Vượt chướng ngại vật, Tăng tốc, Về đích hoặc sửa total (tổng âm thì ghi 0).");
      }
    }
  }
  const scored = m.results.filter((r) => isNum(r.total) && Number.isInteger(r.rank));
  for (const a of scored) {
    for (const b of scored) {
      if (a.total > b.total && a.rank > b.rank) {
        error(f, `${m.id}, ${a.person}`, `"rank" ${a.rank} thấp hơn "${b.person}" (hạng ${b.rank}) dù điểm cao hơn (${a.total} > ${b.total})`, "sửa rank theo thứ tự tổng điểm; chỉ người bằng điểm mới được xếp theo câu hỏi phụ.");
      }
    }
  }
}
for (const season of seasons) {
  const f = path("matches.json");
  const inSeason = read("matches").filter((m) => m.season === season);
  const finals = inSeason.filter((m) => m.round === "chung-ket");
  if (!finals.length) continue;
  const inFinal = new Set(finals.flatMap((m) => m.results.map((r) => r.person)));
  const advanced = new Set();
  for (const m of inSeason.filter((m) => m.round !== "chung-ket")) {
    for (const r of m.results) {
      if (!r.advanced) continue;
      advanced.add(r.person);
      if (!inFinal.has(r.person)) {
        error(f, `${m.id}, ${r.person}`, `"advanced": true nhưng không có trong Chung kết mùa ${season}`, 'thêm người này vào trận Chung kết, hoặc đổi "advanced" thành false.');
      }
    }
  }
  for (const m of finals) {
    for (const r of m.results) {
      if (!advanced.has(r.person)) {
        error(f, `${m.id}, ${r.person}`, `có trong Chung kết nhưng không có dòng Bán kết nào mùa ${season} ghi "advanced": true`, 'đặt "advanced": true ở dòng Bán kết của người này, hoặc kiểm lại mã người.');
      }
    }
  }
}
for (const m of read("matches").filter((m) => m.round !== "chung-ket")) {
  const top12 = new Set(read("qualifying").filter((q) => q.season === m.season).map((q) => q.person));
  if (!top12.size) continue;
  for (const r of m.results) {
    if (!top12.has(r.person)) {
      warn(path("matches.json"), `${m.id}, ${r.person}`, `thi Bán kết nhưng không có trong Vòng loại mùa ${m.season}`, "thêm dòng của người này vào qualifying.json, hoặc kiểm lại mã người.");
    }
  }
}

// ===== Ngày tháng (v0.32) =====
/** Ngày `YYYY-MM-DD` có thật (vd 2026-02-30 là sai). */
function isIsoDate(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
function scanDates(rel, value, where) {
  if (Array.isArray(value)) value.forEach((v, i) => scanDates(rel, v, `${where}[${i}]${v?.id ?? v?.slug ? ` (${v.id ?? v.slug})` : ""}`));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if ((k === "date" || k.endsWith("Date")) && v !== null && v !== undefined && !isIsoDate(v)) {
        error(path(rel), `${where}.${k}`, `ngày ${JSON.stringify(v)} không hợp lệ`, "ghi dạng năm-tháng-ngày YYYY-MM-DD và là ngày có thật (vd 2026-12-13); chưa biết thì ghi null.");
      } else scanDates(rel, v, `${where}.${k}`);
    }
  }
}
for (const [rel, value] of Object.entries(files)) scanDates(rel, value, "mục");
const before = (a, b) => isIsoDate(a) && isIsoDate(b) && a > b;
const fmt = (d) => d.split("-").reverse().join("/");
for (const se of read("seasons")) {
  const f = path("seasons.json");
  if (before(se.startDate, se.finalDate)) error(f, `mùa ${se.season}`, `ngày bắt đầu ${fmt(se.startDate)} sau ngày Chung kết ${fmt(se.finalDate)}`, "kiểm lại startDate và finalDate.");
  const inSeason = read("matches").filter((m) => m.season === se.season);
  for (const m of inSeason) {
    if (before(se.startDate, m.date)) error(path("matches.json"), m.id, `ngày ${fmt(m.date)} trước ngày bắt đầu mùa ${fmt(se.startDate)}`, "kiểm lại date của trận hoặc startDate của mùa.");
  }
  for (const semi of inSeason.filter((m) => m.round !== "chung-ket")) {
    for (const fin of inSeason.filter((m) => m.round === "chung-ket")) {
      if (before(semi.date, fin.date)) error(path("matches.json"), semi.id, `Bán kết ${fmt(semi.date)} sau Chung kết ${fmt(fin.date)}`, "kiểm lại date của 2 trận.");
    }
  }
}
for (const e of read("events")) {
  if (before(e.date, e.endDate)) error(path("events.json"), e.id, `ngày bắt đầu ${fmt(e.date)} sau ngày kết thúc ${fmt(e.endDate)}`, "kiểm lại date và endDate.");
}

// ===== Trận Đường lên đỉnh Olympia (olympia-tran.json, v0.27) =====
// Giải theo hạng: thi tuần / tháng / quý → Nhất, Nhì, Ba, Ba; Chung kết năm → Quán quân, Á quân, Quý quân, Quý quân.
const OLYMPIA_AWARD = {
  tuan: ["Giải Nhất", "Giải Nhì", "Giải Ba", "Giải Ba"],
  thang: ["Giải Nhất", "Giải Nhì", "Giải Ba", "Giải Ba"],
  quy: ["Giải Nhất", "Giải Nhì", "Giải Ba", "Giải Ba"],
  nam: ["Quán quân", "Á quân", "Quý quân", "Quý quân"],
};
const olympiaMatches = new Map();
unique(path("olympia-tran.json"), read("olympia-tran"), (m) => m.id, "id trận");
for (const m of read("olympia-tran")) {
  const f = path("olympia-tran.json");
  olympiaMatches.set(m.id, m);
  if (!OLYMPIA_AWARD[m.stage]) error(f, m.id, `"stage" "${m.stage}" không hợp lệ`, 'ghi "tuan", "thang", "quy" hoặc "nam".');
  const results = m.results ?? [];
  if (results.length !== 4) error(f, m.id, `trận phải có đúng 4 người (đang có ${results.length})`, "thêm / bớt dòng cho đủ 4 người của trận.");
  const pos = results.map((r) => r.pos);
  if ([...pos].sort().join() !== "1,2,3,4") error(f, m.id, `"pos" phải là 1–4 không trùng (đang là ${pos.join(", ")})`, "ghi vị trí đứng trên sân khấu 1, 2, 3, 4 cho 4 người.");
  for (const r of results) {
    const item = `${m.id}, ${r.name}`;
    for (const k of ["kd", "vcnv", "tt", "vd", "total"]) {
      if (!(typeof r[k] === "number" && Number.isFinite(r[k]))) error(f, item, `ô điểm "${k}" phải là số`, "ghi số không có dấu ngoặc kép.");
    }
    if (r.kd + r.vcnv + r.tt + r.vd !== r.total) {
      error(f, item, `"total" ${r.total} khác tổng 4 vòng ${r.kd + r.vcnv + r.tt + r.vd}`, "kiểm lại điểm từng vòng hoặc sửa total.");
    }
    if (![1, 2, 3, 4].includes(r.rank)) error(f, item, `"rank" phải từ 1 đến 4 (đang là ${JSON.stringify(r.rank)})`, "ghi hạng chốt sau câu hỏi phụ, từ 1 đến 4.");
    else if (OLYMPIA_AWARD[m.stage] && r.award !== OLYMPIA_AWARD[m.stage][r.rank - 1]) {
      error(f, item, `"award" "${r.award}" không khớp hạng ${r.rank} (phải là "${OLYMPIA_AWARD[m.stage][r.rank - 1]}")`, "sửa award hoặc rank cho khớp.");
    }
    ref(f, item, people, r.person, "mã người");
  }
}

for (const o of read("olympia")) {
  const f = path("olympia.json");
  const item = `${o.person}, năm thứ ${o.year}`;
  ref(f, item, people, o.person, "mã người", true);
  ref(f, item, seasons, o.ossSeason, "mùa OSS");
  if (typeof o.round === "string" && o.round.includes("?")) error(f, item, '"round" còn dấu "?"', "bỏ phần chưa biết, không biết gì thì ghi null.");
  if (o.match !== undefined) {
    const m = olympiaMatches.get(o.match);
    const mine = m?.results?.find((r) => r.person === o.person);
    if (!m) error(f, item, `trận "${o.match}" không tồn tại trong olympia-tran.json`, "kiểm lại mã trận, hoặc bỏ \"match\" nếu chưa có dữ liệu trận.");
    else if (!mine) error(f, item, `trận "${o.match}" không có người "${o.person}"`, "kiểm lại mã trận, hoặc ghi \"person\" cho người này trong trận đó.");
    else if (mine.award !== o.result) error(f, item, `"result" "${o.result}" khác giải trong trận "${mine.award}"`, "sửa cho hai chỗ ghi cùng một giải.");
  }
}

for (const m of read("milestones")) ref(path("milestones.json"), m.date, people, m.person, "mã người");
for (const d of read("departments")) ref(path("departments.json"), d.id, people, d.leaderPerson, "mã người (leaderPerson)");

for (const e of read("events")) {
  const f = path("events.json");
  ref(f, `${e.id}, winner`, people, e.winner?.person, "mã người");
  const participants = [
    ...(e.matches ?? []).flatMap((m) => m.participants),
    ...(e.participants ?? []),
    ...(e.teams ?? []).flatMap((t) => t.members ?? []),
  ];
  for (const p of participants) {
    ref(f, `${e.id}, ${p.name}`, people, p.person, "mã người");
    ref(f, `${e.id}, ${p.name}`, schools, p.school, "mã trường");
  }
  if (e.dataFile && !files[e.dataFile]) error(f, e.id, `file dữ liệu "${e.dataFile}" không tồn tại`, "kiểm lại tên file trong src/data/su-kien/.");
}

for (const [rel, doc] of Object.entries(files).filter(([rel]) => rel.startsWith("su-kien/"))) {
  const f = path(rel);
  ref(f, "id", events, doc.id, "mã sự kiện", true);
  unique(f, doc.semifinals ?? [], (s) => s.no, "số Bán kết");
  const rows = [
    ...(doc.qualifying ?? []),
    ...(doc.semifinals ?? []).flatMap((s) => s.results),
    ...(doc.final?.results ?? []),
  ];
  for (const p of rows) {
    ref(f, p.name, people, p.ossPerson, "mã người (ossPerson)");
    ref(f, p.name, schools, p.school, "mã trường", true);
  }
  for (const q of doc.qualifying ?? []) score(f, `Vòng loại, ${q.name}`, q.score, "score");
  const semiNames = new Set((doc.semifinals ?? []).flatMap((s) => s.results.map((r) => r.name)));
  for (const n of doc.finalists ?? []) if (!semiNames.has(n)) error(f, n, `"finalists" có tên không nằm trong Bán kết`, "chép đúng họ tên như ở bảng Bán kết.");

  // Kết quả theo vòng (v0.32). `result: null` = đã vào trận nhưng chưa có kết quả.
  const SEMI_RESULTS = ["giai-nhat", "giai-nhi", "giai-ba"];
  const FINAL_RESULTS = ["quan-quan", "a-quan", "quy-quan"];
  const semiResult = new Map();
  for (const semi of doc.semifinals ?? []) {
    const item = `Bán kết ${semi.no}`;
    for (const r of semi.results) {
      semiResult.set(r.name, r.result);
      if (r.result !== null && !SEMI_RESULTS.includes(r.result)) {
        error(f, `${item}, ${r.name}`, `"result" ${JSON.stringify(r.result)} không hợp lệ ở Bán kết`, 'ghi "giai-nhat", "giai-nhi", "giai-ba", hoặc null nếu chưa thi.');
      }
    }
    if (semi.results.some((r) => r.result)) {
      const firsts = semi.results.filter((r) => r.result === "giai-nhat").length;
      if (firsts !== 1) error(f, item, `phải có đúng 1 giải Nhất (đang có ${firsts})`, 'chỉ một người trong trận có "result": "giai-nhat".');
    }
  }
  if (doc.final) {
    for (const r of doc.final.results) {
      const item = `Chung kết, ${r.name}`;
      if (r.result !== null && !FINAL_RESULTS.includes(r.result)) {
        error(f, item, `"result" ${JSON.stringify(r.result)} không hợp lệ ở Chung kết`, 'ghi "quan-quan", "a-quan", "quy-quan", hoặc null nếu chưa thi.');
      }
      if (!semiResult.has(r.name)) {
        error(f, item, "không có trong Bán kết", "chép đúng họ tên như ở bảng Bán kết.");
      } else if (!["giai-nhat", "giai-nhi"].includes(semiResult.get(r.name))) {
        error(f, item, `vào Chung kết nhưng ở Bán kết không đạt giải Nhất / Nhì (đang là ${JSON.stringify(semiResult.get(r.name))})`, "kiểm lại kết quả Bán kết hoặc danh sách Chung kết.");
      }
    }
    if (doc.final.results.some((r) => r.result)) {
      const champions = doc.final.results.filter((r) => r.result === "quan-quan").length;
      if (champions !== 1) error(f, "Chung kết", `phải có đúng 1 Quán quân (đang có ${champions})`, 'chỉ một người có "result": "quan-quan".');
    }
  }
  // Cùng một người (cùng tên) nên cùng lớp, cùng trường ở mọi vòng của một mùa thi
  const seenAs = new Map();
  for (const r of rows) {
    const key = `${r.class ?? ""} · ${r.school ?? ""}`;
    const prev = seenAs.get(r.name);
    if (prev === undefined) seenAs.set(r.name, key);
    else if (prev !== key) {
      warn(f, r.name, `lớp / trường khác nhau giữa các vòng ("${prev}" và "${key}")`, "kiểm lại; nếu là hai người trùng tên thì bỏ qua cảnh báo này.");
      seenAs.set(r.name, key);
    }
  }
  // Ngày: Vòng loại ≤ Bán kết ≤ Chung kết
  for (const semi of doc.semifinals ?? []) {
    if (before(doc.qualifyingDate, semi.date)) error(f, `Bán kết ${semi.no}`, `ngày ${fmt(semi.date)} trước Vòng loại ${fmt(doc.qualifyingDate)}`, "kiểm lại qualifyingDate và date của trận.");
    if (before(semi.date, doc.final?.date)) error(f, `Bán kết ${semi.no}`, `ngày ${fmt(semi.date)} sau Chung kết ${fmt(doc.final.date)}`, "kiểm lại date của trận Bán kết và Chung kết.");
  }
  if (before(doc.qualifyingDate, doc.final?.date)) error(f, "Chung kết", `ngày ${fmt(doc.final.date)} trước Vòng loại ${fmt(doc.qualifyingDate)}`, "kiểm lại qualifyingDate và final.date.");
}

for (const h of read("humans")) {
  const f = path("humans.json");
  ref(f, h.slug, people, h.person, "mã người");
  for (const t of h.tranLienQuan ?? []) {
    const exists =
      t.tran === "vl"
        ? read("qualifying").some((q) => q.season === t.mua)
        : read("matches").some((m) => m.season === t.mua && (m.round === "chung-ket" ? "ck" : `bk${m.number}`) === t.tran);
    if (!exists) error(f, h.slug, `trận liên quan { mua: ${t.mua}, tran: "${t.tran}" } không tồn tại`, 'kiểm lại số mùa và mã trận ("vl", "bk1"–"bk3", "ck").');
  }
  if (!existsSync(join(contentDir, `${h.slug}.md`))) {
    error(f, h.slug, `không có file bài src/content/human-of-oss/${h.slug}.md`, "tạo file .md đúng tên slug (chép từ _mau.md), hoặc sửa slug cho khớp tên file.");
  }
}
// Ngược lại: file .md không có mục trong humans.json (bỏ qua file bắt đầu bằng "_", vd _mau.md)
for (const name of readdirSync(contentDir).filter((n) => n.endsWith(".md") && !n.startsWith("_"))) {
  const slug = name.replace(/\.md$/, "");
  if (!stories.has(slug)) {
    error(`src/content/human-of-oss/${name}`, slug, "không có mục tương ứng trong humans.json", `thêm mục có "slug": "${slug}" vào humans.json, hoặc đổi tên file cho khớp slug (file nháp thì đặt tên bắt đầu bằng "_").`);
  }
}

for (const p of read("partners")) {
  if (!["phoi-hop", "tai-tro", "dong-hanh"].includes(p.group)) {
    error(path("partners.json"), p.id, `nhóm "${p.group}" không tồn tại`, 'ghi "phoi-hop", "tai-tro" hoặc "dong-hanh".');
  }
}

// ===== Giới tính =====
const genderOf = new Map(read("people").map((p) => [p.id, p.gender]));
for (const p of read("people")) {
  if (p.gender !== undefined && p.gender !== "nam" && p.gender !== "nu") {
    error(path("people.json"), p.id, `"gender" phải là "nam" hoặc "nu" (đang là ${JSON.stringify(p.gender)})`, 'sửa lại; chưa biết thì bỏ hẳn dòng "gender".');
  }
}
for (const id of new Set(read("qualifying").map((q) => q.person))) {
  if (genderOf.has(id) && genderOf.get(id) === undefined) {
    warn(path("people.json"), id, 'từng vào top 12 nhưng chưa có "gender"', 'thêm "gender": "nam" hoặc "nu" (hoặc chạy npm run tong-hop-dang-ky).');
  }
}

// ===== Hồ sơ không ai nhắc tới, trùng họ tên (v0.32) =====
const mentioned = new Set();
function collectPeople(value, key) {
  if (Array.isArray(value)) value.forEach((v) => collectPeople(v, key));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) collectPeople(v, k);
  else if (typeof value === "string" && key && (/person/i.test(key) || key === "tiebreakWinner")) mentioned.add(value);
}
for (const [rel, value] of Object.entries(files)) if (rel !== "people.json") collectPeople(value);
for (const p of read("people")) {
  if (!mentioned.has(p.id)) {
    warn(path("people.json"), p.id, "hồ sơ không được nhắc tới ở đâu (mùa, sự kiện, Đường lên đỉnh Olympia, cột mốc, Human of OSS…)", "kiểm lại mã người ở nơi lẽ ra nhắc tới người này, hoặc xoá hồ sơ thừa.");
  }
}
const okPair = (a, b) => SAME_NAME_OK.some((pair) => pair.includes(a) && pair.includes(b));
const byName = new Map();
for (const p of read("people")) byName.set(p.name, [...(byName.get(p.name) ?? []), p.id]);
for (const [name, ids] of byName) {
  const unconfirmed = ids.filter((a) => ids.some((b) => b !== a && !okPair(a, b)));
  if (unconfirmed.length > 1) {
    warn(path("people.json"), name, `${ids.length} hồ sơ trùng họ tên (${ids.join(", ")})`, "nếu là cùng một người thì gộp lại; nếu là hai người khác nhau thì thêm cặp mã vào SAME_NAME_OK đầu scripts/kiem-tra-du-lieu.mjs.");
  }
}

// ===== Số liệu đăng kí dự thi =====
const registration = read("dang-ky");
if (!registration) error(path("dang-ky.json"), "file", "không có file", "chạy npm run tong-hop-dang-ky để tạo lại.");
else {
  const f = path("dang-ky.json");
  const registeredSchools = new Set([...schools, ...registration.otherSchools.map((s) => s.id)]);
  const CRITERIA = [
    { key: "byGrade", what: "khối", allowed: new Set(["9", "10", "11", "12"]), of: (q) => /^\d+/.exec(q.class)?.[0] },
    { key: "byGender", what: "giới tính", allowed: new Set(["nam", "nu"]), of: (q) => genderOf.get(q.person) },
    { key: "bySchool", what: "trường", allowed: registeredSchools, of: (q) => q.school },
  ];
  const isCount = (v) => Number.isInteger(v) && v >= 0;
  const listed = unique(f, registration.seasons, (r) => r.season, "mùa");
  for (const r of registration.seasons) {
    const item = `mùa ${r.season}`;
    ref(f, item, seasons, r.season, "mùa", true);
    const fixCount = "sửa số trong dang-ky.json (hoặc chạy lại npm run tong-hop-dang-ky).";
    if (!isCount(r.total)) error(f, item, '"total" phải là số nguyên không âm', fixCount);
    const top12 = read("qualifying").filter((q) => q.season === r.season);
    for (const { key, what, allowed, of } of CRITERIA) {
      const counts = r[key] ?? {};
      for (const [group, n] of Object.entries(counts)) {
        if (!allowed.has(group)) error(f, item, `${key}: nhóm ${what} "${group}" không hợp lệ`, fixCount);
        if (!isCount(n)) error(f, item, `${key}.${group} phải là số nguyên không âm`, fixCount);
      }
      const sum = Object.values(counts).reduce((a, b) => a + b, 0);
      if (sum !== r.total) error(f, item, `total = ${r.total} nhưng tổng ${key} = ${sum}`, fixCount);
      const inTop12 = new Map();
      for (const q of top12) {
        const group = of(q);
        if (group !== undefined) inTop12.set(group, (inTop12.get(group) ?? 0) + 1);
      }
      for (const [group, n] of inTop12) {
        if (n > (counts[group] ?? 0)) {
          error(f, item, `${what} "${group}": top 12 có ${n} người nhưng đăng kí chỉ có ${counts[group] ?? 0}`, `${fixCount.replace(/\.$/, "")}, hoặc kiểm lại lớp / giới tính / trường của top 12.`);
        }
      }
    }
  }
  for (const n of seasons) if (!listed.has(n)) warn(f, `mùa ${n}`, "chưa có số liệu đăng kí (mùa mới chưa nhập)", "chạy npm run tong-hop-dang-ky khi có danh sách đăng kí.");
}

// ===== Trích dẫn nhận xét phải còn trong bài gốc =====
/** So chữ: bỏ emoji, dấu in đậm / nghiêng và dấu kết câu (trong bài, emoji nhiều khi đứng thay dấu chấm). */
const comparable = (text) =>
  text
    .normalize("NFC")
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200D\uFE0F*_]/gu, "")
    .replace(/[.!?…]+(?=\s|$|["”’')\p{Extended_Pictographic}])/gu, "")
    .replace(/\s+/g, " ")
    .trim();

for (const t of read("testimonials")) {
  const f = path("testimonials.json");
  if (!t.humanSlug) continue;
  const file = join(contentDir, `${t.humanSlug}.md`);
  if (!stories.has(t.humanSlug)) error(f, t.id, `bài "${t.humanSlug}" không có trong humans.json`, "kiểm lại humanSlug.");
  else if (!existsSync(file)) error(f, t.id, `không có file bài src/content/human-of-oss/${t.humanSlug}.md`, "kiểm lại humanSlug hoặc tên file bài.");
  else {
    const body = comparable(readFileSync(file, "utf8"));
    for (const part of (t.quote ?? "").split(/\n\s*\n/).filter((p) => p.trim())) {
      if (!body.includes(comparable(part))) {
        error(f, t.id, `trích dẫn không còn trong bài ${t.humanSlug}.md: "${part.slice(0, 60)}…"`, "chép lại đúng nguyên văn câu trong bài.");
      }
    }
  }
}

// ===== Ảnh được tham chiếu (cảnh báo) =====
const images = new Set(scanImages());
function image(file, item, src) {
  if (!images.has(src)) warn(file, item, `không có ảnh public/${src}`, "thêm ảnh đúng tên vào public/, hoặc sửa đường dẫn (web tạm dùng ảnh thay thế).");
}
for (const e of read("events")) if (e.awardPhoto) image(path("events.json"), e.id, `images/${e.awardPhoto.src}`);
for (const key of Object.keys(read("tieu-diem-anh"))) image(path("tieu-diem-anh.json"), key, `images/${key}`);
for (const key of ["aboutTop", "aboutBottom"]) image(path("site.json"), `images.${key}`, read("site").images[key]);
for (const name of readdirSync(contentDir).filter((n) => n.endsWith(".md") && !n.startsWith("_"))) {
  for (const [, src] of readFileSync(join(contentDir, name), "utf8").matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)/g)) {
    if (!/^(https?:|data:|\/\/)/.test(src)) image(`src/content/human-of-oss/${name}`, "ảnh trong bài", src.replace(/^\.?\//, ""));
  }
}

// ===== Đuôi ảnh viết hoa (v0.32): GitHub Pages phân biệt hoa thường, ".JPG" không khớp đường dẫn ".jpg" của web =====
for (const full of walk(join(publicDir, "images"))) {
  const rel = relative(root, full).split(sep).join("/");
  const ext = rel.slice(rel.lastIndexOf("."));
  if (ext !== ext.toLowerCase()) {
    const lower = rel.slice(0, -ext.length) + ext.toLowerCase();
    error(rel, "đuôi file", `đuôi "${ext}" viết hoa, trên web sẽ không tải được`, `đổi tên bằng lệnh: git mv -f "${rel}" "${lower}"`);
  }
}

// ===== Ảnh không dùng ở đâu (v0.32, cảnh báo; bỏ qua thu-vien/ (tên tùy ý), nhan-xet/ (giữ file cũ), ảnh mẫu) =====
const usedImages = new Set(expectedImageGroups(images).flatMap((g) => g.items.flatMap((i) => i.options)));
// Ảnh người chơi tại sự kiện: web dùng cả với người chưa có hồ sơ (anh-con-thieu chỉ đếm người có hồ sơ)
const eventDocs = Object.fromEntries(read("events").filter((e) => e.dataFile && files[e.dataFile]).map((e) => [e.id, files[e.dataFile]]));
for (const f of eventPhotoFiles(read("events"), read("schools"), eventDocs)) usedImages.add(`images/thi-sinh/${f.file}`);
for (const v of Object.values(read("site").images ?? {})) if (typeof v === "string") usedImages.add(v);
for (const e of read("events")) if (e.awardPhoto) usedImages.add(`images/${e.awardPhoto.src}`);
for (const key of Object.keys(read("tieu-diem-anh"))) usedImages.add(`images/${key}`);
for (const name of readdirSync(contentDir).filter((n) => n.endsWith(".md"))) {
  for (const [, src] of readFileSync(join(contentDir, name), "utf8").matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)/g)) usedImages.add(src.replace(/^\.?\//, ""));
}
const unused = [...images].filter(
  (p) => p.startsWith("images/") && !usedImages.has(p) && !p.startsWith("images/thu-vien/") && !p.startsWith("images/nhan-xet/"),
);
const UNUSED_LIMIT = 20;
for (const p of SHOW_ALL_UNUSED ? unused : unused.slice(0, UNUSED_LIMIT)) {
  warn(`public/${p}`, "ảnh", "không được dùng ở đâu", "kiểm lại tên file theo quy ước (npm run anh-con-thieu in đúng tên cần đặt), hoặc xoá ảnh thừa.");
}
if (!SHOW_ALL_UNUSED && unused.length > UNUSED_LIMIT) {
  warnings.push(`… còn ${unused.length - UNUSED_LIMIT} ảnh không dùng nữa (tổng ${unused.length}). Xem đủ: npm run kiem-tra-du-lieu -- --anh-thua`);
}

// ===== Kết quả =====
for (const w of warnings) console.warn(`[du-lieu] CẢNH BÁO: ${w}`);
if (errors.length) {
  console.error(`\n[du-lieu] ${errors.length} LỖI, dừng lại:\n  ${errors.join("\n  ")}\n`);
  process.exit(1);
}
console.log(`[du-lieu] Dữ liệu hợp lệ (${warnings.length} cảnh báo).`);
