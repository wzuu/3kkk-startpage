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
    if urlsplit(req.url).hostname not in {"id.3kkk.cn","3kkk.cn", "subs.3kkk.cn", "widgets.3kkk.cn"}:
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
    expect(desktop.locator(".account-entry")).to_be_visible()
    expect(desktop.locator("header nav,.toolmenu,.ledger-card")).to_have_count(0)
    desktop.get_by_label("夜间模式").click()
    desktop.get_by_label("日间模式").wait_for()
    with ctx.expect_page() as login:
        desktop.locator(".account-entry img").click()
    app = login.value
    app.wait_for_url("https://id.3kkk.cn/login?app=account")
    expect(app.locator("nav")).to_have_count(0)
    app.get_by_text("创建账户").click()
    app.get_by_label("用户名",exact=True).fill("local-user")
    password = secrets.token_hex(20)
    app.get_by_label("密码",exact=True).fill(password)
    app.get_by_text("注册并登录").click()
    app.locator("#continue").click()
    app.wait_for_url("https://id.3kkk.cn/account")
    app.close()
    app=ctx.new_page()
    app.goto("https://subs.3kkk.cn/?action=add")
    fields = app.locator(".heroInput input")
    fields.nth(0).fill("Test Music")
    fields.nth(1).fill("9.99")
    with app.expect_response("**/api/save"):
        app.locator(".saveGlass").click()
    desktop.bring_to_front()
    desktop.reload()
    expect(desktop.locator(".account-entry")).to_have_text("local-user")
    expect(desktop.get_by_label("夜间模式")).to_be_visible()
    desktop.get_by_label("设置",exact=True).click()
    desktop.locator(".categories").get_by_text("工具",exact=True).click()
    for text in ["启用站内工具","将三块订阅固定到 Dock","Dock 待处理提醒角标"]:
        desktop.get_by_text(text,exact=True).click()
    desktop.locator(".categories").get_by_text("小组件",exact=True).click()
    for text in ["显示订阅摘要","在日历中标记订阅"]:
        desktop.get_by_text(text,exact=True).click()
    desktop.keyboard.press("Escape")
    expect(card).to_contain_text("Test Music")
    expect(card).not_to_contain_text("9.99")
    expect(desktop.locator(".subs-count")).to_have_text("1")
    card.get_by_label("显示金额").click()
    expect(card).to_contain_text("9.99")
    assert desktop.evaluate("localStorage.getItem('bills.v1')") is None
    desktop.wait_for_function("""()=>Object.keys(localStorage).some(k=>k.startsWith('3kkk.desktop.')&&!JSON.parse(localStorage[k]).dirty)""")
    other=browser.new_context(locale="zh-CN",service_workers="block")
    other.route("**/*",intercept)
    other.set_default_timeout(7000)
    second=other.new_page()
    second.goto("https://id.3kkk.cn/")
    second.get_by_label("用户名或邮箱").fill("local-user")
    second.get_by_label("密码",exact=True).fill(password)
    second.locator("#submit").click()
    second.wait_for_url("https://3kkk.cn/")
    expect(second.locator(".ledger-card")).to_contain_text("9.99")
    other.close()
    desktop.bring_to_front()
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
    account = ctx.new_page()
    account.goto("https://id.3kkk.cn/login?app=subs")
    account.wait_for_url("https://subs.3kkk.cn/")
    account.close()
    with ctx.expect_page() as center:
        desktop.locator(".account-entry span").click()
    account=center.value
    account.wait_for_url("https://id.3kkk.cn/account")
    assert desktop.url=="https://3kkk.cn/"
    expect(account.locator("#name")).to_have_text("local-user")
    account.get_by_label("昵称").fill("小三块")
    account.get_by_text("保存昵称").click()
    expect(account.locator("#name")).to_have_text("小三块")
    account.get_by_text("设备管理").click()
    expect(account.locator("#devices")).to_contain_text("当前设备")
    account.get_by_text("数据与隐私").click()
    expect(account.locator("#stores .row")).to_have_count(4)
    expect(account.locator("#stores")).to_contain_text("云端版本")
    with account.expect_download() as download:
        account.locator("#export").click()
    data=json.loads(download.value.path().read_text())
    assert data["profile"]["alias"]=="小三块" and "password" not in data["profile"]
    account.get_by_label("清理三块订阅").click()
    account.locator("#cancel").click()
    account.get_by_label("清理三块订阅").click()
    account.locator("#proof").fill(password)
    account.locator("#action").click()
    expect(account.locator("#stores")).to_contain_text("云端已清空")
    expect(account.locator("#status")).to_contain_text("三块订阅已清理")
    account.get_by_text("设备管理").click()
    account.locator("#logout").click()
    account.locator("#action").click()
    account.wait_for_url("https://3kkk.cn/")
    app.bring_to_front()
    app.evaluate("window.dispatchEvent(new Event('focus'))")
    app.wait_for_function("!localStorage.getItem('3kkk.active')")
    desktop.bring_to_front()
    desktop.evaluate("window.dispatchEvent(new Event('focus'))")
    expect(card).to_have_count(0)
    expect(desktop.get_by_label("日间模式")).to_be_visible()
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
