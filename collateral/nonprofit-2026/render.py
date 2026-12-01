from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":900,"height":1100},device_scale_factor=2)
    pg.goto("file:///workspace/critters-on-call/collateral/nonprofit-2026/index.html"); pg.wait_for_timeout(700)
    pg.query_selector(".page").screenshot(path="nonprofit-2026.png")
    pg.emulate_media(media="print")
    pg.pdf(path="nonprofit-2026.pdf",width="8.5in",height="11in",print_background=True)
    m=b.new_page(viewport={"width":390,"height":800},device_scale_factor=2)
    m.goto("file:///workspace/critters-on-call/collateral/nonprofit-2026/index.html"); m.wait_for_timeout(500)
    m.screenshot(path="/tmp/np-mobile.png",full_page=True)
    b.close()
