import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import App from "../../app/App.jsx";

const file = (n) => ({
  id: `f${n}`,
  name: `file-${n}.png`,
  parent: null,
  kind: "File",
  createdAt: new Date(2026, 0, n).toISOString(),
});
const FILES = Array.from({ length: 12 }, (_, i) => file(i + 1));

beforeEach(() => {
  window.history.replaceState(null, "", "/home");
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

const cards = () =>
  within(screen.getByRole("list", { name: "Recent files" })).getAllByRole("button");

test("Home shows the ten newest files, newest first", () => {
  render(<App authState="signed-in" items={FILES} />);
  expect(cards()).toHaveLength(10);
  expect(cards()[0]).toHaveTextContent("file-12.png");
  expect(cards()[9]).toHaveTextContent("file-3.png");
});

test("a card opens the viewer, and the arrows follow the cards", () => {
  render(<App authState="signed-in" items={FILES} />);
  fireEvent.click(cards()[0]);
  expect(window.location.pathname).toBe("/file/f12");
  fireEvent.keyDown(window, { key: "ArrowRight" });
  expect(window.location.pathname).toBe("/file/f11");
});

test("folders and undated files are not listed", () => {
  const undated = { ...file(1), createdAt: null };
  const folder = { ...file(2), kind: "Folder" };
  render(<App authState="signed-in" items={[undated, folder]} />);
  expect(screen.getByText("No recent files.")).toBeInTheDocument();
});

test("a folder with something in it is drawn closed, an empty one open", () => {
  window.history.replaceState(null, "", "/");
  const folder = (id, name) => ({ id, name, parent: null, kind: "Folder" });
  render(
    <App
      authState="signed-in"
      items={[folder("a", "Full"), folder("b", "Bare"), { ...file(1), parent: "a" }]}
    />,
  );
  const glyph = (name) => screen.getByText(name).closest("tr").querySelector(".type-folder");
  expect(glyph("Full")).toHaveAttribute("data-empty", "false");
  expect(glyph("Bare")).toHaveAttribute("data-empty", "true");
});
