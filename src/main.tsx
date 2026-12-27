import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { Analytics } from "@vercel/analytics/react";

document.documentElement.classList.add("js");
document.body.classList.add("dir-a");
document.body.dataset.dir = "a";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <>
      <App />
      <Analytics />
    </>
  </StrictMode>,
);
