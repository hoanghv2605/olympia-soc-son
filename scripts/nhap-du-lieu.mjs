// Nhập dữ liệu một mùa Olympia Sóc Sơn hoặc một sự kiện dạng mùa thi từ file Excel (v0.32).
// Chạy: npm run nhap-du-lieu -- du-lieu-rieng/mua-11.xlsx --thu   (xem trước, không ghi)
//       npm run nhap-du-lieu -- du-lieu-rieng/mua-11.xlsx         (ghi vào src/data rồi chạy kiểm tra dữ liệu)
// Chỉ ghi đè đúng mùa / sự kiện trong file; không xoá file Excel; không commit.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { sheetsToEvent, sheetsToSeason } from "./lib/excel-chuyen-doi.mjs";
import { diffBy, jsonText, readJson, readWorkbook, writeJson } from "./lib/excel-du-lieu.mjs";
import { root } from "./lib/scan-images.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--thu");
const fileArg = args.find((a) => !a.startsWith("--"));
if (!fileArg) {
  console.error("Cách dùng: npm run nhap-du-lieu -- du-lieu-rieng/<tên file>.xlsx [--thu]");
  process.exit(1);
}
const file = resolve(process.env.INIT_CWD ?? process.cwd(), fileArg);
if (!existsSync(file)) {
  console.error(`Không thấy file ${fileArg}.`);
  process.exit(1);
}

let book;
try {
  book = await readWorkbook(file);
} catch (e) {
  console.error(`Không đọc được file: ${e.message}`);
  process.exit(1);
}

/** Thay các phần tử khớp `match` bằng `items`, đặt đúng chỗ cũ (chưa có thì chèn trước phần tử đầu tiên `after` trả true). */
function replaceBlock(list, match, items, after) {
  const first = list.findIndex(match);
  const rest = list.filter((x) => !match(x));
  let at = first >= 0 ? list.slice(0, first).filter((x) => !match(x)).length : rest.findIndex(after);
  if (at < 0) at = rest.length;
  return [...rest.slice(0, at), ...items, ...rest.slice(at)];
}

const changes = []; // [file, text, summary]
const plan = (rel, data, summary, opts) => {
  const text = jsonText(rel, data, opts);
  const before = existsSync(join(root, "src", "data", rel)) ? JSON.stringify(readJson(rel)) : null;
  changes.push({ rel, text, summary, same: before === JSON.stringify(data) });
};
const fmt = ({ them, sua, xoa }) => [them && `thêm ${them}`, sua && `sửa ${sua}`, xoa && `xoá ${xoa}`].filter(Boolean).join(", ") || "không đổi";

let log;
let newPeople = [];
let title;
if (book.kind === "mua") {
  const r = sheetsToSeason(book);
  ({ log, newPeople } = r);
  const n = r.season.season;
  title = `mùa ${n ?? "(chưa ghi số mùa)"}`;
  if (!log.errors.length) {
    const seasons = readJson("seasons.json");
    const s2 = replaceBlock(seasons, (s) => s.season === n, [r.season], (s) => s.season > n);
    plan("seasons.json", s2, fmt(diffBy(seasons, s2, (s) => s.season)));

    const qualifying = readJson("qualifying.json");
    const q2 = replaceBlock(qualifying, (q) => q.season === n, r.qualifying, (q) => q.season > n);
    plan("qualifying.json", q2, fmt(diffBy(qualifying.filter((q) => q.season === n), r.qualifying, (q) => q.person)) + " dòng");

    const matches = readJson("matches.json");
    const m2 = replaceBlock(matches, (m) => m.season === n, r.matches, (m) => m.season > n);
    plan("matches.json", m2, fmt(diffBy(matches.filter((m) => m.season === n), r.matches, (m) => m.id)) + " trận");

    if (newPeople.length || r.genderUpdates.length) {
      const people = readJson("people.json");
      const p2 = people.map((p) => {
        const g = r.genderUpdates.find((u) => u.id === p.id);
        return g ? { ...p, gender: g.gender } : p;
      });
      p2.push(...newPeople);
      plan("people.json", p2, fmt({ them: newPeople.length, sua: r.genderUpdates.length, xoa: 0 }) + " người");
    }
  }
} else {
  const r = sheetsToEvent(book);
  log = r.log;
  title = `sự kiện ${r.event.id ?? "(chưa ghi mã)"}`;
  if (!log.errors.length) {
    const events = readJson("events.json");
    let e2 = replaceBlock(events, (e) => e.id === r.event.id, [r.event], () => false);
    // stt = thứ tự theo ngày (cùng ngày giữ thứ tự cũ)
    e2 = e2
      .map((e, i) => ({ e, i }))
      .sort((a, b) => (a.e.date ?? "").localeCompare(b.e.date ?? "") || a.i - b.i)
      .map(({ e }, i) => (e.stt === i + 1 ? e : { ...e, stt: i + 1 }));
    plan("events.json", e2, fmt(diffBy(events, e2, (e) => e.id)) + " sự kiện");
    const rel = r.event.dataFile;
    const old = existsSync(join(root, "src", "data", rel)) ? readJson(rel) : null;
    const count = (d) => (d ? d.qualifying.length + d.semifinals.reduce((s, m) => s + m.results.length, 0) + (d.final?.results.length ?? 0) : 0);
    plan(rel, r.doc, old ? (JSON.stringify(old) === JSON.stringify(r.doc) ? "không đổi" : `sửa (${count(old)} → ${count(r.doc)} dòng thí sinh)`) : `tạo mới (${count(r.doc)} dòng thí sinh)`, { docScores: true });
  }
}

console.log(`Nhập ${title} từ ${fileArg}${dryRun ? " (xem trước, chưa ghi)" : ""}`);
if (log.errors.length) {
  console.log(`\n✗ ${log.errors.length} lỗi, chưa ghi gì:`);
  for (const e of log.errors) console.log(`  - ${e}`);
  console.log("\nSửa trong file Excel rồi chạy lại.");
  process.exit(1);
}
console.log("");
for (const c of changes) console.log(`  src/data/${c.rel}: ${c.same ? "không đổi" : c.summary}`);
if (newPeople.length) {
  console.log(`\nHồ sơ mới (${newPeople.length}):`);
  for (const p of newPeople) console.log(`  - ${p.name} → ${p.id}`);
}
if (log.warnings.length) {
  console.log(`\n⚠ ${log.warnings.length} cảnh báo:`);
  for (const w of log.warnings) console.log(`  - ${w}`);
}
if (dryRun) {
  console.log("\nChưa ghi. Bỏ --thu để ghi.");
  process.exit(0);
}
for (const c of changes) if (!c.same) writeJson(c.rel, c.text);
console.log("\nĐã ghi. Kiểm tra dữ liệu:\n");
const check = spawnSync(process.execPath, [join(root, "scripts", "kiem-tra-du-lieu.mjs")], { stdio: "inherit" });
if (check.status !== 0) {
  console.log("\nKiểm tra dữ liệu báo LỖI: sửa trong file Excel rồi nhập lại (hoặc hoàn tác: git checkout -- src/data).");
  process.exit(1);
}
console.log("\nXong. Xem thử bằng npm run dev, rồi commit (xem README, mục Cập nhật dữ liệu bằng Excel).");
