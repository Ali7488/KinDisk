import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import App from "../app/App.jsx";
import { useAuth } from "./AuthProvider.jsx";

vi.mock("./AuthProvider.jsx", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useAuth: vi.fn(actual.useAuth) };
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

test("the route guard follows the auth context, not App's own prop", () => {
  vi.mocked(useAuth).mockReturnValue("signed-out");
  render(<App authState="signed-in" />);
  expect(window.location.pathname).toBe("/login");
  vi.mocked(useAuth).mockReset();
});

test("the provider passes its state to the guard", () => {
  render(<App authState="signed-in" />);
  expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
});
