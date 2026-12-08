import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./i18n";
import { applyTheme, applyUiTheme, resolveInitialTheme, resolveInitialUiTheme } from "./theme";
import "./styles/theme.css";
import "./styles/global.css";
import "./styles/setup.css";
import "./styles/form-layout.css";
import "./styles/admin.css";
import "./styles/liquid-glass.css";

applyTheme(resolveInitialTheme());
applyUiTheme(resolveInitialUiTheme());

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
