// Chuyển dữ liệu JSON ↔ bảng Excel cho một mùa OSS hoặc một sự kiện DOC (v0.32). Xem scripts/lib/excel-du-lieu.mjs.
import {
  DOC_FINAL_RESULT,
  DOC_SEMI_RESULT,
  GENDER,
  NO,
  OSS_PLACEMENT,
  ROLE,
  YES,
  fromLabel,
  isoToVi,
  lookups,
  oneLine,
  personName,
  readJson,
  slugify,
  toIsoDate,
  toNumber,
  yesNo,
} from "./excel-du-lieu.mjs";

const lines = (v) => (v === null ? [] : String(v).split("\n").map((s) => s.trim()).filter(Boolean));
const yn = (b) => (b ? YES : NO);

// =====================================================================
// JSON → Excel
// =====================================================================

/** Dữ liệu một mùa OSS dưới dạng bảng. */
export function seasonToSheets(n) {
  const { schoolName, personLabel, people } = lookups();
  const season = readJson("seasons.json").find((s) => s.season === n);
  if (!season) throw new Error(`không có mùa ${n} trong seasons.json`);
  const genderOf = Object.fromEntries(people.map((p) => [p.id, p.gender]));
  const nameOf = Object.fromEntries(people.map((p) => [p.id, p.name]));
  const matches = readJson("matches.json").filter((m) => m.season === n);
  const info = {
    season: n,
    code: season.code,
    schoolYear: season.schoolYear,
    startDate: isoToVi(season.startDate),
    finalDate: isoToVi(season.finalDate),
    venue: season.venue,
    hosts: (season.hosts ?? []).join("\n"),
    rulesBasedOn: (season.rulesBasedOn ?? []).join(", "),
    eligibility: season.eligibility,
    qualifyingNote: season.qualifyingNote ?? null,
    seededDraw: yn(season.seededDraw),
    notes: (season.notes ?? []).join("\n"),
  };
  const qualifying = readJson("qualifying.json")
    .filter((q) => q.season === n)
    .map((q) => [q.rank, nameOf[q.person], q.class, schoolName[q.school], q.score, personLabel[q.person], GENDER[genderOf[q.person]] ?? null]);
  const scores = (r) => [r.kd, r.vcnv, r.tt, r.vd, r.total, r.rank];
  const tie = (m, r) => (m.tiebreakWinner === r.person ? YES : null);
  const semis = matches
    .filter((m) => m.round === "ban-ket")
    .sort((a, b) => a.number - b.number)
    .flatMap((m) =>
      m.results.map((r, i) => [m.number, isoToVi(m.date), i + 1, nameOf[r.person], r.class, schoolName[r.school], ...scores(r), yn(r.advanced), tie(m, r)]),
    );
  const finals = matches
    .filter((m) => m.round === "chung-ket")
    .flatMap((m) => m.results.map((r, i) => [isoToVi(m.date), i + 1, nameOf[r.person], r.class, schoolName[r.school], ...scores(r), OSS_PLACEMENT[r.placement] ?? null, tie(m, r)]));
  const notes = matches.flatMap((m) => (m.notes ?? []).map((t) => [m.round === "chung-ket" ? "Chung kết" : `Bán kết ${m.number}`, t]));
  return { info, rows: { "Vòng loại": qualifying, "Bán kết": semis, "Chung kết": finals, "Ghi chú trận": notes } };
}

/** Dữ liệu một sự kiện DOC dưới dạng bảng. */
export function eventToSheets(id) {
  const { schoolName, personLabel } = lookups();
  const event = readJson("events.json").find((e) => e.id === id);
  if (!event) throw new Error(`không có sự kiện "${id}" trong events.json`);
  if (event.format !== "mua-thi" || !event.dataFile) throw new Error(`sự kiện "${id}" không phải dạng mùa thi (DOC), chưa nhập / xuất bằng Excel được`);
  const doc = readJson(event.dataFile);
  const info = {
    id: event.id,
    name: event.name,
    aka: event.aka ?? null,
    year: event.year,
    schoolYear: event.schoolYear ?? null,
    date: isoToVi(event.date),
    endDate: isoToVi(event.endDate),
    scope: event.scope ?? null,
    organizer: event.organizer ?? null,
    role: ROLE[event.role] ?? null,
    intro: event.intro ?? null,
    awardSrc: event.awardPhoto?.src ?? null,
    awardCaption: event.awardPhoto?.caption ?? null,
    qualifyingDate: isoToVi(doc.qualifyingDate),
    finalDate: isoToVi(doc.final?.date),
  };
  const label = (r) => (r.ossPerson ? personLabel[r.ossPerson] ?? r.ossPerson : null);
  const qualifying = doc.qualifying.map((q) => [q.rank, q.name, q.class, schoolName[q.school], q.score, label(q)]);
  const inFinal = new Set([...(doc.final?.results ?? []).map((r) => r.name), ...(doc.finalists ?? [])]);
  const semis = doc.semifinals.flatMap((m) =>
    m.results.length
      ? m.results.map((r, i) => [m.no, isoToVi(m.date), i + 1, r.name, r.class, schoolName[r.school], DOC_SEMI_RESULT[r.result] ?? null, inFinal.has(r.name) ? YES : null, label(r)])
      : [[m.no, isoToVi(m.date), null, null, null, null, null, null, null]],
  );
  const finals = (doc.final?.results ?? []).map((r, i) => [i + 1, r.name, r.class, schoolName[r.school], DOC_FINAL_RESULT[r.result] ?? null, label(r)]);
  return { info, rows: { "Vòng loại": qualifying, "Bán kết": semis, "Chung kết": finals } };
}

// =====================================================================
// Excel → JSON
// =====================================================================

/** Bộ gom lỗi / cảnh báo kèm vị trí trong file. */
function collector() {
  const errors = [];
  const warnings = [];
  return {
    errors,
    warnings,
    error: (where, msg) => errors.push(`${where}: ${msg}`),
    warn: (where, msg) => warnings.push(`${where}: ${msg}`),
  };
}

function resolvers(log) {
  const { schools, people, personLabel } = lookups();
  const schoolByLabel = new Map(schools.flatMap((s) => [[s.name.toLowerCase(), s.id], [s.id, s.id], [s.short.toLowerCase(), s.id]]));
  const personByLabel = new Map(people.flatMap((p) => [[personLabel[p.id].toLowerCase(), p.id], [p.id, p.id]]));
  return {
    school(where, v, required = true) {
      if (v === null) {
        if (required) log.error(where, "thiếu Trường");
        return null;
      }
      const id = schoolByLabel.get(String(v).trim().toLowerCase());
      if (!id) log.error(where, `trường "${v}" không có trong danh sách (chọn trong dropdown)`);
      return id ?? null;
    },
    person(where, v) {
      if (v === null) return null;
      const id = personByLabel.get(String(v).trim().toLowerCase());
      if (!id) log.error(where, `hồ sơ "${v}" không có (chọn trong dropdown, hoặc để trống)`);
      return id ?? null;
    },
  };
}

function num(log, where, label, v, { required = false, int = false } = {}) {
  const n = toNumber(v);
  if (n === undefined) log.error(where, `${label} "${v}" không phải số`);
  else if (n === null && required) log.error(where, `thiếu ${label}`);
  else if (n !== null && int && !Number.isInteger(n)) log.error(where, `${label} phải là số nguyên`);
  return n ?? null;
}
function date(log, where, label, v) {
  const d = toIsoDate(v);
  if (d === undefined) log.error(where, `${label} "${v}" không phải ngày hợp lệ (ghi dd/mm/yyyy)`);
  return d ?? null;
}
function label(log, where, what, map, v, { required = false } = {}) {
  const r = fromLabel(map, v);
  if (r === undefined) log.error(where, `${what} "${v}" không hợp lệ (chọn: ${Object.values(map).join(", ")})`);
  else if (r === null && required) log.error(where, `thiếu ${what}`);
  return r ?? null;
}
function yesNoCell(log, where, what, v) {
  const r = yesNo(v);
  if (r === undefined) log.error(where, `${what} "${v}" phải là Có hoặc Không`);
  return r ?? false;
}

/** Xếp hạng trong trận theo tổng điểm (bằng điểm thì cùng hạng; người thắng câu hỏi phụ đứng trên những người bằng điểm). */
function computeRanks(results, tiebreakWinner) {
  for (const r of results) {
    if (r.total === null) continue;
    const above = results.filter((x) => x.total !== null && x.total > r.total).length;
    const tiedWinnerAbove = tiebreakWinner && tiebreakWinner !== r.person && results.some((x) => x.person === tiebreakWinner && x.total === r.total);
    r.rank = above + 1 + (tiedWinnerAbove ? 1 : 0);
  }
}

/** Gom dòng theo vị trí đứng (thiếu thì theo thứ tự dòng). */
const byPosition = (rows) =>
  [...rows].sort((a, b) => (toNumber(a["Vị trí đứng"]) ?? a._row) - (toNumber(b["Vị trí đứng"]) ?? b._row) || a._row - b._row);

/** Ngày chung của một trận (lấy ô đầu tiên có ngày; các dòng ghi khác nhau thì báo lỗi). */
function matchDate(log, where, rows) {
  const cells = rows.map((r) => r["Ngày"]).filter((v) => v !== null);
  const bad = cells.filter((v) => toIsoDate(v) === undefined);
  if (bad.length) log.error(where, `Ngày "${bad[0]}" không hợp lệ (ghi dd/mm/yyyy)`);
  const dates = [...new Set(cells.map(toIsoDate).filter(Boolean))];
  if (dates.length > 1) log.error(where, `các dòng ghi ngày khác nhau (${dates.map(isoToVi).join(", ")})`);
  return dates[0] ?? null;
}

/**
 * File mùa OSS → { season, qualifying, matches, newPeople, genderUpdates } (chưa ghi). Lỗi / cảnh báo trong `log`.
 */
export function sheetsToSeason({ info, sheets }) {
  const log = collector();
  const R = resolvers(log);
  const people = readJson("people.json");
  const W = (sheet, row) => `${sheet}, dòng ${row}`;

  const n = num(log, "Thông tin chung, Mùa", "Mùa", info.season, { required: true, int: true });
  const old = readJson("seasons.json").find((s) => s.season === n);
  const rules = lines(info.rulesBasedOn === null ? null : String(info.rulesBasedOn).replace(/,/g, "\n")).map((x) => {
    const v = toNumber(x);
    if (!Number.isInteger(v)) log.error("Thông tin chung, Thể lệ dựa trên", `"${x}" không phải số năm`);
    return v;
  });
  const fields = {
    season: n,
    code: oneLine(info.code) ?? `OSS${n}`,
    schoolYear: oneLine(info.schoolYear),
    startDate: date(log, "Thông tin chung", "Ngày bắt đầu", info.startDate),
    finalDate: date(log, "Thông tin chung", "Ngày Chung kết", info.finalDate),
    venue: oneLine(info.venue),
    hosts: lines(info.hosts),
    rulesBasedOn: rules,
    eligibility: oneLine(info.eligibility),
    qualifyingNote: oneLine(info.qualifyingNote),
    notes: lines(info.notes),
    seededDraw: yesNoCell(log, "Thông tin chung", "Bốc thăm hạt giống", info.seededDraw),
  };
  // Thứ tự khóa như seasons.json; qualifyingNote chỉ có khi có chữ; khóa lạ của bản cũ giữ ở cuối
  const season = {};
  for (const k of ["season", "code", "schoolYear", "startDate", "finalDate", "venue", "hosts", "rulesBasedOn", "eligibility", "qualifyingNote", "notes", "seededDraw"]) {
    if (k === "qualifyingNote" && !fields[k]) continue;
    season[k] = fields[k];
  }
  for (const [k, v] of Object.entries(old ?? {})) if (!(k in season) && k !== "qualifyingNote") season[k] = v;

  // Vòng loại + người mới
  const ids = new Set(people.map((p) => p.id));
  const newPeople = [];
  const genderUpdates = [];
  const byName = new Map();
  const qualifying = sheets["Vòng loại"].map((r) => {
    const w = W("Vòng loại", r._row);
    const name = personName(r["Họ và tên"]);
    if (!name) log.error(w, "thiếu Họ và tên");
    const school = R.school(w, r["Trường"]);
    let person = R.person(w, r["Hồ sơ OSS"]);
    const gender = label(log, w, "Giới tính", GENDER, r["Giới tính"]);
    if (!person && name) {
      const same = people.filter((p) => p.name === name);
      let id = slugify(name);
      if (ids.has(id)) id = `${id}-mua${n}`;
      for (let i = 2; ids.has(id); i++) id = `${slugify(name)}-mua${n}-${i}`;
      ids.add(id);
      newPeople.push({ id, name, school, ...(gender ? { gender } : {}) });
      person = id;
      if (same.length) log.warn(w, `đã có hồ sơ cùng tên ${same.map((p) => p.id).join(", ")}; nếu là cùng một người thì chọn ở cột Hồ sơ OSS, nếu không thì giữ hồ sơ mới "${id}"`);
    } else if (person && gender) {
      const p = people.find((x) => x.id === person);
      if (!p.gender) genderUpdates.push({ id: person, gender });
      else if (p.gender !== gender) log.warn(w, `Giới tính khác hồ sơ (${GENDER[p.gender]}), giữ theo hồ sơ`);
    }
    if (name && byName.has(name)) log.error(w, `"${name}" xuất hiện 2 lần ở Vòng loại`);
    byName.set(name, { person, class: oneLine(r["Lớp"]), school });
    if (!oneLine(r["Lớp"])) log.error(w, "thiếu Lớp");
    return {
      season: n,
      rank: num(log, w, "Hạng", r["Hạng"], { required: true, int: true }),
      person,
      class: oneLine(r["Lớp"])?.toUpperCase() ?? null,
      school,
      score: num(log, w, "Điểm", r["Điểm"]),
    };
  });

  // Trận đấu
  const notesByMatch = new Map();
  for (const r of sheets["Ghi chú trận"] ?? []) {
    const key = oneLine(r["Trận"]);
    const text = oneLine(r["Ghi chú"]);
    if (!key || !/^(Bán kết [123]|Chung kết)$/.test(key)) log.error(W("Ghi chú trận", r._row), `Trận "${key}" phải là Bán kết 1–3 hoặc Chung kết`);
    else if (text) notesByMatch.set(key, [...(notesByMatch.get(key) ?? []), text]);
  }
  const buildMatch = (sheet, rows, round, number) => {
    const where = round === "chung-ket" ? "Chung kết" : `Bán kết ${number}`;
    let tiebreakWinner;
    const results = byPosition(rows).map((r) => {
      const w = W(sheet, r._row);
      const name = personName(r["Họ và tên"]);
      const q = byName.get(name);
      if (!q) log.error(w, `"${name}" không có ở sheet Vòng loại (viết đúng họ tên như ở Vòng loại)`);
      const score = (k, l) => num(log, w, l, r[k]);
      const res = {
        person: q?.person ?? null,
        class: oneLine(r["Lớp"])?.toUpperCase() ?? q?.class ?? null,
        school: r["Trường"] === null ? q?.school ?? null : R.school(w, r["Trường"]),
        kd: score("KĐ", "KĐ"),
        vcnv: score("VCNV", "VCNV"),
        tt: score("TT", "TT"),
        vd: score("VĐ", "VĐ"),
        total: score("Tổng", "Tổng"),
        rank: num(log, w, "Hạng", r["Hạng"], { int: true }),
      };
      if (res.total === null && [res.kd, res.vcnv, res.tt, res.vd].every((x) => typeof x === "number")) {
        res.total = Math.max(0, res.kd + res.vcnv + res.tt + res.vd);
      }
      if (round === "chung-ket") res.placement = label(log, w, "Danh hiệu", OSS_PLACEMENT, r["Danh hiệu"], { required: true });
      else res.advanced = yesNoCell(log, w, "Vào Chung kết", r["Vào Chung kết"]);
      if (yesNoCell(log, w, "Thắng câu hỏi phụ", r["Thắng câu hỏi phụ"])) {
        if (tiebreakWinner) log.error(w, `${where} có hơn một người thắng câu hỏi phụ`);
        tiebreakWinner = res.person;
      }
      return res;
    });
    if (results.some((r) => r.rank === null)) computeRanks(results, tiebreakWinner);
    const m = { id: round === "chung-ket" ? `oss${n}-ck` : `oss${n}-bk${number}`, season: n, round, number, date: matchDate(log, where, rows) };
    if (notesByMatch.has(where)) m.notes = notesByMatch.get(where);
    if (tiebreakWinner) m.tiebreakWinner = tiebreakWinner;
    m.results = results;
    return m;
  };
  const matches = [];
  const semiNos = [...new Set(sheets["Bán kết"].map((r) => num(log, W("Bán kết", r._row), "Trận", r["Trận"], { required: true, int: true })))].sort();
  for (const no of semiNos) {
    if (![1, 2, 3].includes(no)) log.error("Bán kết", `Trận ${no} không hợp lệ (1, 2 hoặc 3)`);
    matches.push(buildMatch("Bán kết", sheets["Bán kết"].filter((r) => toNumber(r["Trận"]) === no), "ban-ket", no));
  }
  if (sheets["Chung kết"].length) matches.push(buildMatch("Chung kết", sheets["Chung kết"], "chung-ket", 1));

  return { log, season, qualifying, matches, newPeople, genderUpdates };
}

/** File sự kiện DOC → { event, doc } (chưa ghi). */
export function sheetsToEvent({ info, sheets }) {
  const log = collector();
  const R = resolvers(log);
  const W = (sheet, row) => `${sheet}, dòng ${row}`;
  const id = oneLine(info.id);
  if (!id || !/^[a-z0-9-]+$/.test(id)) log.error("Thông tin chung, Mã sự kiện", `"${id ?? ""}" phải là chữ thường không dấu, số và dấu -, vd doc6`);
  const old = readJson("events.json").find((e) => e.id === id);
  if (old && old.format !== "mua-thi") log.error("Thông tin chung, Mã sự kiện", `"${id}" là sự kiện khác dạng mùa thi, không ghi đè được`);
  const aka = oneLine(info.aka);
  const fields = {
    name: oneLine(info.name),
    aka,
    year: num(log, "Thông tin chung", "Năm", info.year, { required: true, int: true }),
    date: date(log, "Thông tin chung", "Ngày bắt đầu", info.date),
    endDate: date(log, "Thông tin chung", "Ngày kết thúc", info.endDate),
    schoolYear: oneLine(info.schoolYear),
    scope: oneLine(info.scope),
    organizer: oneLine(info.organizer),
    role: label(log, "Thông tin chung", "Vai trò của OSS", ROLE, info.role),
    intro: info.intro === null ? null : String(info.intro).trim(),
  };
  if (!fields.name) log.error("Thông tin chung", "thiếu Tên");
  if (!fields.date) log.error("Thông tin chung", "thiếu Ngày bắt đầu");
  const award = {
    src: oneLine(info.awardSrc) ?? old?.awardPhoto?.src ?? `tran-dau/${id}-ck.jpg`,
    caption: oneLine(info.awardCaption) ?? old?.awardPhoto?.caption ?? `Trao giải Quán quân ${aka ?? fields.name}`,
  };
  // Sự kiện đã có: sửa đúng các khóa trong mẫu, giữ thứ tự và các khóa khác; sự kiện mới: đủ khóa theo mẫu DOC4
  const event = old
    ? { ...old, ...fields, awardPhoto: award }
    : {
        id,
        stt: 0, // đánh lại theo ngày khi ghi
        name: fields.name,
        aka,
        type: "cuoc-thi",
        year: fields.year,
        date: fields.date,
        endDate: fields.endDate,
        schoolYear: fields.schoolYear,
        scope: fields.scope,
        organizer: fields.organizer,
        role: fields.role,
        intro: fields.intro,
        format: "mua-thi",
        dataFile: `su-kien/${id}.json`,
        photoKey: id,
        photoLabel: aka ?? id,
        awardPhoto: award,
      };

  const ossOf = (w, v) => R.person(w, v);
  const qualifying = sheets["Vòng loại"].map((r) => {
    const w = W("Vòng loại", r._row);
    const row = {
      rank: num(log, w, "Hạng", r["Hạng"], { required: true, int: true }),
      name: personName(r["Họ và tên"]),
      class: oneLine(r["Lớp"])?.toUpperCase() ?? null,
      school: R.school(w, r["Trường"]),
      score: num(log, w, "Điểm", r["Điểm"]),
    };
    if (!row.name) log.error(w, "thiếu Họ và tên");
    const p = ossOf(w, r["Hồ sơ OSS"]);
    if (p) row.ossPerson = p;
    return row;
  });

  const resultRow = (sheet, r, map, what) => {
    const w = W(sheet, r._row);
    const row = {
      name: personName(r["Họ và tên"]),
      class: oneLine(r["Lớp"])?.toUpperCase() ?? null,
      school: R.school(w, r["Trường"]),
      result: label(log, w, what, map, r["Kết quả"]),
    };
    const p = ossOf(w, r["Hồ sơ OSS"]);
    if (p) row.ossPerson = p;
    return row;
  };
  const semiRows = sheets["Bán kết"];
  const semiNos = [...new Set(semiRows.map((r) => num(log, W("Bán kết", r._row), "Trận", r["Trận"], { required: true, int: true })))].sort();
  const finalistNames = [];
  const semifinals = semiNos.map((no) => {
    const rows = semiRows.filter((r) => toNumber(r["Trận"]) === no);
    const players = byPosition(rows.filter((r) => r["Họ và tên"] !== null));
    for (const r of players) if (yesNoCell(log, W("Bán kết", r._row), "Vào Chung kết", r["Vào Chung kết"])) finalistNames.push(personName(r["Họ và tên"]));
    const m = { no };
    const d = matchDate(log, `Bán kết ${no}`, rows);
    if (d) m.date = d;
    m.results = players.map((r) => resultRow("Bán kết", r, DOC_SEMI_RESULT, "Kết quả"));
    return m;
  });
  const finalRows = byPosition(sheets["Chung kết"]);
  const finalDate = date(log, "Thông tin chung", "Ngày Chung kết", info.finalDate);
  const doc = { id, qualifyingDate: date(log, "Thông tin chung", "Ngày Vòng loại", info.qualifyingDate), qualifying, semifinals };
  // Chưa có người ở Chung kết mà Bán kết đã đánh dấu người vào: ghi `finalists` để tô nổi ở Bán kết
  if (!finalRows.length && finalistNames.length) doc.finalists = finalistNames;
  if (finalRows.length || finalDate) {
    doc.final = {};
    if (finalDate) doc.final.date = finalDate;
    doc.final.results = finalRows.map((r) => resultRow("Chung kết", r, DOC_FINAL_RESULT, "Kết quả"));
  }
  if (finalRows.length && finalistNames.length) {
    const fin = new Set(doc.final.results.map((r) => r.name));
    for (const nme of finalistNames) if (!fin.has(nme)) log.warn("Bán kết", `"${nme}" ghi Vào Chung kết nhưng không có ở sheet Chung kết`);
  }
  return { log, event, doc };
}
