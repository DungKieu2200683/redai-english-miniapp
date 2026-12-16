import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/gospeak-theme.css";
import ErrorBoundary from "./components/ErrorBoundary";
import MainApp from "./MainApp";

const rootEl = document.getElementById("app");
if (rootEl) {
  createRoot(rootEl).render(
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
