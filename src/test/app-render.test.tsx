import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

describe("App en el navegador", () => {
  it("muestra la pantalla de inicio sin servidor", async () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("button", { name: /Revisar mi casa/i })).toBeInTheDocument();
    expect(screen.getByText(/Prototips Lab 2026/)).toBeInTheDocument();
  });
});
