import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "../../demo/InMemoryApp.jsx";

beforeEach(() => {
  window.history.replaceState(null, "", "/settings");
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

const topPicture = () =>
  screen.getByRole("button", { name: "User menu" }).querySelector("img")?.getAttribute("src");
const upload = (file) =>
  fireEvent.change(screen.getByLabelText("Upload a profile picture"), {
    target: { files: [file] },
  });

test("a default picture shows in the top bar, and initials bring the letters back", () => {
  render(<App authState="signed-in" />);
  expect(topPicture()).toBeUndefined();
  fireEvent.click(screen.getByRole("button", { name: "Fox" }));
  expect(screen.getByRole("button", { name: "Fox" })).toHaveAttribute("aria-pressed", "true");
  expect(topPicture()).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Initials" }));
  expect(topPicture()).toBeUndefined();
});

test("an uploaded photo is used and stays on offer", async () => {
  render(<App authState="signed-in" />);
  upload(new File(["x"], "me.png", { type: "image/png" }));
  await waitFor(() => expect(topPicture()).toMatch(/^data:image\/png/));
  fireEvent.click(screen.getByRole("button", { name: "Owl" }));
  fireEvent.click(screen.getByRole("button", { name: "Your photo" }));
  expect(topPicture()).toMatch(/^data:image\/png/);
});

test("SVG and oversized uploads are refused", () => {
  render(<App authState="signed-in" />);
  upload(new File(["<svg/>"], "me.svg", { type: "image/svg+xml" }));
  expect(screen.getByRole("alert")).toHaveTextContent("PNG, JPEG, WebP or GIF");
  const big = new File(["x"], "big.png", { type: "image/png" });
  Object.defineProperty(big, "size", { value: 6 * 1024 * 1024 });
  upload(big);
  expect(screen.getByRole("alert")).toHaveTextContent("5 MB");
  expect(topPicture()).toBeUndefined();
});

test("every default picture has its own name and image", () => {
  render(<App authState="signed-in" />);
  const pictures = [
    ...screen.getByRole("region", { name: "Profile picture" }).querySelectorAll("button img"),
  ];
  expect(pictures).toHaveLength(12);
  expect(new Set(pictures.map((img) => img.getAttribute("src"))).size).toBe(12);
  expect(new Set(pictures.map((img) => img.closest("button").title)).size).toBe(12);
});
