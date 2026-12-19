import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles/base.css";
import "./styles/home.css";
import "./styles/pages.css";
import "./styles/effects.css";
import "./styles/gap.css";

document.documentElement.classList.add("js", "gsap-ready");

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
