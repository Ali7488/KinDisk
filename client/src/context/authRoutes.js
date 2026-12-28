// The server has no auth routes yet. While this is null, sign-in stays disabled and `yarn dev`
// runs signed in. Fill it in to switch auth on:
//
//   { session: "/api/...", signIn: "/api/...", signOut: "/api/..." }
//
// session   GET   200 with the user, 401 when nobody is signed in
// signIn    POST  { username, password }, 200 with the user, 401 when they are wrong
// signOut   POST  any 2xx
//
// The user is { user_id, username }. The session itself lives in an HttpOnly cookie.
export const AUTH_ROUTES = null;
