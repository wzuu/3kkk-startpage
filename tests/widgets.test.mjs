import test from "node:test";
import assert from "node:assert/strict";
import worker from "../workers/api/index.js";
import {
  subscriptionURL,
  loadSummary,
} from "../packages/storage/subscriptions.ts";
const bearer = "Bearer " + "b".repeat(64);
const call = (
  env,
  origin = "https://3kkk.cn",
  method = "GET",
  token = bearer,
  path = "widgets/summary?card=1&ignored=yes",
) =>
  worker.fetch(
    new Request("https://widgets.3kkk.cn/v1/" + path, {
      method,
      headers: { origin, authorization: token, cookie: "sensitive=yes" },
    }),
    env,
  );
test("gateway is read only, filters request parameters and drops upstream cookies", async () => {
  const response = await call({
    SUBS: {
      fetch(url, init) {
        assert.equal(
          url,
          "https://widgets.internal/api/widgets/summary?card=1",
        );
        assert.deepEqual(init.headers, { Authorization: bearer });
        return Response.json(
          { badge: 3 },
          { headers: { "Set-Cookie": "bad" } },
        );
      },
    },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Set-Cookie"), null);
  assert.equal(
    response.headers.get("Access-Control-Allow-Origin"),
    "https://3kkk.cn",
  );
  assert.deepEqual(await response.json(), { subscriptions: { badge: 3 } });
});
test("gateway rejects unapproved origins and paths before touching subscriptions", async () => {
  assert.equal((await call({}, "https://other.3kkk.cn")).status, 403);
  assert.equal((await call({}, undefined, "OPTIONS", "")).status, 204);
  assert.equal((await call({}, undefined, "POST")).status, 405);
  assert.equal((await call({}, undefined, "GET", "")).status, 401);
  assert.equal((await call({}, undefined, "GET", bearer, "save")).status, 404);
  assert.equal((await call({})).status, 503);
});
test("deep links stay on the standalone host", () => {
  assert.equal(
    subscriptionURL({ page: "alerts" }),
    "https://subs.3kkk.cn/#/alerts",
  );
  assert.equal(
    subscriptionURL({ page: "detail", id: 0, date: "2026-12-25" }),
    "https://subs.3kkk.cn/?date=2026-12-25&bill=0",
  );
  assert.equal(
    subscriptionURL({ page: "add" }),
    "https://subs.3kkk.cn/?action=add",
  );
});
test("cookie and ticket go to different hosts and no credential enters URLs", async (t) => {
  const seen = [];
  t.mock.method(globalThis, "fetch", async (url, opt) => {
    seen.push(url);
    if (seen.length === 1) {
      assert.equal(opt.credentials, "include");
      return Response.json({ authenticated: true, ticket: bearer.slice(7) });
    }
    assert.equal(opt.credentials, "omit");
    assert.equal(opt.headers.Authorization, bearer);
    return Response.json({ subscriptions: { date: "2026-12-25", badge: 1 } });
  });
  assert.equal(
    (await loadSummary("today=2026-12-25", new AbortController().signal)).badge,
    1,
  );
  assert.deepEqual(seen, [
    "https://subs.3kkk.cn/api/widget-ticket",
    "https://widgets.3kkk.cn/v1/widgets/summary?today=2026-12-25",
  ]);
});
