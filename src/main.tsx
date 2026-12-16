import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { getRouter } from "./router";
import "./styles.css";

const router = getRouter();

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const contenedor = document.getElementById("app");
if (!contenedor) throw new Error("Falta el elemento #app en index.html");

createRoot(contenedor).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
