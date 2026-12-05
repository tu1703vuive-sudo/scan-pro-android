"""Optional local quality probe, not a representative benchmark."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np, subprocess, unicodedata, json
root=Path(__file__).resolve().parents[1]
text='CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\nHợp đồng mua bán hàng hóa\nTổng số tiền: 15.000.000 đồng\nNgày 04 tháng 12 năm 2026'
def norm(s): return ' '.join(unicodedata.normalize('NFC',s).split())
def dist(a,b):
 r=list(range(len(b)+1))
 for i,x in enumerate(a,1):
  n=[i]
  for j,y in enumerate(b,1):n.append(min(r[j]+1,n[-1]+1,r[j-1]+(x!=y)))
  r=n
 return r[-1]
with TemporaryDirectory() as d:
 p=Path(d);im=Image.new('RGB',(1250,450),'white');ImageDraw.Draw(im).multiline_text((45,30),text,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',35),fill='black',spacing=16)
 a=np.array(im,dtype=float);im=Image.fromarray(np.uint8(a*np.linspace(.36,1,a.shape[1])[None,:,None])).convert('RGBA');im.save(p/'original.png');(p/'original.rgba').write_bytes(im.tobytes())
 js="import {preprocess} from './app/ocr-pro.js';import {readFileSync,writeFileSync} from 'node:fs';const p="+json.dumps(str(p)+'/')+";const im={data:new Uint8ClampedArray(readFileSync(p+'original.rgba')),w:1250,h:450};for(const m of ['gray','contrast','binary'])writeFileSync(p+m+'.rgba',preprocess(im,m).data);"
 subprocess.run(['node','--input-type=module','-e',js],cwd=root,check=True)
 for m in ['gray','contrast','binary']:Image.frombytes('RGBA',(1250,450),(p/(m+'.rgba')).read_bytes()).convert('RGB').save(p/(m+'.png'))
 for m in ['original','gray','contrast','binary']:
  b=norm(subprocess.check_output(['tesseract',str(p/(m+'.png')),'stdout','-l','vie','--psm','6'],stderr=subprocess.DEVNULL,text=True));print(m,round(dist(norm(text),b)/len(norm(text))*100,2),'% CER')
