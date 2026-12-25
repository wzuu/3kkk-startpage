"""Build both sibling checkouts first. No requests leave this test context."""
import json
import secrets
import shutil
import subprocess
from http.client import HTTPConnection
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def intercept(route):
    req = route.request
    if urlsplit(req.url).hostname not in {"3kkk.cn", "subs.3kkk.cn", "widgets.3kkk.cn"}:
        return route.abort()
    c = HTTPConnection("127.0.0.1", port, timeout=10)
    c.request("POST", "/", json.dumps(dict(url=req.url, method=req.method,
                                          headers=req.all_headers(), body=req.post_data)))
    r = c.getresponse()
    headers = {k: v for k, v in r.getheaders()
               if k.lower() not in ["transfer-encoding", "connection", "keep-alive"]}
    if "/api/" in req.url or "/v1/" in req.url: print(req.method, req.url,r.status,flush=True)
    route.fulfill(status=r.status, headers=headers, body=r.read())
    c.close()


def run(browser):
    ctx = browser.new_context(locale="zh-CN", service_workers="block",
                              viewport={"width": 1440, "height": 900})
    ctx.route("**/*", intercept)
    ctx.set_default_timeout(7000)
    errors = []
    ctx.on("weberror", lambda error: errors.append(error.error))
    desktop = ctx.new_page()
    desktop.goto("https://3kkk.cn/")
    card = desktop.locator(".ledger-card")
    expect(card).to_contain_text("前往登录")
    with ctx.expect_page() as tab:
        card.get_by_text("前往登录").click()
    app = tab.value
    app.wait_for_url("https://subs.3kkk.cn/#/me")
    app.evaluate("""async password=>{
      const post=async(path,data)=>{
        const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-3KKK':'1'},body:JSON.stringify(data)})
        if(!r.ok)throw Error(path+':'+r.status)
        return r.json()
      }
      const {user}=await post('register',{handle:'local-user',password})
      localStorage.setItem('3kkk.active',JSON.stringify(user))
    }""", secrets.token_hex(20))
    app.goto("https://subs.3kkk.cn/?action=add")
    fields = app.locator(".heroInput input")
    fields.nth(0).fill("Test Music")
    fields.nth(1).fill("9.99")
    with app.expect_response("**/api/save"):
        app.locator(".saveGlass").click()
    desktop.bring_to_front()
    desktop.reload()
    expect(card).to_contain_text("Test Music")
    expect(card).not_to_contain_text("9.99")
    expect(desktop.locator(".subs-count")).to_have_text("1")
    card.get_by_label("显示金额").click()
    expect(card).to_contain_text("9.99")
    assert desktop.evaluate("localStorage.getItem('bills.v1')") is None
    with ctx.expect_page() as detail:
        card.locator(".ledger-entry").first.click()
    expect(detail.value.locator("dialog")).to_contain_text("Test Music")
    detail.value.close()
    with ctx.expect_page() as day:
        desktop.locator(".month [data-billing=due]").first.click()
    expect(day.value.locator(".panel-day")).to_contain_text("Test Music")
    day.value.close()
    app.bring_to_front()
    with app.expect_response("**/api/save"):
        app.get_by_text("已支付", exact=True).last.click()
    desktop.bring_to_front()
    desktop.evaluate("window.dispatchEvent(new Event('focus'))")
    expect(desktop.locator(".month [data-billing=paid]")).to_have_count(1)
    expect(desktop.locator(".subs-count")).to_have_count(0)
    app.evaluate("""fetch('/api/logout',{method:'POST',headers:{'X-3KKK':'1','Content-Type':'application/json'},body:'{}'})""")
    desktop.evaluate("window.dispatchEvent(new Event('focus'))")
    expect(card).to_contain_text("前往登录")
    expect(desktop.locator(".month [data-billing]")).to_have_count(0)
    assert not errors, errors
    print("Guest, login, privacy, date & detail links, paid state and logout passed")


server = subprocess.Popen(["node", "tests/three-sites.mjs"], stdout=subprocess.PIPE, text=True)
try:
    port = int(server.stdout.readline())
    with sync_playwright() as p:
        run(p.chromium.launch(executable_path=shutil.which("chromium"), args=["--disable-webgl"]))
finally:
    server.terminate()
    server.wait()
