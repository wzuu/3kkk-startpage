"""Run against npm run preview. All edits stay in a fresh browser context."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=shutil.which("chromium"), args=["--disable-webgl"])
    page = browser.new_page(locale="zh-CN")
    page.goto(os.getenv("SITE", "http://localhost:4173/"))
    page.locator(".dock").wait_for()
    for width,height in [(1440,900),(768,1024),(540,920),(844,390),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        dock = page.locator(".dock").bounding_box()
        widgets = page.locator(".widgets").bounding_box()
        assert dock["x"] >= 0 and dock["x"] + dock["width"] <= width
        assert widgets["y"] + widgets["height"] < dock["y"]
    page.get_by_label("添加快捷方式",exact=True).click()
    page.locator("[name=title]").fill("我的控制台")
    url = page.locator("[name=url]")
    url.fill("dash.cloudflare.com")
    page.set_viewport_size({"width":844,"height":390})
    preview = page.locator(".icon-preview")
    expect(preview).to_contain_text("Cloudflare")
    page.get_by_text("保存",exact=True).click()
    item = page.locator('.links a[aria-label="我的控制台"]')
    expect(item.locator(".shortcut-face span")).to_be_visible()
    item.click(button="right")
    url.fill("github.com")
    expect(preview).to_contain_text("GitHub")
    page.get_by_text("保存",exact=True).click()
    page.reload()
    expect(item.locator("img")).to_have_attribute("src","./icons/github-icon.svg")
    page.set_viewport_size({"width":1440,"height":900})
    page.get_by_label("设置",exact=True).click()
    page.locator(".categories").get_by_text("Dock",exact=True).click()
    page.get_by_text("悬停显示名称",exact=True).click()
    page.wait_for_function('JSON.parse(localStorage["3kkk.v1"]).labels===false')
    page.get_by_text("恢复默认",exact=True).click()
    page.get_by_text("恢复",exact=True).click()
    page.wait_for_function('JSON.parse(localStorage["3kkk.v1"]).labels===true')
    page.reload()
    expect(item).to_be_visible()
    browser.close()
    print("Dock preview, rotation, editing and persistence passed")
