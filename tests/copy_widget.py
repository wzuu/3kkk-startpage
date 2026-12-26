"""Exercise the released widget from the real origin, optionally against a local desktop build."""
import os
import shutil
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--disable-webgl"],proxy={"server":os.environ["HTTPS_PROXY"]} if os.getenv("HTTPS_PROXY") else None)
    ctx=browser.new_context(locale="zh-CN",permissions=["clipboard-read","clipboard-write"],service_workers="block",viewport={"width":1440,"height":900})
    if not os.getenv("LIVE"):
        def local(route):
            path=urlsplit(route.request.url).path
            file=Path("dist")/(path.lstrip("/") or "index.html")
            if file.is_file():
                route.fulfill(path=file)
            else:
                route.abort()
        ctx.route("https://3kkk.cn/**",local)
    page=ctx.new_page()
    page.set_default_timeout(13000)
    page.on("pageerror",lambda e:print(e))
    page.on("console",lambda m: print(m.text[:160]) if m.type=="error" else None)
    page.goto("https://3kkk.cn/")
    page.get_by_label("设置",exact=True).click()
    expect(page.locator(".copy-widget")).to_have_count(0)
    page.locator(".categories").get_by_text("工具",exact=True).click()
    page.get_by_text("启用站内工具",exact=True).click()
    page.locator(".categories").get_by_text("小组件",exact=True).click()
    page.get_by_text("显示 Copy 常用语",exact=True).click()
    page.keyboard.press("Escape")
    frame=page.frame_locator(".copy-widget")
    field=frame.get_by_label("搜索常用语")
    field.fill("git branch")
    frame.get_by_text("查看当前分支").click()
    expect(frame.get_by_role("status")).to_have_text("已复制")
    assert "git branch" in page.evaluate("navigator.clipboard.readText()")
    field.fill("")
    expect(frame.locator("section button").first).to_contain_text("查看当前分支")
    for width,height in [(1440,900),(844,390),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        box=page.locator(".widgets").bounding_box()
        assert box["y"]+box["height"] < page.locator(".dock").bounding_box()["y"],box
    print("Widget opt-in, search, clipboard, recents and layout passed")
    browser.close()
