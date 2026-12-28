"""Pixel regression for TEL5 / DTL3e: current, old cached, and mismatched native ink.
Requires Playwright, Pillow, and the selected browser in the authoring environment.
"""
import argparse, io, json, re
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
args = argparse.ArgumentParser()
args.add_argument('url', nargs='?', default='http://127.0.0.1:3002/main.html?city=singapore')
args.add_argument('--browser', choices=['chromium', 'webkit'], default='chromium')
args.add_argument('--webkit-executable')
args = args.parse_args()
root = Path(__file__).resolve().parents[1]
source = (root/'city/singapore/data_reference_geometry.js').read_text()
fixture = json.loads((root/'scripts/fixtures/singapore-pre-opening-ink.json').read_text())
marker = 'const SG_VISIBLE_ROUTE_GEOMETRY = '
start = source.index(marker)+len(marker)
paths, size = json.JSONDecoder().raw_decode(source[start:])
old_paths = dict(paths, TE=fixture['TE'], DT=fixture['DT'])
legacy = source[:start]+json.dumps(old_paths)+source[start+size:]+'\ndelete SG_REFERENCE_INFO.routeRevisions;'
mismatch = legacy+"\nSG_REFERENCE_INFO.routeRevisions = {TE:'old', DT:'old'};"
samples = [('TE', 2890,1375.42,(157,89,24)), ('TE',2956,1309.42,(157,89,24)), ('DT',3071.074,1150,(0,85,184)), ('DT',3025,1240.37,(0,85,184))]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']) if args.browser=='chromium' else p.webkit.launch(**({'executable_path':args.webkit_executable} if args.webkit_executable else {}))
    for mode, script in [('current',source),('legacy-cache',legacy),('mismatched-cache',mismatch)]:
        context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,service_workers='block')
        context.route('**/city/singapore/data_reference_geometry.js*',lambda route,request,script=script:route.fulfill(status=200,content_type='application/javascript',body=script))
        page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(args.url,wait_until='domcontentloaded');page.wait_for_selector('.sg-route-casing');page.wait_for_timeout(900)
        for theme in ['light','dark']:
            page.evaluate('(theme)=>{window.applyTheme(theme);window.setMapView({scale:1.2,x:195-3000*1.2,y:350-1280*1.2})}',theme);page.wait_for_timeout(350)
            image=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
            for line,x,y,colour in samples:
                sx,sy=page.evaluate('([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.getElementById("lines-layer").getScreenCTM());return [p.x,p.y]}',[x,y]);sx,sy=round(sx),round(sy)
                assert 2<=sx<image.width-2 and 2<=sy<image.height-2,(mode,line,sx,sy)
                pixels=[image.getpixel((sx+dx,sy+dy)) for dx in range(-2,3) for dy in range(-2,3)]
                assert any(max(abs(a-b) for a,b in zip(pixel,colour))<12 for pixel in pixels),(args.browser,mode,theme,line,x,y,'missing coloured railway')
            for line in ['TE','DT']:
                ink=page.locator(f'[data-visual-id="{line}"] > .sg-reference-geometry').first
                assert ink.get_attribute('data-source')==('lta-chinese' if mode=='current' else 'route-data')
        assert not errors,errors
        context.close();print('PASS',args.browser,mode,'four extension spans painted in light/dark',flush=True)
    browser.close()
