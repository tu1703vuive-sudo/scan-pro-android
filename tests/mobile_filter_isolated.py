"""Exercise actual viewer and editor control code with mocked image rendering.
Does not test database, camera or full application startup. No network.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
root=Path(__file__).resolve().parents[1]
app=(root/'app/app.js').read_text(); viewer=(root/'app/image-viewer.js').read_text().split('\n',1)[1].replace('export function ','function ')
workflow=(root/'app/workflow.js').read_text().split('export function fitZoom',1)[1]; workflow=('function fitZoom'+workflow).replace('export function ','function ')
levels=(root/'app/levels.js').read_text().replace('export ','')
controls=app[app.index('const levelFields='):app.index('function paintLevels()')]
full=app[app.index('async function previewEditorFull()'):app.index('function updateHD()')]
image=base64.b64encode((root/'tests/sample.jpg').read_bytes()).decode()
setup='''const $=s=>document.querySelector(s), I=()=>'', filters={original:'Ảnh gốc',color:'Màu rõ',bw:'Đen trắng',gray:'Thang xám',shadow:'Khử bóng',sharp:'Làm nét'};
const original=new Blob([Uint8Array.from(atob('''+repr(image)+'''),c=>c.charCodeAt(0))],{type:'image/jpeg'});
const editor={original,levels:{...DEFAULT_LEVELS},filter:'color',rotation:0,hd:null,quad:[[0,0],[1,0],[1,1],[0,1]],order:0,id:'test'};
const saved={...editor,levels:{...editor.levels}};
const D={get:async()=>saved},validQuad=()=>true,toast=console.log,normalizeHD=x=>x,updateHD=()=>{},paintLevels=()=>{},previewEdit=()=>editViewerRefresh?.(),renderEdit=async(p)=>({blob:original});
'''
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);q=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);q.set_default_timeout(6000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
 q.set_content('<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+(root/'app/style.css').read_text()+'</style>')
 q.add_script_tag(content=levels+'\n'+workflow+'\n'+viewer+'\n'+setup+'\n'+controls+'\n'+full+'\nwindow.getDraft=()=>editor;window.openEditor=previewEditorFull;previewEditorFull();')
 v=q.locator('.fv-editor');v.wait_for();q.wait_for_function("document.querySelector('.fv-viewport img')?.naturalWidth > 0")
 assert v.locator('[data-fv-panel=filters]').is_visible()
 v.locator('[data-fv-filter=original]').click();v.locator('[data-fv-tab=levels]').click();v.locator('[data-fv-level=white]').click();assert v.locator('.level-field:visible').count()==1
 v.locator('[data-level=white]').evaluate("e=>{e.value=170;e.dispatchEvent(new Event('input',{bubbles:true}))}");assert v.locator('#level-white-value').inner_text()=='170';assert q.evaluate('getDraft().levels.white')==170
 v.locator('[data-fv-level=saturation]').click();assert v.locator('.level-field:visible').count()==1
 v.locator('[data-level=saturation]').evaluate("e=>{e.value=140;e.dispatchEvent(new Event('input',{bubbles:true}))}");assert v.locator('#level-saturation-value').inner_text()=='140%';assert q.evaluate('getDraft().levels.saturation')==140
 v.locator('[data-fv-level=white]').click()
 for w,h in [(320,568),(360,640),(390,844),(844,390)]:
  q.set_viewport_size({'width':w,'height':h})
  for tab in ('filters','levels','transform'):
   v.locator(f'[data-fv-tab={tab}]').click();assert v.locator('.fv-viewport').bounding_box()['height']>=96,(w,h,tab)
   assert v.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(w,h,tab)
   assert v.locator('.fv-controls').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(w,h,tab,'zoom overflow')
 q.set_viewport_size({'width':390,'height':844});v.locator('[data-fv-tab=levels]').click();old=v.locator('.fv-viewport').bounding_box()['height'];v.locator('[data-v=chrome]').click();assert v.locator('.fv-viewport').bounding_box()['height']>old;v.locator('[data-v=chrome]').click();assert v.locator('[data-level=white]').is_visible()
 v.locator('[data-v=actual]').click();assert v.locator('#fv-zoom').inner_text()=='100%';v.locator('[data-fv-tab=filters]').click();assert v.locator('#fv-zoom').inner_text()=='100%'
 v.locator('[data-fv-tab=transform]').click();v.locator('[data-fv-rotate]').click();assert q.evaluate('getDraft().rotation')==1
 v.locator('[data-v=close]').click();assert v.count()==0;q.evaluate('openEditor()');assert q.locator('[data-level=white]').input_value()=='170';assert q.locator('[data-level=saturation]').input_value()=='140';assert not errors,errors
 # A second session must discard only its own changes, including HD settings and pending batch.
 v.locator('[data-v=close]').click()
 q.evaluate("editor.hd={source:'offline',strength:0.5};editor.hdBatch={test:editor.hd,other:{source:'offline',strength:0.7}}")
 before=q.evaluate('JSON.stringify([editor.filter,editor.rotation,editor.levels,editor.hd,editor.hdBatch])')
 q.evaluate('openEditor()');v.locator('[data-fv-filter=gray]').click();v.locator('[data-fv-tab=levels]').click();v.locator('[data-fv-level=white]').click();v.locator('[data-level=white]').evaluate("e=>{e.value=110;e.dispatchEvent(new Event('input',{bubbles:true}))}");v.locator('[data-fv-level=saturation]').click();v.locator('[data-level=saturation]').evaluate("e=>{e.value=30;e.dispatchEvent(new Event('input',{bubbles:true}))}");v.locator('[data-fv-tab=transform]').click();v.locator('[data-fv-rotate]').click();v.locator('[data-v=chrome]').click();assert v.locator('[data-v=cancel]').is_visible();v.locator('[data-v=cancel]').click();assert v.count()==0;assert q.evaluate('JSON.stringify([editor.filter,editor.rotation,editor.levels,editor.hd,editor.hdBatch])')==before
 q.evaluate('openEditor()');v.locator('[data-fv-filter=bw]').click();v.locator('[data-v=close]').click();assert q.evaluate('editor.filter')=='bw';assert q.evaluate('editor.hd') is None
 q.evaluate('openEditor()');v.locator('[data-fv-filter=gray]').click();q.keyboard.press('Escape');assert v.count()==0;assert q.evaluate('editor.filter')=='bw'
 q.evaluate('openEditor()');v.locator('[data-fv-tab=transform]').click();v.locator('[data-fv-reset]').click();assert q.evaluate('editor.rotation')==0;v.locator('[data-v=cancel]').click();assert q.evaluate('editor.rotation')==1;assert q.evaluate('editor.filter')=='bw'
 q.evaluate("void openImageViewer({items:[{label:'Read only',variants:[{id:'original',label:'Ảnh gốc',blob:original}]}]})");assert q.locator('.full-viewer [data-v=cancel]').count()==0;q.locator('.full-viewer [data-v=close]').click();assert q.locator('.full-viewer').count()==0
 assert not errors,errors
 print('PASS: cancel restores draft, HD/batch, Levels, rotation; Done commits draft, Escape discards, read-only close unchanged')
 print('PASS: real viewer UI + mocked rendering at 320/360/390 and landscape; tabs, draft, zoom, hide/show and rotation')
 b.close()
