import test from "node:test";
import assert from "node:assert/strict";
import { defaults, readBackup, address } from "../src/data.ts";

test("URLs default to HTTPS and reject unsafe schemes", () => {
  assert.equal(address("example.org"), "https://example.org/");
  assert.equal(address("javascript:alert(1)"), "");
  assert.equal(address("data:text/html,hello"), "");
});
test("settings and links survive a backup round trip", () => {
  assert.deepEqual(readBackup(JSON.stringify(defaults)), defaults);
});
test("invalid backups cannot replace current links", () => {
  for (const changes of [
    { size: 0 },
    { groups: [] },
    { active: 99 },
    { engine: "unknown" },
    { nav: [{ title: "bad", url: "javascript:alert(1)" }] },
  ]) {
    assert.throws(() =>
      readBackup(JSON.stringify({ ...defaults, ...changes })),
    );
  }
});
