# Regression for independently clickable paid-area pairs: joined outline, group scale and shadow.
# Usage: python scripts/check-singapore-tap-out-signs.py http://127.0.0.1:3002
from playwright.sync_api import sync_playwright
import sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3002'
cases=[('NS21','DT11'),('DT11','NS21'),('BP6','DT1'),('DT1','BP6'),('EW2','DT32'),('DT32','EW2')]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for width in [1280,390]:
  g=b.new_page(viewport={'width':width,'height':844},has_touch=width<600);errors=[];g.on('pageerror',lambda e:errors.append(str(e)))
  g.goto(base+'/main.html?city=singapore');g.wait_for_selector('.sg-tap-out-pair',state='attached');g.evaluate('document.fonts.ready')
  for theme in ['light','dark']:
   g.evaluate('(t)=>window.applyTheme(t)',theme)
   for sid,peer in cases:
    g.evaluate('window.resetMapState()');g.wait_for_timeout(850)
    g.evaluate('([s,t,w])=>{let a=stationsData[s],b=stationsData[t];window.setMapView({scale:2.7,x:w/2-(a.x+b.x)*1.35,y:250-(a.y+b.y)*1.35})}',[sid,peer,width]);g.wait_for_timeout(300)
    node=g.locator('#node_'+sid);pair=node.locator('..');bridge=pair.locator('.sg-tap-out-bridge');before=bridge.bounding_box();stationBefore=node.bounding_box();baseBefore=g.locator('#lines-layer').evaluate('(e)=>{const m=e.getScreenCTM();return Math.hypot(m.a,m.b)}')
    node.click();g.wait_for_selector('#info-panel .sg-card-tap-out');g.wait_for_timeout(850)
    after=bridge.bounding_box();stationAfter=node.bounding_box();baseAfter=g.locator('#lines-layer').evaluate('(e)=>{const m=e.getScreenCTM();return Math.hypot(m.a,m.b)}');viewRatio=baseAfter/baseBefore
    assert abs(after['height']/before['height']/viewRatio-1.12)<.005,(sid,'bridge height',before,after)
    assert abs(after['width']/before['width']/viewRatio-1.12)<.005,(sid,'bridge width')
    assert abs(stationAfter['width']/stationBefore['width']/viewRatio-1.12)<.005,(sid,'station width')
    assert node.evaluate('(e)=>getComputedStyle(e).filter')=='none'
    assert 'drop-shadow' in pair.evaluate('(e)=>getComputedStyle(e).filter')
    assert g.locator('#info-panel .sg-card-station-sign mask').count()==2
    card=g.locator('#info-panel .sg-card-tap-out');assert card.locator('.sg-card-station-sign').first.get_attribute('data-codes')==sid
    assert card.locator('.sg-card-transfer-connector path[stroke="#ffffff"]').count()==1
    assert card.locator('.sg-card-station-sign').first.evaluate('(e)=>getComputedStyle(e).zIndex')=='1'
    assert card.locator('.sg-card-transfer-connector').evaluate('(e)=>getComputedStyle(e).zIndex')=='0'
   g.evaluate('window.resetMapState()');g.wait_for_timeout(250)
   assert g.locator('.sg-tap-out-pair').evaluate_all('(es)=>es.every(e=>getComputedStyle(e).transform==="none")')
   g.evaluate('window.SINGAPORE_CITY.renderTapOutBridges();window.SINGAPORE_CITY.renderTapOutBridges()')
   assert g.locator('.sg-tap-out-pair').count()==3
   assert g.locator('.sg-tap-out-pair .station').count()==6
   assert g.locator('.sg-tap-out-pair .sg-tap-out-pair').count()==0
  assert not errors,errors;g.close();print('PASS',width,'six click targets, whole-pair 1.12 scale, union shadow, card joins, themes, reset and rebuild',flush=True)
 b.close()
