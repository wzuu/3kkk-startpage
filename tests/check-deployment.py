"""Read-only check of Pages and Worker after a release, using the current build."""
import argparse
import json
import re
from pathlib import Path
from urllib.request import Request, urlopen

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--site", default="https://3kkk.cn")
parser.add_argument("--api-origin")
parser.add_argument("--pages-only", action="store_true")
args = parser.parse_args()


def check(origin, path, mime):
    url = origin.rstrip("/") + path
    request = Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "3kkk-release-check/1.0"})
    with urlopen(request, timeout=20) as response:
        if response.status != 200 or response.url != url or mime not in response.headers.get_content_type():
            raise RuntimeError(f"Unexpected response for {url}: {response.status} {response.url} {response.headers.get_content_type()}")
        print(response.status, url)
        return response.read().decode()


for path, title in [("/", "三块 · 个人起始页")]:
    page = check(args.site, path, "text/html")
    built = Path("dist" + path + "index.html").read_text()
    entry = re.search(r'<script[^>]+src="([^"]+\.js)"', built)[1]
    if entry not in page or "<title>" + title not in page:
        raise RuntimeError(f"Stale or incorrect release at {path}")
    check(args.site, "/assets/" + Path(entry).name, "javascript")

if check(args.site, "/sw.js", "javascript") != Path("dist/sw.js").read_text():
    raise RuntimeError("Service worker does not match this build")

if not args.pages_only:
    api = args.api_origin or "https://widgets.3kkk.cn"
    health = json.loads(check(api, "/v1/health", "application/json"))
    subs = "https://subs.3kkk.cn"
    session = json.loads(check("https://id.3kkk.cn", "/api/session", "application/json"))
    if health.get("ok") is not True or session["user"] is not None:
        raise RuntimeError("Unexpected health or guest session response")
    with urlopen(Request(args.site + "/subs/", headers={"User-Agent":"3kkk-release-check/1.0"}), timeout=20) as result:
        if result.url != subs + "/":
            raise RuntimeError("Legacy subscription path did not redirect")
    request = Request("https://id.3kkk.cn/api/widget-ticket", method="POST",
                      headers={"User-Agent":"3kkk-release-check/1.0","Origin":args.site})
    with urlopen(request, timeout=20) as result:
        assert result.headers["Access-Control-Allow-Origin"] == args.site
        assert json.load(result) == {"authenticated": False}
print("Release checks passed")
