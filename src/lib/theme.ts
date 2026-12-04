import { useCallback, useSyncExternalStore } from "react";

/**
 * Giao diện sáng / tối (v0.25).
 * - `data-theme` trên <html> do script trong index.html đặt trước khi vẽ trang (không nháy màu).
 * - Mặc định theo máy (`prefers-color-scheme`), máy đổi thì đổi theo khi người xem chưa tự chọn.
 * - Bấm nút thì nhớ ở localStorage khóa `oss-theme` ("light" / "dark").
 */
export type Theme = "light" | "dark";

const STORAGE_KEY = "oss-theme";
const THEME_COLOR: Record<Theme, string> = { light: "#f6f7fb", dark: "#0f1022" };
const QUERY = "(prefers-color-scheme: dark)";

function readStored(): Theme | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return typeof window !== "undefined" && window.matchMedia?.(QUERY).matches ? "dark" : "light";
}

function currentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

const listeners = new Set<() => void>();

function apply(theme: Theme, userChosen: boolean) {
  document.documentElement.setAttribute("data-theme", theme);
  // Đã tự chọn thì thanh trình duyệt theo lựa chọn, không theo `media` của máy
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    if (userChosen) m.setAttribute("content", THEME_COLOR[theme]);
    else m.setAttribute("content", m.media.includes("dark") ? THEME_COLOR.dark : THEME_COLOR.light);
  });
  listeners.forEach((l) => l());
}

let mediaBound = false;
function bindMedia() {
  if (mediaBound || typeof window === "undefined" || !window.matchMedia) return;
  mediaBound = true;
  if (readStored()) apply(currentTheme(), true);
  window.matchMedia(QUERY).addEventListener("change", () => {
    if (!readStored()) apply(systemTheme(), false);
  });
}

function subscribe(cb: () => void) {
  bindMedia();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, currentTheme, () => "light" as Theme);
  const toggle = useCallback(() => {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* không lưu được thì vẫn đổi trong phiên */
    }
    apply(next, true);
  }, []);
  return { theme, toggle };
}
