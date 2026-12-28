import { StrictMode, useLayoutEffect } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../app/App.jsx";
import { AuthProvider, useAuth } from "./AuthContext.jsx";

vi.mock("./AuthContext.jsx", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useAuth: vi.fn(actual.useAuth) };
});

const ROUTES = { session: "/auth/session", signIn: "/auth/sign-in", signOut: "/auth/sign-out" };
const USER = { user_id: "u1", username: "sam" };
const json = (status, body) => new Response(JSON.stringify(body), { status });

let auth;
function Probe() {
  const current = useAuth();
  useLayoutEffect(() => {
    auth = current;
  }, [current]);
  return <p>{current.status}</p>;
}
const show = (props) =>
  render(
    <AuthProvider routes={ROUTES} {...props}>
      <Probe />
    </AuthProvider>,
  );

beforeEach(() => {
  window.scrollTo = vi.fn();
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

test("the route guard follows the auth context, not App's own prop", () => {
  vi.mocked(useAuth).mockReturnValue({ status: "signed-out" });
  render(<App authState="signed-in" />);
  expect(window.location.pathname).toBe("/login");
  vi.mocked(useAuth).mockReset();
});

test("the provider passes its state to the guard", () => {
  render(<App authState="signed-in" />);
  expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
});

test("without auth routes nothing is requested and signing in is not offered", () => {
  show({ routes: null });
  expect(auth).toMatchObject({ status: "pending", user: null });
  expect(auth.signIn).toBeUndefined();
  expect(fetch).not.toHaveBeenCalled();
});

test("a fixed state asks the server nothing, even when there are routes", () => {
  show({ state: "signed-in" });
  expect(auth.status).toBe("signed-in");
  expect(fetch).not.toHaveBeenCalled();
});

test("checks the session once in StrictMode and keeps the user", async () => {
  fetch.mockImplementation(async () => json(200, USER));
  render(
    <StrictMode>
      <AuthProvider routes={ROUTES}>
        <Probe />
      </AuthProvider>
    </StrictMode>,
  );
  expect(auth.status).toBe("pending");
  await screen.findByText("signed-in");
  expect(auth.user).toEqual(USER);
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("no session means signed out without an error; a broken server explains itself", async () => {
  fetch.mockResolvedValueOnce(json(401, { error: "Unauthorized" }));
  show();
  await screen.findByText("signed-out");
  expect(auth.error).toBe("");
  cleanup();
  fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  show();
  await screen.findByText("signed-out");
  expect(auth.error).toBe("The server could not be reached.");
});

test("signs in, then out", async () => {
  fetch.mockResolvedValueOnce(json(401, {}));
  show();
  await screen.findByText("signed-out");
  fetch.mockResolvedValueOnce(json(200, USER));
  await act(() => auth.signIn({ username: "sam", password: "pw" }));
  expect(auth).toMatchObject({ status: "signed-in", user: USER });
  expect(fetch.mock.lastCall[0]).toBe("/auth/sign-in");
  expect(JSON.parse(fetch.mock.lastCall[1].body)).toEqual({ username: "sam", password: "pw" });
  fetch.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await act(() => auth.signOut());
  expect(auth).toMatchObject({ status: "signed-out", user: null });
});

test("a failed sign-out does not pretend to have worked", async () => {
  fetch.mockResolvedValueOnce(json(200, USER));
  show();
  await screen.findByText("signed-in");
  fetch.mockResolvedValueOnce(json(500, { error: "Store offline" }));
  await act(() => auth.signOut());
  expect(auth).toMatchObject({ status: "signed-in", error: "Store offline" });
});

test("a slow session check cannot undo a sign-in", async () => {
  let finishCheck;
  fetch.mockReturnValueOnce(new Promise((resolve) => (finishCheck = resolve)));
  show();
  fetch.mockResolvedValueOnce(json(200, USER));
  await act(() => auth.signIn({ username: "sam", password: "pw" }));
  await act(async () => finishCheck(json(401, {})));
  expect(auth.status).toBe("signed-in");
});

test("the sign-in form works once there are routes", async () => {
  window.history.replaceState(null, "", "/login");
  fetch.mockResolvedValueOnce(json(401, {}));
  render(<App authRoutes={ROUTES} />);
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  const type = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  type("Username", "sam");
  type("Password", "wrong");
  fetch.mockResolvedValueOnce(json(401, { error: "Wrong username or password" }));
  submit();
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong username or password");
  expect(screen.getByLabelText("Password")).toHaveValue("");
  type("Password", "right");
  fetch.mockImplementation(async (url) =>
    json(200, url === ROUTES.signIn ? USER : { folders: [], files: [] }),
  );
  submit();
  await waitFor(() => expect(window.location.pathname).toBe("/"));
  expect(screen.getByRole("button", { name: "User menu" })).toHaveTextContent("SA");
});
