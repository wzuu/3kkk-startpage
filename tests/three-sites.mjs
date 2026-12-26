// Loopback-only fixture. Browser traffic is intercepted in desktop_browser.py.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import gateway from "../workers/api/index.js";
import { env } from "../../3kkk-subs/tests/local.mjs";
import subs from "../../3kkk-subs/cloudflare/index.js";

const dist = resolve("dist");
process.chdir("../3kkk-subs");
const settings = { ...env(), DEV: false, GOOGLE_CLIENT_ID:"mock",GOOGLE_CLIENT_SECRET:"mock",GITHUB_CLIENT_ID:"mock",GITHUB_CLIENT_SECRET:"mock" };
const binding = {
  SUBS: {
    fetch: (url, options) => subs.fetch(new Request(url, options), settings),
  },
};
async function serve(request) {
  const { hostname, pathname } = new URL(request.url);
  if (hostname === "widgets.3kkk.cn") return gateway.fetch(request, binding);
  if (hostname === "id.3kkk.cn" || hostname === "subs.3kkk.cn") return subs.fetch(request, settings);
  if (hostname !== "3kkk.cn") return new Response(null, { status: 404 });
  const file = resolve(dist, pathname === "/" ? "index.html" : "." + pathname);
  if (!file.startsWith(dist + "/")) return new Response(null, { status: 404 });
  try {
    const mime = {
      js: "application/javascript",
      css: "text/css",
      html: "text/html",
      svg: "image/svg+xml",
      webp: "image/webp",
    }[file.split(".").pop()];
    return new Response(readFileSync(file), {
      headers: { "Content-Type": mime || "application/octet-stream" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
createServer(async (req, res) => {
  try {
    let input = "";
    for await (const part of req) input += part;
    const { url, ...init } = JSON.parse(input);
    const r = await serve(new Request(url, init));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error(e);
    res.writeHead(500);
    res.end();
  }
}).listen(0, "127.0.0.1", function () {
  console.log(this.address().port);
});
