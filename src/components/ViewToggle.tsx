export type ListView = "cards" | "table";

/** Nút Thẻ | Bảng (v0.28): khung viền `line-2`, nút đang chọn nền `ink` chữ `surface`; tự đẩy sang phải (`margin-left: auto`). */
export default function ViewToggle({ view, onChange }: { view: ListView; onChange: (v: ListView) => void }) {
  return (
    <div role="group" aria-label="Kiểu hiển thị" className="view-toggle">
      {(["cards", "table"] as const).map((v) => (
        <button key={v} type="button" aria-pressed={view === v} onClick={() => onChange(v)}>
          {v === "cards" ? "Thẻ" : "Bảng"}
        </button>
      ))}
    </div>
  );
}
