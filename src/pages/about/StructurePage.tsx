import OrgDiagram from "../../components/OrgDiagram";

export default function StructurePage() {
  return (
    <section aria-labelledby="co-cau" className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
      {/* Tab đã ghi tên trang: tiêu đề chỉ cho trình đọc màn hình */}
      <h2 id="co-cau" className="sr-only">
        Cơ cấu tổ chức
      </h2>
      <OrgDiagram />
    </section>
  );
}
