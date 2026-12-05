"""Optional real-browser smoke, requires npm run vendor:pdf and npm run build."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas
import fitz, zipfile
root=Path(__file__).resolve().parents[1]
assert (root/'dist/pdf-vendor/pdf-lib.min.js').exists(), 'Install vendor libraries, then rebuild.'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root/'dist')))
Thread(target=server.serve_forever,daemon=True).start()
with TemporaryDirectory() as tmp, sync_playwright() as p:
    tmp=Path(tmp); a=tmp/'A.pdf'; b=tmp/'B.pdf'
    for path, labels in [(a,['A1','A2']),(b,['B1'])]:
        c=canvas.Canvas(str(path),pagesize=(300,450))
        for label in labels:c.drawString(30,400,label);c.showPage()
        c.save()
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True);page.set_default_timeout(30000);page.goto(f'http://127.0.0.1:{server.server_port}/');page.get_by_role('button',name='Công cụ',exact=True).click()
    def start(tool,files):
        page.locator(f'[data-action="pdfkit:{tool}"]').click();page.locator('#pt-files').set_input_files([str(f) for f in files]);page.get_by_text('Đã đọc PDF.',exact=True).wait_for()
    def finish(name):
        page.locator('[data-do=run]').click();page.get_by_text('Đã tạo kết quả',exact=True).wait_for()
        with page.expect_download() as d:page.locator('[data-do=download]').click()
        path=tmp/name;d.value.save_as(path);page.locator('[data-do=close]').click();return path
    start('merge',[a,b]);merged=finish('merged.pdf');doc=fitz.open(merged);assert [x.get_text().strip() for x in doc]==['A1','A2','B1'];doc.close()
    start('split',[merged]);page.locator('#pt-range').fill('3, 1');out=finish('split.pdf');doc=fitz.open(out);assert [x.get_text().strip() for x in doc]==['B1','A1'];doc.close()
    start('organize',[merged]);page.locator('[data-do=down][data-i="0"]').click();page.locator('[data-do=turn][data-i="0"]').click();out=finish('organized.pdf');doc=fitz.open(out);assert doc[0].get_text().strip()=='A2' and doc[0].rotation==90;doc.close()
    start('rotate',[merged]);page.locator('#pt-range').fill('2');out=finish('rotated.pdf');doc=fitz.open(out);assert [x.rotation for x in doc]==[0,90,0];doc.close()
    start('compress',[merged]);out=finish('compressed.pdf');assert out.stat().st_size<=merged.stat().st_size;doc=fitz.open(out);assert doc.page_count==3;doc.close()
    start('images',[merged]);page.locator('#pt-kind').select_option('png');out=finish('images.zip');withzip=zipfile.ZipFile(out);assert len(withzip.namelist())==3 and all(withzip.read(n).startswith(b'\x89PNG') for n in withzip.namelist());withzip.close();browser.close()
server.shutdown()
print('PASS: real PDF toolkit browser smoke')
