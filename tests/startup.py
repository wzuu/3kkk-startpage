"""Run after npm run build. Only serves the local production artifacts."""
import os
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


os.chdir(Path(__file__).resolve().parents[1] / "dist")
assert Path("blue.webp").stat().st_size < 150_000
assert Path("blue-hd.webp").stat().st_size < 550_000
assert "glass-engine" not in Path("index.html").read_text()

with ThreadingHTTPServer(("127.0.0.1", 0), Static) as server, sync_playwright() as driver:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    browser = driver.chromium.launch(executable_path=shutil.which("chromium"),
                                     args=["--disable-webgl"])
    ctx = browser.new_context(locale="zh-CN", viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.set_default_timeout(10000)
    page.goto(url)
    page.wait_for_selector(".dock a")
    page.wait_for_selector(".dock [data-glass-host]")
    assert page.evaluate("performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.webp')).map(e=>e.name)") == [url+"blue.webp"]
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    ctx.set_offline(True)
    page.set_viewport_size({"width": 2560, "height": 1440})
    page.reload()
    page.wait_for_selector(".dock a")
    assert page.evaluate("""async()=>{const img=new Image(); img.src='/blue-hd.webp';
        await img.decode();return img.naturalWidth}""") == 1920
    page.locator('.dock [aria-label="搜索"]').click()
    expect(page.locator("input").first).to_be_visible()
    ctx.close()

    # On a cold start controls must also work before optional effects arrive.
    ctx = browser.new_context(locale="zh-CN", service_workers="block",
                              viewport={"width": 1440, "height": 900}, device_scale_factor=2)
    page = ctx.new_page()
    page.set_default_timeout(10000)
    page.route("**/assets/glass-*.js", lambda route: route.abort())
    page.goto(url)
    page.wait_for_selector(".dock a")
    assert page.evaluate("performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.webp')).map(e=>e.name)") == [url+"blue-hd.webp"]
    page.locator(".tabs").get_by_text("工作").click()
    expect(page.locator('.links [aria-label="云端硬盘"]')).to_be_visible()
    browser.close()
    server.shutdown()
    print("Wallpaper selection, progressive Dock, offline search and fallback passed")
