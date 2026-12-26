import test from "node:test";
import assert from "node:assert/strict";
import { defaults, readBackup, address } from "../apps/desktop/data.ts";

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

test("v0.2 desktop upgrades without losing links, city or Dock preferences", () => {
  const saved = {
    ...defaults,
    showNav: false,
    city: "杭州",
    lat: 30,
    lon: 120,
    transparency: 68,
  };
  for (const k of [
    "vertical",
    "calendarWide",
    "weatherWide",
    "sunday",
    "pinSubs",
    "widgetGap",
  ])
    delete saved[k];
  const upgraded = readBackup(JSON.stringify(saved));
  assert.equal(upgraded.showNav, true);
  assert.equal(upgraded.pinSubs, false);
  assert.equal(upgraded.calendarWide, false);
  assert.equal(upgraded.widgetGap, 16);
  assert.equal(upgraded.city, "杭州");
  assert.equal(upgraded.transparency, 68);
  assert.deepEqual(upgraded.groups, saved.groups);
  assert.deepEqual(upgraded.nav, saved.nav);
});
test("desktop settings round-trip and reject unsupported widget intervals", () => {
  const settings = {
    ...defaults,
    showNav: false,
    vertical: true,
    calendarWide: true,
    pinSubs: false,
  };
  assert.deepEqual(readBackup(JSON.stringify(settings)), settings);
  assert.throws(() =>
    readBackup(JSON.stringify({ ...settings, widgetGap: -1 })),
  );
});
test("guest desktop starts with no top links or subscription requests", () => {
  assert.deepEqual(defaults.nav, []);
  for (const flag of [
    "tools",
    "pinSubs",
    "subsCalendar",
    "subsBadge",
    "subsWidget",
    "subsSearch",
  ])
    assert.equal(defaults[flag], false);
  const legacy = {
    ...defaults,
    nav: [{ title: "Example", url: "https://example.org" }],
    pinSubs: true,
  };
  delete legacy.tools;
  const restored = readBackup(JSON.stringify(legacy));
  assert.deepEqual(restored.nav, legacy.nav);
  assert.equal(restored.tools, true);
});
