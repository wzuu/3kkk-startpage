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

test("v1 backups preserve shortcuts and explicit navigation settings", () => {
  const saved = { ...defaults, showNav: true, clock: false };
  for (const name of [
    "date",
    "weather",
    "city",
    "lat",
    "lon",
    "fahrenheit",
    "gap",
    "dockBlur",
    "transparency",
    "labels",
    "zoom",
  ])
    delete saved[name];
  const upgraded = readBackup(JSON.stringify(saved));
  assert.deepEqual(upgraded, { ...defaults, showNav: true, clock: false });
});
test("reject invalid weather coordinates and Dock settings", () => {
  for (const changes of [
    { lat: -91 },
    { lon: 181 },
    { gap: 0 },
    { transparency: 110 },
    { dockBlur: 42 },
  ]) {
    assert.throws(() =>
      readBackup(JSON.stringify({ ...defaults, ...changes })),
    );
  }
});
