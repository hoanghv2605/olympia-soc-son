// Quy ước tên file ảnh, dùng chung cho web (src/lib/data.ts) và các script Node (scripts/*.mjs).
// JS thuần (không TypeScript) để Node import được; kiểu nằm ở photo-names.d.ts.

/** Số ô ở trang Human of OSS: câu chuyện thật trước, còn thiếu thì thêm ô "Câu chuyện sắp ra mắt". */
export const HUMAN_SLOTS = 10;

/**
 * Slug họ tên: Đ→D, đ→d; NFD rồi bỏ dấu (U+0300–U+036F); chữ thường;
 * mọi chuỗi ký tự không thuộc [a-z0-9] thành một dấu "-"; bỏ "-" ở đầu và cuối.
 */
export function slugify(name) {
  return name
    .replace(/Đ/g, "D")
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Mã trường = slug của `short` trong schools.json: ss, dp, tg, mp, xg. */
export function schoolCode(schools, schoolId) {
  const s = schools.find((x) => x.id === schoolId);
  return slugify(s?.short ?? schoolId);
}

/**
 * Mọi file ảnh thí sinh theo quy ước (tên file trong public/images/thi-sinh/):
 * - "oss": mỗi dòng qualifying.json (mỗi lượt vào top 12): s{mùa}-{slug họ tên}-{mã trường của dòng đó}.jpg
 * - "olympia": mỗi (người, năm Olympia) trong olympia.json: o{năm}-{slug}-{mã trường (people.json)}.jpg
 *   (gồm cả người OSS có tham gia Đường lên đỉnh Olympia và người chỉ thi Đường lên đỉnh Olympia)
 * - "win": ảnh Quán quân, mỗi mùa vô địch một ảnh (Hall of Fame dùng mùa lớn nhất, khung thông tin trang mùa dùng đúng mùa):
 *   s{mùa}-{slug}-{mã trường}-win.jpg (cần truyền `matches`)
 */
export function personPhotoFiles({ people, qualifying, olympia, schools, matches = [] }) {
  const nameOf = (id) => people.find((p) => p.id === id)?.name ?? id;
  const list = [];
  for (const q of qualifying) {
    list.push({
      file: `s${q.season}-${slugify(nameOf(q.person))}-${schoolCode(schools, q.school)}.jpg`,
      personId: q.person,
      kind: "oss",
      season: q.season,
      label: `${nameOf(q.person)} · mùa ${q.season}`,
    });
  }

  const seen = new Set();
  for (const o of olympia) {
    const key = `${o.person}|${o.year}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const school = people.find((p) => p.id === o.person)?.school ?? "";
    list.push({
      file: `o${o.year}-${slugify(nameOf(o.person))}-${schoolCode(schools, school)}.jpg`,
      personId: o.person,
      kind: "olympia",
      year: o.year,
      label: `${nameOf(o.person)} · Olympia năm thứ ${o.year}`,
    });
  }

  // Quán quân: mỗi mùa vô địch một ảnh (v0.30; trước đây chỉ mùa vô địch gần nhất)
  const wins = []; // { person, season, school }
  for (const m of matches) {
    if (m.round !== "chung-ket") continue;
    for (const r of m.results) {
      if (r.placement === "vo-dich") wins.push({ person: r.person, season: m.season, school: r.school });
    }
  }
  wins.sort((a, b) => a.season - b.season);
  for (const { person, season, school } of wins) {
    const row = qualifying.find((q) => q.person === person && q.season === season);
    list.push({
      file: `s${season}-${slugify(nameOf(person))}-${schoolCode(schools, row?.school ?? school)}-win.jpg`,
      personId: person,
      kind: "win",
      season,
      label: `${nameOf(person)} · Quán quân mùa ${season} (ảnh Hall of Fame)`,
    });
  }
  return list;
}

/**
 * Mọi người tham gia một sự kiện (mỗi người một lần), gom từ: `matches[].participants`, `participants`,
 * `teams[].members` và (sự kiện dạng mùa thi) vòng loại / bán kết / chung kết của file dữ liệu `doc`.
 * Mỗi phần tử: { name, person?, school?, ... } với `person` = mã trong people.json (`ossPerson` ở file DOC).
 */
export function eventEntries(event, doc) {
  const raw = [];
  for (const m of event.matches ?? []) raw.push(...m.participants);
  raw.push(...(event.participants ?? []));
  for (const t of event.teams ?? []) raw.push(...(t.members ?? []));
  if (doc) {
    raw.push(...(doc.qualifying ?? []));
    for (const m of doc.semifinals ?? []) raw.push(...m.results);
    raw.push(...(doc.final?.results ?? []));
  }
  const seen = new Set();
  const list = [];
  for (const p of raw) {
    const entry = { ...p, person: p.person ?? p.ossPerson };
    const key = `${entry.name}|${entry.school ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(entry);
  }
  return list;
}

/** Tên file ảnh một người tại sự kiện: {photoKey}-{slug họ tên}-{mã trường}.jpg (trong public/images/thi-sinh/). */
export function eventPersonPhotoFile(photoKey, name, schoolId, schools) {
  return `${photoKey}-${slugify(name)}-${schoolCode(schools, schoolId)}.jpg`;
}

/**
 * Mã trường trong tên ảnh của một người tại sự kiện: trường trong schools.json → `schoolCode` (ss, dp…);
 * trường ngoài (chỉ có `schoolName`, v0.32) → chữ cái đầu mỗi chữ của tên trường bỏ "THPT" / "THCS" / "Trường"
 * (vd "THPT Liên Hà" → "lh", "THPT Vân Nội" → "vn"). Không có trường nào thì `undefined` (không có ảnh).
 */
export function entrySchoolCode(entry, schools) {
  if (entry.school && schools.some((s) => s.id === entry.school)) return schoolCode(schools, entry.school);
  const words = slugify((entry.schoolName ?? "").replace(/^\s*(trường\s+)?(thpt|thcs|th)\s+/i, "")).split("-").filter(Boolean);
  return words.length ? words.map((w) => w[0]).join("") : undefined;
}

/** Tên file ảnh của một người tham gia sự kiện (`entry` có `name`, `school?`, `schoolName?`), không xác định được trường thì `undefined`. */
export function eventEntryPhotoFile(photoKey, entry, schools) {
  const code = entrySchoolCode(entry, schools);
  return code ? `${photoKey}-${slugify(entry.name)}-${code}.jpg` : undefined;
}

/**
 * Ảnh người chơi tại sự kiện: thi-sinh/{photoKey}-{slug họ tên}-{mã trường}.jpg, cho mọi người tham gia xác định được
 * trường (`entrySchoolCode`), kể cả người không thi OSS và trường ngoài schools.json (v0.32). `docs` = { [id sự kiện]: dữ liệu DOC }.
 * `personId` có khi người đó có trong people.json (do nơi gọi lọc); người ngoài OSS không có `personId`.
 */
export function eventPhotoFiles(events, schools, docs = {}) {
  const list = [];
  for (const e of events) {
    if (!e.photoKey) continue;
    for (const p of eventEntries(e, docs[e.id])) {
      const file = eventEntryPhotoFile(e.photoKey, p, schools);
      if (!file) continue;
      list.push({
        file,
        personId: p.person,
        kind: "event",
        eventId: e.id,
        name: p.name,
        label: `${p.name} · ${e.name}`,
      });
    }
  }
  return list;
}

/** Các cặp lượt khác nhau ra cùng một tên file: [[a, b], ...]. */
export function findDuplicateFiles(list) {
  const seen = new Map();
  const dups = [];
  for (const item of list) {
    const first = seen.get(item.file);
    if (first) dups.push([first, item]);
    else seen.set(item.file, item);
  }
  return dups;
}

/** Ảnh Human of OSS: human-of-oss/{stt 2 chữ số}.jpg (đường dẫn từ public/images/). */
export function humanPhotoFile(stt) {
  return `human-of-oss/${String(stt).padStart(2, "0")}.jpg`;
}

/** Ảnh ban: ban/ban-{id}.jpg (đường dẫn từ public/images/). */
export function departmentPhotoFile(id) {
  return `ban/ban-${id}.jpg`;
}

/** Các `stt` bị trùng giữa các câu chuyện Human of OSS: [[a, b], ...]. */
export function findDuplicateStt(humans) {
  const seen = new Map();
  const dups = [];
  for (const h of humans) {
    const first = seen.get(h.stt);
    if (first) dups.push([first, h]);
    else seen.set(h.stt, h);
  }
  return dups;
}
