from playwright.sync_api import sync_playwright
import shutil, os
D="/workspace/critters-on-call/collateral/gold-giving-2026"
OUT="/workspace/exports/flyer-beatrix-style-2026-12-02"
os.makedirs(OUT,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":900,"height":1100},device_scale_factor=2)
    pg.goto(f"file://{D}/index.html"); pg.wait_for_timeout(800)
    pg.query_selector(".page").screenshot(path=f"{D}/gold-giving-2026.png")
    pg.emulate_media(media="print")
    pg.pdf(path=f"{D}/gold-giving-2026.pdf",width="8.5in",height="11in",print_background=True)
    m=b.new_page(viewport={"width":390,"height":800},device_scale_factor=2)
    m.goto(f"file://{D}/index.html"); m.wait_for_timeout(500)
    m.screenshot(path="/tmp/gg-mobile.png",full_page=False)
    b.close()
for ext in ("png","pdf"):
    shutil.copy(f"{D}/gold-giving-2026.{ext}", f"{OUT}/Sheehan-Homestead-Gold-Donation-Flyer.{ext}")
