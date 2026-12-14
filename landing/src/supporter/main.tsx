import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SupporterPage } from "./supporter-page";
import "./supporter.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SupporterPage />
  </StrictMode>,
);
