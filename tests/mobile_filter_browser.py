"""Mobile viewport integration check; served from local files via intercepted requests.
No external resources or accounts needed. Requires Playwright + Chromium.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes
from urllib.parse import urlsplit,unquote
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
    def serve(route):
        path=unquote(urlsplit(route.request.url).path).lstrip('/') or 'index.html'
        f=(root/'dist'/path).resolve()
        if not f.is_relative_to(root/'dist') or not f.is_file(): return route.fulfill(status=404,body='Not found')
        route.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
    ctx.route('https://scanpro.test/**',serve)
    page=ctx.new_page();page.set_default_timeout(8000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('https://scanpro.test/')
    page.locator('.nav [data-action="nav:home"]').click()
    page.locator('#photos').set_input_files(str(root/'tests'/'sample.jpg'))
    page.locator('.pages [data-action^="edit:"]').first.click()
    page.get_by_role('button',name='Xem lớn',exact=True).click()
    v=page.locator('.fv-editor');v.wait_for()
    page.wait_for_function("document.querySelector('.fv-viewport img')?.naturalWidth > 0 && !document.querySelector('.fv-loading').textContent")
    assert v.locator('[data-fv-panel=filters]').is_visible()
    assert not v.locator('[data-fv-panel=levels]').is_visible()
    v.locator('[data-fv-filter=original]').click()
    v.locator('[data-fv-tab=levels]').click();v.locator('[data-fv-level=white]').click()
    assert v.locator('.level-field:visible').count()==1
    page.wait_for_function("!document.querySelector('.fv-loading').textContent")
    before=v.locator('img').get_attribute('src')
    v.locator('[data-level=white]').evaluate("e=>{e.value=170;e.dispatchEvent(new Event('input',{bubbles:true}))}")
    page.wait_for_function("before => document.querySelector('.fv-viewport img').src !== before && !document.querySelector('.fv-loading').textContent",arg=before)
    assert v.locator('#level-white-value').inner_text()=='170'
    for width,height in [(320,568),(360,640),(390,844),(844,390)]:
        page.set_viewport_size({'width':width,'height':height})
        for tab in ('filters','levels','transform'):
            v.locator(f'[data-fv-tab={tab}]').click()
            assert v.locator('.fv-viewport').bounding_box()['height']>=96
            assert v.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(width,height,tab)
    page.set_viewport_size({'width':390,'height':844})
    v.locator('[data-fv-tab=levels]').click();old=v.locator('.fv-viewport').bounding_box()['height']
    v.locator('[data-v=chrome]').click();assert not v.locator('.fv-edit-tools').is_visible()
    assert v.locator('.fv-viewport').bounding_box()['height']>old
    v.locator('[data-v=chrome]').click();assert v.locator('[data-level=white]').is_visible()
    v.locator('[data-v=actual]').click();zoom=v.locator('#fv-zoom').inner_text();assert zoom=='100%'
    v.locator('[data-fv-tab=filters]').click();assert v.locator('#fv-zoom').inner_text()==zoom
    v.locator('[data-v=close]').click();page.get_by_role('button',name='Lưu',exact=True).click()
    page.locator('.pages [data-action^="edit:"]').first.click();page.get_by_role('button',name='Xem lớn',exact=True).click()
    assert page.locator('[data-level=white]').input_value()=='170'
    assert not errors,errors
    print('PASS: mobile layout at 320/360/390 and landscape; tabs, Levels, refresh, hide/show, zoom and persisted draft')
    browser.close()
