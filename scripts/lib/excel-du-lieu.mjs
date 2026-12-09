// Dùng chung cho 3 lệnh nhập / xuất dữ liệu bằng Excel (v0.32): tao-mau, xuat-du-lieu, nhap-du-lieu.
// Một file Excel = một mùa Olympia Sóc Sơn HOẶC một sự kiện dạng mùa thi (DOC). File để trong du-lieu-rieng/ (không commit).
//
// Các sheet: Hướng dẫn · Thông tin chung (dạng dọc: Thông tin | Giá trị) · Vòng loại · Bán kết · Chung kết
// (· Ghi chú trận, chỉ mùa OSS) · DanhSach (ẩn, nguồn cho dropdown).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ExcelJS from "exceljs";
import { slugify } from "../../src/lib/photo-names.js";
import { root } from "./scan-images.mjs";

export const DATA_DIR = join(root, "src", "data");
export const PRIVATE_DIR = join(root, "du-lieu-rieng");

// ===== Đọc / ghi JSON giữ đúng định dạng file đang có =====
export const readJson = (rel) => JSON.parse(readFileSync(join(DATA_DIR, rel), "utf8"));

/**
 * Chuỗi JSON để ghi: thụt 2 dấu cách như các file hiện có. `docScores`: điểm Vòng loại trong file DOC luôn có phần thập phân
 * (48.0), giống file gốc. Dòng trống cuối file giữ như file đang có (events.json không có).
 */
export function jsonText(rel, data, { docScores = false } = {}) {
  let text = JSON.stringify(data, null, 2);
  if (docScores) text = text.replace(/("score": -?\d+)(?=,?\n)/g, "$1.0");
  const file = join(DATA_DIR, rel);
  const endsWithNewline = existsSync(file) ? readFileSync(file, "utf8").endsWith("\n") : true;
  return endsWithNewline ? `${text}\n` : text;
}
export const writeJson = (rel, text) => writeFileSync(join(DATA_DIR, rel), text);

// ===== Nhãn hiển thị trong Excel ↔ giá trị trong JSON =====
export const YES = "Có";
export const NO = "Không";
export const OSS_PLACEMENT = { "vo-dich": "Quán quân", "a-quan": "Á quân", "giai-ba": "Quý quân" };
export const DOC_SEMI_RESULT = { "giai-nhat": "Giải Nhất", "giai-nhi": "Giải Nhì", "giai-ba": "Giải Ba" };
export const DOC_FINAL_RESULT = { "quan-quan": "Quán quân", "a-quan": "Á quân", "quy-quan": "Quý quân" };
export const ROLE = { "to-chuc": "Tổ chức", "dong-to-chuc": "Đồng tổ chức", "tham-gia": "Tham gia" };
export const GENDER = { nam: "Nam", nu: "Nữ" };
export const KIND_LABEL = { mua: "Mùa Olympia Sóc Sơn", "su-kien": "Sự kiện dạng mùa thi (DOC)" };

const invert = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [v.toLowerCase(), k]));

/** Danh sách cho dropdown: trường, hồ sơ… lấy từ dữ liệu thật. */
export function lookups() {
  const schools = readJson("schools.json");
  const people = readJson("people.json");
  const schoolName = Object.fromEntries(schools.map((s) => [s.id, s.name]));
  // Hồ sơ hiển thị "Họ tên – Trường"; trùng cả tên lẫn trường thì thêm mã cho khỏi nhầm
  const base = (p) => `${p.name} – ${schoolName[p.school] ?? p.school}`;
  const count = new Map();
  for (const p of people) count.set(base(p), (count.get(base(p)) ?? 0) + 1);
  const personLabel = Object.fromEntries(people.map((p) => [p.id, count.get(base(p)) > 1 ? `${base(p)} (${p.id})` : base(p)]));
  return { schools, people, schoolName, personLabel };
}

// ===== Chuẩn hoá ô Excel =====
/** Giá trị thô của ô (bỏ công thức, chữ nhiều định dạng); ô trống = null. */
export function cellValue(cell) {
  let v = cell?.value;
  if (v && typeof v === "object" && !(v instanceof Date)) {
    if ("result" in v) v = v.result;
    else if ("richText" in v) v = v.richText.map((t) => t.text).join("");
    else if ("text" in v) v = v.text;
  }
  if (typeof v === "string") {
    v = v.replace(/\r\n?/g, "\n").trim();
    if (v === "") return null;
  }
  return v ?? null;
}
/** Bỏ khoảng trắng thừa trong một dòng chữ. */
export const oneLine = (v) => (v === null ? null : String(v).replace(/\s+/g, " ").trim() || null);
/** Họ tên: bỏ khoảng trắng thừa, viết hoa chữ cái đầu mỗi chữ. */
export function personName(v) {
  const s = oneLine(v);
  if (!s) return null;
  return s
    .split(" ")
    .map((w) => w.charAt(0).toLocaleUpperCase("vi") + w.slice(1).toLocaleLowerCase("vi"))
    .join(" ");
}
/** Số: nhận số của Excel hoặc chữ kiểu Việt "40,5" / "-30". Trống = null; sai = undefined. */
export function toNumber(v) {
  if (v === null) return null;
  if (typeof v === "number") return v;
  const s = String(v).replace(/\s/g, "").replace("−", "-").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : undefined;
}
/** Ngày: ô ngày của Excel, "dd/mm/yyyy" hoặc "yyyy-mm-dd" → "yyyy-mm-dd". Trống = null; sai = undefined. */
export function toIsoDate(v) {
  if (v === null) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = String(v).trim();
  let m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  const iso = m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined;
  if (!iso) return undefined;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : undefined;
}
export const isoToVi = (iso) => (iso ? iso.split("-").reverse().join("/") : null);
/** Tra nhãn (không phân biệt hoa thường) → giá trị; trống = null; không có = undefined. */
export function fromLabel(map, v) {
  if (v === null) return null;
  const s = String(v).trim().toLowerCase();
  const inv = invert(map);
  return s in inv ? inv[s] : s in map ? s : undefined;
}
export const yesNo = (v) => (v === null ? null : /^(có|co|x|yes|true|1)$/i.test(String(v).trim()) ? true : /^(không|khong|no|false|0)$/i.test(String(v).trim()) ? false : undefined);
export { slugify };

// ===== Định nghĩa sheet =====
/** Cột: tiêu đề, độ rộng, dropdown (tên danh sách trong sheet DanhSach), có phải ô ngày / số không. */
const col = (header, width, extra = {}) => ({ header, width, ...extra });

export function sheetsFor(kind) {
  if (kind === "mua") {
    return {
      "Vòng loại": [
        col("Hạng", 8, { num: true }),
        col("Họ và tên", 26),
        col("Lớp", 9),
        col("Trường", 18, { list: "truong" }),
        col("Điểm", 9, { num: true }),
        col("Hồ sơ OSS", 42, { list: "hoSo", loose: true }),
        col("Giới tính", 11, { list: "gioiTinh" }),
      ],
      "Bán kết": [
        col("Trận", 7, { num: true }),
        col("Ngày", 13, { date: true }),
        col("Vị trí đứng", 11, { num: true }),
        col("Họ và tên", 26),
        col("Lớp", 9),
        col("Trường", 18, { list: "truong" }),
        col("KĐ", 7, { num: true }),
        col("VCNV", 7, { num: true }),
        col("TT", 7, { num: true }),
        col("VĐ", 7, { num: true }),
        col("Tổng", 8, { num: true }),
        col("Hạng", 8, { num: true }),
        col("Vào Chung kết", 14, { list: "coKhong" }),
        col("Thắng câu hỏi phụ", 18, { list: "coKhong" }),
      ],
      "Chung kết": [
        col("Ngày", 13, { date: true }),
        col("Vị trí đứng", 11, { num: true }),
        col("Họ và tên", 26),
        col("Lớp", 9),
        col("Trường", 18, { list: "truong" }),
        col("KĐ", 7, { num: true }),
        col("VCNV", 7, { num: true }),
        col("TT", 7, { num: true }),
        col("VĐ", 7, { num: true }),
        col("Tổng", 8, { num: true }),
        col("Hạng", 8, { num: true }),
        col("Danh hiệu", 13, { list: "danhHieu" }),
        col("Thắng câu hỏi phụ", 18, { list: "coKhong" }),
      ],
      "Ghi chú trận": [col("Trận", 14, { list: "tran" }), col("Ghi chú", 100)],
    };
  }
  return {
    "Vòng loại": [
      col("Hạng", 8, { num: true }),
      col("Họ và tên", 26),
      col("Lớp", 9),
      col("Trường", 18, { list: "truong" }),
      col("Điểm", 9, { num: true }),
      col("Hồ sơ OSS", 42, { list: "hoSo", loose: true }),
    ],
    "Bán kết": [
      col("Trận", 7, { num: true }),
      col("Ngày", 13, { date: true }),
      col("Vị trí đứng", 11, { num: true }),
      col("Họ và tên", 26),
      col("Lớp", 9),
      col("Trường", 18, { list: "truong" }),
      col("Kết quả", 13, { list: "ketQuaBk" }),
      col("Vào Chung kết", 14, { list: "coKhong" }),
      col("Hồ sơ OSS", 42, { list: "hoSo", loose: true }),
    ],
    "Chung kết": [
      col("Vị trí đứng", 11, { num: true }),
      col("Họ và tên", 26),
      col("Lớp", 9),
      col("Trường", 18, { list: "truong" }),
      col("Kết quả", 13, { list: "ketQuaCk" }),
      col("Hồ sơ OSS", 42, { list: "hoSo", loose: true }),
    ],
  };
}

/** Các dòng của sheet Thông tin chung: [nhãn, khóa, kiểu, ghi chú]. */
export function infoRows(kind) {
  if (kind === "mua") {
    return [
      ["Mùa", "season", "int", "Bắt buộc. Số mùa, vd 11"],
      ["Mã mùa", "code", "text", "Vd OSS11; để trống thì tự đặt"],
      ["Năm học", "schoolYear", "text", "Vd 2027-2028"],
      ["Ngày bắt đầu (Vòng loại)", "startDate", "date", "dd/mm/yyyy"],
      ["Ngày Chung kết", "finalDate", "date", "dd/mm/yyyy"],
      ["Địa điểm", "venue", "text", ""],
      ["Dẫn chương trình", "hosts", "lines", "Mỗi người một dòng (Alt + Enter); vai trò trong ngoặc, vd Nguyễn Văn A (BK)"],
      ["Thể lệ dựa trên (năm Olympia)", "rulesBasedOn", "ints", "Cách nhau dấu phẩy, vd 21, 26"],
      ["Đối tượng tham gia", "eligibility", "text", "Viết tiếp sau chữ \"Đối tượng tham gia là …\""],
      ["Ghi chú Vòng loại", "qualifyingNote", "optional", "Không có thì để trống"],
      ["Bốc thăm hạt giống", "seededDraw", "bool", "Có / Không"],
      ["Ghi chú của mùa", "notes", "lines", "Mỗi câu một dòng (Alt + Enter), mỗi câu bắt đầu bằng \"Đây là…\""],
    ];
  }
  return [
    ["Mã sự kiện", "id", "text", "Bắt buộc. Chữ thường không dấu, vd doc6"],
    ["Tên", "name", "text", "Vd DAPHUC Olympia Championship 6"],
    ["Tên khác", "aka", "text", "Vd DOC6"],
    ["Năm", "year", "int", "Năm diễn ra, vd 2027"],
    ["Năm học", "schoolYear", "text", "Vd 2027-2028"],
    ["Ngày bắt đầu", "date", "date", "dd/mm/yyyy (thường là ngày Vòng loại)"],
    ["Ngày kết thúc", "endDate", "date", "dd/mm/yyyy (thường là ngày Chung kết)"],
    ["Phạm vi", "scope", "optional", "Không có thì để trống"],
    ["Đơn vị tổ chức", "organizer", "text", ""],
    ["Vai trò của OSS", "role", "role", "Tổ chức / Đồng tổ chức / Tham gia; để trống nếu chỉ có thí sinh OSS dự thi"],
    ["Giới thiệu", "intro", "multiline", "Mỗi đoạn cách nhau một dòng trống; **chữ đậm** viết giữa 2 cặp dấu *"],
    ["Ảnh trao giải", "awardSrc", "optional", "Vd tran-dau/doc6-ck.jpg; để trống thì tự đặt"],
    ["Chú thích ảnh trao giải", "awardCaption", "optional", "Vd Trao giải Quán quân DOC6; để trống thì tự đặt"],
    ["Ngày Vòng loại", "qualifyingDate", "date", "dd/mm/yyyy"],
    ["Ngày Chung kết", "finalDate", "date", "dd/mm/yyyy; có ngày mà chưa có người ở sheet Chung kết = trận chưa diễn ra"],
  ];
}

export const GUIDE = {
  mua: [
    "Cách điền file dữ liệu một mùa Olympia Sóc Sơn",
    "",
    "1. Sheet \"Thông tin chung\": điền cột Giá trị. Ô trống = chưa có / không có.",
    "2. Sheet \"Vòng loại\": mỗi thí sinh top 12 một dòng. Cột Hồ sơ OSS: chọn người đã có hồ sơ (người thi lại mùa trước);",
    "   thí sinh mới thì để trống, máy tự tạo hồ sơ (điền thêm Giới tính). Bắt buộc: Hạng, Họ và tên, Lớp, Trường.",
    "3. Sheet \"Bán kết\" và \"Chung kết\": mỗi thí sinh một dòng, viết họ tên đúng như ở Vòng loại. Vị trí đứng = thứ tự đứng",
    "   trên sân khấu (1–4). Tổng và Hạng để trống thì máy tự tính (tổng âm ghi 0; bằng điểm thì cùng hạng, người thắng câu hỏi",
    "   phụ ghi Có ở cột Thắng câu hỏi phụ rồi tự điền Hạng). Bán kết: người vào Chung kết ghi Có ở cột Vào Chung kết.",
    "4. Điểm: ghi số, số thập phân dùng dấu phẩy (40,5). Ô điểm trống = không có dữ liệu (khác 0 điểm).",
    "5. Ngày: dd/mm/yyyy, vd 08/11/2026.",
    "6. Sheet \"Ghi chú trận\" (không bắt buộc): mỗi câu ghi chú một dòng, chọn trận ở cột Trận.",
    "",
    "Ví dụ một dòng Bán kết: 1 | 18/10/2026 | 1 | Nguyễn Văn An | 11A1 | THPT Sóc Sơn | 60 | 20 | 40 | 30 | (trống) | (trống) | Có |",
    "",
    "Xong thì chạy:  npm run nhap-du-lieu -- du-lieu-rieng/<tên file>.xlsx --thu   (xem trước), rồi bỏ --thu để ghi.",
  ],
  "su-kien": [
    "Cách điền file dữ liệu một sự kiện dạng mùa thi (DAPHUC Olympia Championship…)",
    "",
    "1. Sheet \"Thông tin chung\": điền cột Giá trị. Ô trống = chưa có / không có.",
    "2. Sheet \"Vòng loại\": mỗi thí sinh một dòng. Hồ sơ OSS: chỉ chọn khi người đó đã có hồ sơ Olympia Sóc Sơn, còn lại để trống.",
    "3. Sheet \"Bán kết\": mỗi thí sinh một dòng, đúng thứ tự vị trí đứng. Trận chưa thi: ghi một dòng chỉ có Trận và Ngày.",
    "   Kết quả: Giải Nhất / Giải Nhì / Giải Ba; chưa có thì để trống. Người vào Chung kết ghi Có ở cột Vào Chung kết.",
    "4. Sheet \"Chung kết\": Kết quả Quán quân / Á quân / Quý quân; đã biết người vào mà chưa thi thì để trống cột Kết quả.",
    "   Chưa biết ai vào Chung kết: để trống cả sheet (nhưng điền Ngày Chung kết ở Thông tin chung).",
    "5. Điểm Vòng loại: số thập phân dùng dấu phẩy (62,5). Ngày: dd/mm/yyyy.",
    "",
    "Ví dụ một dòng Bán kết: 1 | 06/12/2026 | 1 | Nguyễn Văn An | 10D2 | THPT Đa Phúc | Giải Nhất | Có |",
    "",
    "Xong thì chạy:  npm run nhap-du-lieu -- du-lieu-rieng/<tên file>.xlsx --thu   (xem trước), rồi bỏ --thu để ghi.",
  ],
};

// ===== Tạo workbook =====
/**
 * Dựng file Excel. `info` = { khóa: giá trị hiển thị }; `rows` = { tên sheet: [[giá trị theo cột]] }.
 */
export async function buildWorkbook(kind, { info = {}, rows = {} }, file) {
  const { schools, people, personLabel } = lookups();
  const wb = new ExcelJS.Workbook();
  wb.creator = "Olympia Sóc Sơn";
  const header = (ws) => {
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1EEFD" } };
    ws.views = [{ state: "frozen", ySplit: 1 }];
  };

  // Hướng dẫn
  const guide = wb.addWorksheet("Hướng dẫn");
  guide.getColumn(1).width = 130;
  for (const line of GUIDE[kind]) guide.addRow([line]);
  guide.getRow(1).font = { bold: true, size: 14 };

  // Danh sách cho dropdown (sheet ẩn)
  const lists = {
    truong: schools.map((s) => s.name),
    hoSo: people.map((p) => personLabel[p.id]).sort((a, b) => a.localeCompare(b, "vi")),
    gioiTinh: Object.values(GENDER),
    coKhong: [YES, NO],
    danhHieu: Object.values(OSS_PLACEMENT),
    ketQuaBk: Object.values(DOC_SEMI_RESULT),
    ketQuaCk: Object.values(DOC_FINAL_RESULT),
    vaiTro: Object.values(ROLE),
    tran: ["Bán kết 1", "Bán kết 2", "Bán kết 3", "Chung kết"],
  };
  const listSheet = wb.addWorksheet("DanhSach", { state: "hidden" });
  const listRef = {};
  Object.entries(lists).forEach(([name, values], i) => {
    const c = listSheet.getColumn(i + 1);
    c.values = [name, ...values];
    const letter = c.letter;
    listRef[name] = `DanhSach!$${letter}$2:$${letter}$${Math.max(2, values.length + 1)}`;
  });
  const validate = (cell, list, loose = false) => {
    cell.dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: [listRef[list]],
      showErrorMessage: true,
      errorStyle: loose ? "warning" : "stop",
      errorTitle: "Giá trị không có trong danh sách",
      error: loose ? "Không có trong danh sách hồ sơ. Vẫn giữ giá trị này?" : "Chọn một giá trị trong danh sách.",
    };
  };

  // Thông tin chung
  const infoSheet = wb.addWorksheet("Thông tin chung");
  infoSheet.columns = [
    { header: "Thông tin", width: 30 },
    { header: "Giá trị", width: 80 },
    { header: "Ghi chú", width: 60 },
  ];
  header(infoSheet);
  infoSheet.addRow(["Loại file", KIND_LABEL[kind], "Không sửa dòng này"]);
  for (const [label, key, type, note] of infoRows(kind)) {
    const row = infoSheet.addRow([label, info[key] ?? null, note]);
    const cell = row.getCell(2);
    cell.numFmt = "@";
    cell.alignment = { wrapText: true, vertical: "top" };
    if (type === "bool") validate(cell, "coKhong");
    if (type === "role") validate(cell, "vaiTro");
  }
  infoSheet.getColumn(1).font = { bold: true };

  // Các vòng
  const EXTRA_ROWS = 60; // số dòng có sẵn dropdown sau dữ liệu
  for (const [name, cols] of Object.entries(sheetsFor(kind))) {
    const ws = wb.addWorksheet(name);
    ws.columns = cols.map((c) => ({ header: c.header, width: c.width }));
    header(ws);
    for (const values of rows[name] ?? []) ws.addRow(values);
    const last = 1 + (rows[name]?.length ?? 0) + EXTRA_ROWS;
    cols.forEach((c, i) => {
      const column = ws.getColumn(i + 1);
      if (!c.num) column.numFmt = "@"; // chữ: giữ nguyên (lớp "10A1", ngày "08/11/2026")
      if (c.list) for (let r = 2; r <= last; r++) validate(ws.getCell(r, i + 1), c.list, c.loose);
    });
    if (name === "Ghi chú trận") ws.getColumn(2).alignment = { wrapText: true };
  }

  // Thứ tự sheet: Hướng dẫn, Thông tin chung, các vòng; DanhSach (ẩn) cuối
  listSheet.orderNo = 99;
  await wb.xlsx.writeFile(file);
}

// ===== Đọc workbook =====
/** Đọc file: { kind, info: { khóa: ô }, sheets: { tên: [{ _row, [tiêu đề]: ô }] } }. */
export async function readWorkbook(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const infoSheet = wb.getWorksheet("Thông tin chung");
  if (!infoSheet) throw new Error('không có sheet "Thông tin chung" (file không đúng mẫu: tạo mẫu bằng npm run tao-mau)');
  const byLabel = new Map();
  infoSheet.eachRow((row, n) => {
    if (n === 1) return;
    const label = oneLine(cellValue(row.getCell(1)));
    if (label) byLabel.set(label.toLowerCase(), cellValue(row.getCell(2)));
  });
  const kindLabel = byLabel.get("loại file");
  const kind = Object.keys(KIND_LABEL).find((k) => KIND_LABEL[k] === kindLabel);
  if (!kind) throw new Error(`dòng "Loại file" ở sheet Thông tin chung phải là "${KIND_LABEL.mua}" hoặc "${KIND_LABEL["su-kien"]}"`);
  const info = {};
  for (const [label, key] of infoRows(kind)) info[key] = byLabel.has(label.toLowerCase()) ? byLabel.get(label.toLowerCase()) : null;

  const sheets = {};
  for (const [name, cols] of Object.entries(sheetsFor(kind))) {
    const ws = wb.getWorksheet(name);
    sheets[name] = [];
    if (!ws) continue;
    const headers = {};
    ws.getRow(1).eachCell((cell, c) => {
      const h = oneLine(cellValue(cell));
      if (h) headers[c] = h;
    });
    for (const c of cols) if (!Object.values(headers).includes(c.header)) throw new Error(`sheet "${name}" thiếu cột "${c.header}"`);
    ws.eachRow((row, n) => {
      if (n === 1) return;
      const rec = { _row: n };
      let any = false;
      for (const [c, h] of Object.entries(headers)) {
        rec[h] = cellValue(row.getCell(Number(c)));
        if (rec[h] !== null) any = true;
      }
      if (any) sheets[name].push(rec);
    });
  }
  return { kind, info, sheets };
}

// ===== So sánh để in tóm tắt =====
/** { them, sua, xoa } giữa 2 danh sách theo khóa. */
export function diffBy(oldList, newList, keyOf) {
  const a = new Map(oldList.map((x) => [keyOf(x), JSON.stringify(x)]));
  const b = new Map(newList.map((x) => [keyOf(x), JSON.stringify(x)]));
  let them = 0;
  let sua = 0;
  let xoa = 0;
  for (const [k, v] of b) {
    if (!a.has(k)) them++;
    else if (a.get(k) !== v) sua++;
  }
  for (const k of a.keys()) if (!b.has(k)) xoa++;
  return { them, sua, xoa };
}
