import test from "node:test";
import assert from "node:assert/strict";
import { appearance, matchBrand } from "../apps/desktop/brands.ts";
test("Dock chooses specific hosts before titles and parent domains", () => {
  assert.equal(
    matchBrand("Google", "https://mail.google.com/inbox").icon,
    "google-gmail",
  );
  assert.equal(matchBrand("GitHub", "drive.google.com").icon, "google-drive");
  assert.equal(matchBrand("", "www.github.com/docs").icon, "github-icon");
  assert.equal(matchBrand("", "chat.deepseek.com").icon, "deepseek");
  assert.equal(matchBrand("", "dash.cloudflare.com").label, "Cloudflare");
  assert.equal(matchBrand("", "github.com.example.org"), undefined);
});
test("Dock uses aliases, custom images and initials", () => {
  assert.equal(matchBrand("B站", "").icon, "bilibili");
  assert.equal(matchBrand("网飞", "example.org").icon, "netflix-icon");
  assert.equal(
    appearance({ url: "https://github.com", title: "Repo", image: "custom" })
      .label,
    "自定义图标",
  );
  assert.equal(
    appearance({ url: "https://example.org", title: "个人" }).label,
    "首字母",
  );
});
