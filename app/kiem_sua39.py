"""SUA-39, chạy Edge với ảnh bản đồ, địa chỉ và OSM giả."""
import base64
import functools
import http.server
import sys
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


APP = Path(__file__).resolve().parent
IMAGES = APP.parent / "anh-job-sua-39"
TILE = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXqkAAAAASUVORK5CYII="
)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def run(browser, url, width, height, dark, keep_all):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce",
                            color_scheme="dark" if dark else "light")
    page.set_default_timeout(8500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def respond(route):
        request = route.request
        u = request.url
        if u.startswith((url, "blob:", "data:")):
            route.continue_()
        elif request.resource_type == "image":
            route.fulfill(body=TILE, content_type="image/png")
        elif "photon.komoot.io" in u:
            route.fulfill(json={"features": [{"geometry": {"coordinates": [106.61, 16.48]},
                                             "properties": {"name": "Khu thu nghiem"}}]},
                          headers={"Access-Control-Allow-Origin": "*"})
        elif "interpreter" in u:
            route.fulfill(json={"elements": []}, headers={"Access-Control-Allow-Origin": "*"})
        else:
            route.abort()

    page.route("**/*", respond)
    page.goto(url, wait_until="domcontentloaded")
    page.wait_for_function("!!window.__app", timeout=25000)
    expect(page.locator("#man-cho")).to_have_count(0, timeout=9500)
    expect(page.locator("#hc-moi")).to_be_visible()
    expect(page.locator("#hd-chuot")).to_be_hidden()
    page.locator('#hc-moi [data-hc="start"]').click()
    if dark:
        expect(page.locator("html")).to_have_attribute("data-giao-dien", "toi")
    guide = page.locator("#hd-chuot")
    map_el = page.locator("#ban-do")

    def stage(n):
        try:
            expect(guide).to_have_attribute("data-step", str(n))
            expect(page.locator("#hd-buoc-lan-dau")).to_be_hidden()
        except AssertionError:
            print("State:", page.locator("#hd-chuot").inner_text(), page.locator("#hoi").inner_text(), flush=True)
            page.screenshot(path=IMAGES / "chan-doan.png")
            raise
        if n <= 14 and (keep_all or n == 9):
            stem = f"buoc-{n:02}" if keep_all else f"{'toi' if dark else 'sang'}-{width}"
            page.screenshot(path=IMAGES / f"{stem}.png")
        print(f"{width} {'toi' if dark else 'sang'}: step {n}", flush=True)

    def point(x, y):
        box = map_el.bounding_box()
        return box["x"] + box["width"] * x, box["y"] + box["height"] * y

    def drag(start, end):
        page.mouse.move(*start)
        page.mouse.down()
        page.mouse.move(*end, steps=16)
        page.mouse.move(end[0]+1,end[1])
        page.mouse.up()

    def drop(selector, x, y):
        source = page.locator(selector).first
        source.scroll_into_view_if_needed()
        b = source.bounding_box()
        drag((b["x"]+b["width"]/2, b["y"]+b["height"]/2),point(x,y))

    def click_item(expression, button="left"):
        coords = page.evaluate("""expr => {
          const s = __app.S(), item = Function('s', 'return '+expr)(s);
          const b = document.querySelector('#ban-do').getBoundingClientRect();
          const p = __app.map.latLngToContainerPoint([item.lat,item.lng]);
          return [b.x+p.x,b.y+p.y];
        }""", expression)
        page.mouse.click(*coords, button=button)

    stage(1)
    if keep_all:
        page.keyboard.press("Escape")
        expect(guide).to_be_hidden()
        page.locator('#hc-moi [data-hc="start"]').click()
        expect(guide).to_have_attribute("data-step","1")
    guide.locator('[data-hc="double"]').dblclick()
    expect(guide).to_have_attribute("data-mode", "double")
    page.mouse.move(*point(.50,.54))
    page.mouse.wheel(0,-95)
    stage(2)
    drag(point(.58,.52),point(.47,.63))
    stage(3)
    page.locator("#o-tim-nhanh input").click()
    page.keyboard.type("Khu thu nghiem")
    page.locator("[data-tk-dia-chi]").first.click()
    stage(4)
    page.locator("#b-cat-vung").click()
    drag(point(.38,.26),point(.79,.76))
    page.locator("#b-xac-nhan-cat").click()
    expect(page.locator("#lop-xu-ly")).to_be_hidden(timeout=15000)
    if page.locator("#b-sang-2").is_visible():
        page.locator("#b-sang-2").click()
    stage(5)
    if keep_all:
        page.keyboard.press("Escape")
        expect(guide).to_be_hidden()
        page.locator("#nut-huong-dan").click()
        page.locator("#hd-mo-chuot").click()
        expect(guide).to_have_attribute("data-step","5")
    if not page.locator('#ben [data-mon="chay"]').is_visible():
        page.locator('#buoc [data-muc="ht"]').click()
    drop('#ben [data-mon="chay"]',.54,.59)
    page.locator('#hoi [data-hoi-k="lc"]').first.click()
    stage(6)
    drop('#ben [data-mon="tru"]',.43,.43)
    stage(7)
    page.locator('#buoc [data-buoc="3"]').click()
    drop('#ben [data-nhom-xe="0"]',.35,.59)
    stage(8)
    click_item("s.xe[0]")
    stage(9)
    if not keep_all:
        search = page.locator("#o-tim-nhanh").bounding_box()
        start = page.locator("#nut-bat-dau").bounding_box()
        assert search["x"] + search["width"] <= start["x"], (search, start)
    page.locator('#the [data-bat-giao-xe]').first.click()
    click_item("s.chay")
    if dark:
        expect(page.locator("#hoi .hoi-dau")).to_be_visible()
        expect(guide.locator(".hc-cau")).to_contain_text("Chọn đội hình")
        colors = page.locator("#hoi").evaluate("""el => [
          el.querySelector(".hoi-dau"), el.querySelector(".hoi-o button:not(.dang)")
        ].map(e => getComputedStyle(e).backgroundColor)""")
        assert colors == ["rgb(11, 17, 32)", "rgb(30, 41, 59)"], colors
        page.screenshot(path=IMAGES / "hop-doi-hinh-toi.png")
    page.locator('#hoi [data-hoi-ok]').click()
    if page.locator("[data-ogc-xong]").is_visible():
        page.locator("[data-ogc-xong]").click()
    elif page.locator("#nut-thoat-giao").is_visible():
        page.locator("#nut-thoat-giao").click()
    stage(10)
    if not page.locator("#the [data-tru-cap]").count() or page.locator("#the").get_attribute("hidden") != None:
        click_item("s.xe[0]")
    page.locator("#the [data-tru-cap]").first.click()
    stage(11)
    click_item("s.chay", button="right")
    page.locator("#the .the-chan .nut-nguy-hiem").click()
    stage(12)
    page.keyboard.press("Control+z")
    stage(13)
    assert page.locator("#nut-bat-dau").bounding_box()["x"] < guide.bounding_box()["x"]
    page.locator("#nut-bat-dau").click()
    confirmation = page.locator('#canh-bao-truoc [data-cb="chay"]')
    if confirmation.is_visible():
        confirmation.click()
    b = page.locator("#o-t").bounding_box()
    drag((b["x"]+b["width"]*.15,b["y"]+b["height"]/2),
         (b["x"]+b["width"]*.45,b["y"]+b["height"]/2))
    page.locator("#nut-thoat-xem").click()
    stage(14)
    assert page.locator("#nut-xuat-chung").bounding_box()["x"] < guide.bounding_box()["x"]
    page.locator("#nut-xuat-chung").click()
    page.locator("#nut-xuat-pc08").click()
    page.locator("#pc08-vien-ok").click()
    stage(15)
    if keep_all:
        page.locator("#pc08-dong").click()
        guide.locator('[data-hc="next"]').click()
        expect(guide).to_be_hidden()
        page.locator("#nut-huong-dan").click()
        page.locator("#hd-mo-chuot").click()
        expect(guide).to_have_attribute("data-step", "1")
        for target in (2,3,5):
            guide.locator('[data-hc="next"]').click()
            expect(guide).to_have_attribute("data-step",str(target))
        guide.locator('[data-hc="next"]').click()
        expect(guide).to_have_attribute("data-step","6")
        guide.locator('[data-hc="next"]').click()
        expect(guide).to_have_attribute("data-step","8")
        guide.locator('[data-hc="back"]').click()
        expect(guide.locator(".hc-dat")).to_have_text("✓ Đã có")
        expect(guide).to_have_attribute("data-step","8")
    assert not errors, errors
    page.close()


def main():
    IMAGES.mkdir(exist_ok=True)
    handler = functools.partial(QuietHandler, directory=APP)
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/"
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(channel="msedge")
                run(browser,url,1600,1000,False,True)
                if "--first" not in sys.argv:
                    run(browser,url,1280,720,True,False)
                browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
