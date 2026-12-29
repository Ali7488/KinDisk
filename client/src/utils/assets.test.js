import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { expect, test } from "vitest";
function read(relative) {
  return readFileSync(new URL(relative, import.meta.url));
}
test("official font assets match pinned SHA-256 evidence", () => {
  const manifest = JSON.parse(read("../../FONT-ASSETS.json"));
  for (const [name, sha] of Object.entries(manifest.files)) {
    expect(
      createHash("sha256")
        .update(read(`../../fonts/ibm-plex-sans/${name}`))
        .digest("hex"),
    ).toBe(sha);
  }
  const css = read("../styles/fonts.css").toString();
  const used = [...css.matchAll(/url\("\.\.\/\.\.\/fonts\/ibm-plex-sans\/([^"]+)"\)/g)];
  expect(used.map((match) => match[1])).toEqual([
    "IBMPlexSans-Regular.woff2",
    "IBMPlexSans-Medium.woff2",
    "IBMPlexSans-SemiBold.woff2",
  ]);
});
test("redistributed runtime notices are byte-for-byte copies of exact installed notices", () => {
  for (const [packageName, notice, copy] of [
    ["react", "LICENSE", "react-LICENSE.txt"],
    ["react-dom", "LICENSE", "react-dom-LICENSE.txt"],
    ["scheduler", "LICENSE", "scheduler-LICENSE.txt"],
    ["react-router", "LICENSE.md", "react-router-LICENSE.md"],
    ["@remix-run/route-pattern", "LICENSE", "route-pattern-LICENSE.txt"],
    ["cookie-es", "LICENSE", "cookie-es-LICENSE.txt"],
    ["vite", "LICENSE.md", "vite-LICENSE.md"],
    ["rolldown", "LICENSE", "rolldown-LICENSE.txt"],
    ["rolldown", "THIRD-PARTY-LICENSE", "rolldown-THIRD-PARTY-LICENSE.txt"],
  ])
    expect(
      read(`../../public/notices/${copy}`).equals(
        read(`../../../node_modules/${packageName}/${notice}`),
      ),
    ).toBe(true);
  expect(
    read("../../public/notices/IBM-Plex-Sans-OFL.txt").equals(
      read("../../fonts/ibm-plex-sans/license.txt"),
    ),
  ).toBe(true);
});
test("unused Fontsource dependencies are absent from the final client manifest", () => {
  const manifest = JSON.parse(read("../../package.json"));
  expect(Object.keys(manifest.dependencies)).toEqual(["react", "react-dom", "react-router"]);
});
test("the copied Phosphor glyphs ship with their license", () => {
  expect(read("../../public/notices/phosphor-LICENSE.txt").toString()).toMatch(
    /MIT License[\s\S]*Phosphor Icons/,
  );
});
