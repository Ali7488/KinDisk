import { afterEach, expect, test, vi } from "vitest";
import { request } from "./request.js";

const reply = (status, body) => new Response(body, { status });
const answer = (response) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => response),
  );
afterEach(() => vi.unstubAllGlobals());

test("reads JSON, and sends a body only when there is one", async () => {
  answer(reply(200, '{"ok":true}'));
  expect(await request("/x")).toEqual({ ok: true });
  expect(fetch).toHaveBeenCalledWith("/x", { signal: undefined });
  answer(reply(200, "{}"));
  await request("/x", { method: "PATCH", body: { folder_id: null } });
  expect(fetch).toHaveBeenCalledWith("/x", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: '{"folder_id":null}',
    signal: undefined,
  });
});

test("fails with the server's message and status", async () => {
  answer(reply(404, '{"status":404,"error":"File not found"}'));
  await expect(request("/x")).rejects.toMatchObject({ message: "File not found", status: 404 });
});

test("falls back to the status when the reply has no message", async () => {
  answer(reply(401, "Unauthorized"));
  await expect(request("/x")).rejects.toMatchObject({
    message: "Request failed (HTTP 401).",
    status: 401,
  });
});

test("explains an unreachable server, but passes an abort through", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    }),
  );
  await expect(request("/x")).rejects.toThrow("The server could not be reached.");
  const controller = new AbortController();
  controller.abort();
  await expect(request("/x", { signal: controller.signal })).rejects.toThrow("Failed to fetch");
});
