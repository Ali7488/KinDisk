import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { expect, test } from "vitest";
function read(relative) {
  return readFileSync(new URL(relative, import.meta.url));
}
test("official font assets and embedded bytes match pinned SHA-256 evidence", () => {
  const manifest = JSON.parse(read("../../FONT-ASSETS.json"));
  for (const [name, sha] of Object.entries(manifest.files)) {
    expect(
      createHash("sha256")
        .update(read(`../../fonts/ibm-plex-sans/${name}`))
        .digest("hex"),
    ).toBe(sha);
  }
  const css = read("../styles/fonts.css").toString();
  const encoded = [...css.matchAll(/base64,([A-Za-z0-9+/=]+)/g)].map((match) =>
    Buffer.from(match[1], "base64"),
  );
  expect(encoded).toHaveLength(3);
  for (const [index, name] of [
    "IBMPlexSans-Regular.woff2",
    "IBMPlexSans-Medium.woff2",
    "IBMPlexSans-SemiBold.woff2",
  ].entries())
    expect(encoded[index].equals(read(`../../fonts/ibm-plex-sans/${name}`))).toBe(true);
});
test("redistributed runtime notices are byte-for-byte copies of exact installed notices", () => {
  for (const [packageName, notice, copy] of [
    ["react", "LICENSE", "react-LICENSE.txt"],
    ["react-dom", "LICENSE", "react-dom-LICENSE.txt"],
    ["scheduler", "LICENSE", "scheduler-LICENSE.txt"],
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
  expect(Object.keys(manifest.dependencies)).toEqual(["react", "react-dom"]);
});
test("the copied Phosphor glyphs ship with their license", () => {
  expect(read("../../public/notices/phosphor-LICENSE.txt").toString()).toMatch(
    /MIT License[\s\S]*Phosphor Icons/,
  );
});
