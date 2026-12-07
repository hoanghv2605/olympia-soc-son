import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import App from "./App";
import "./index.css";
import { trackInputModality } from "./lib/inputModality";
import { MARK_FILE } from "./components/LogoMark";
import { asset } from "./lib/format";

// Vòng focus chỉ hiện khi dùng bàn phím (xem src/lib/inputModality.ts)
trackInputModality();

// Favicon: logo không chữ (logo-oss-mark.png; thiếu thì lùi về logo đầy đủ theo danh sách ảnh có sẵn)
const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
if (favicon) {
  favicon.href = asset(MARK_FILE);
  favicon.type = MARK_FILE.endsWith(".png") ? "image/png" : "image/svg+xml";
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* HashRouter: URL dạng /#/wiki/thi-sinh – không bị lỗi 404 khi F5 trên GitHub Pages */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
