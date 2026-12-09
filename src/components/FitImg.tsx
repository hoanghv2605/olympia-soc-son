import { useLayoutEffect, useRef, useState, type ImgHTMLAttributes, type Ref } from "react";
import { asset } from "../lib/format";
import { renderedWidth, srcSetOf } from "../lib/images";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes"> & {
  /** Đường dẫn ảnh gốc tính từ public/ (vd "images/thi-sinh/s10-ten-ss.jpg") */
  path: string;
  /** Cách ảnh phủ khung, để tính bề ngang ảnh thật sự chiếm: `cover` (mặc định), `contain`, `width` (ảnh cao tự động). */
  fit?: "cover" | "contain" | "width";
  ref?: Ref<HTMLImageElement>;
};

/**
 * `<img>` chọn đúng cỡ ảnh theo khung hiển thị (v0.32): đo bề ngang của chính thẻ img (đã có kích thước nhờ CSS) trước khi
 * vẽ, rồi đặt `srcset` (bản nhỏ WebP + ảnh gốc) và `sizes` = bề ngang ảnh thật sự chiếm; trình duyệt tự nhân với độ nét
 * màn hình (2x, 3x). Khung to ra sau đó (đổi cỡ cửa sổ, mở rộng) thì `sizes` tăng theo. Ảnh không có bản nhỏ thì dùng ảnh gốc ngay.
 */
export default function FitImg({ path, fit = "cover", ref, ...rest }: Props) {
  const srcSet = srcSetOf(path);
  const own = useRef<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const img = own.current;
    if (!img || !srcSet) return;
    const measure = () => {
      const r = img.getBoundingClientRect();
      const w = Math.ceil(renderedWidth(path, r, fit));
      // Chỉ tăng (ảnh đã tải đủ nét thì không cần đổi khi khung nhỏ lại)
      if (w > 0) setWidth((old) => (w > old * 1.1 ? w : old));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(img);
    return () => ro.disconnect();
  }, [path, fit, srcSet]);

  const setRef = (el: HTMLImageElement | null) => {
    own.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  // Chưa đo được khung (vd đang ẩn) thì chưa gắn ảnh, tránh tải nhầm cỡ
  const ready = !srcSet || width > 0;
  return (
    <img
      ref={setRef}
      {...rest}
      srcSet={ready ? srcSet : undefined}
      sizes={ready && srcSet ? `${width}px` : undefined}
      src={ready ? asset(path) : undefined}
    />
  );
}
