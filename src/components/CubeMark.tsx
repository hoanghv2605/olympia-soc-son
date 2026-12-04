/**
 * Khối lập phương 3 màu (v0.30), lấy từ logo: tiêu đề mục trang Giới thiệu và trang 404. Luôn `aria-hidden`.
 * Màu của 3 mặt là màu logo (cube-blue / tím / cube-pink), giữ nguyên ở cả 2 chế độ.
 */
export default function CubeMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 30 34" className={className}>
      <polygon points="15,1 29,9 15,17 1,9" fill="#7CC6F4" />
      <polygon points="1,9 15,17 15,33 1,25" fill="#7A52E0" />
      <polygon points="29,9 15,17 15,33 29,25" fill="#D6336C" />
    </svg>
  );
}
