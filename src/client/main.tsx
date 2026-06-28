import React from "react";
import { createRoot } from "react-dom/client";
import { AppShell } from "./layout/AppShell.js";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

createRoot(root).render(
  <React.StrictMode>
    <AppShell />
  </React.StrictMode>,
);
