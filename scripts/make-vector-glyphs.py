# Generate a limited set of PDF path commands for Vietnamese/Latin text.
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import json,sys
font=TTFont(sys.argv[1]); gs=font.getGlyphSet(); cmap=font.getBestCmap(); s=1000/font['head'].unitsPerEm
class Pen(BasePen):
 def __init__(self):super().__init__(gs);self.ops=[]
 def pt(self,p):return ' '.join(str(round(x*s,2)) for x in p)
 def _moveTo(self,p):self.ops.append(self.pt(p)+' m')
 def _lineTo(self,p):self.ops.append(self.pt(p)+' l')
 def _curveToOne(self,a,b,c):self.ops.append(' '.join(map(self.pt,[a,b,c]))+' c')
 def _closePath(self):self.ops.append('h')
 def _endPath(self):pass
out={}
for cp in sorted(set(range(32,256))|set(range(0x100,0x250))|set(range(0x1e00,0x1f00))|set(range(0x2000,0x2070))|{0x20ab,0x2212,0x2264,0x2265,0x2192}):
 if cp not in cmap:continue
 g=gs[cmap[cp]];pen=Pen();g.draw(pen);w=round(g.width*s,2);out[chr(cp)]=[w,'\n'.join(pen.ops)+ ('\nf' if pen.ops else '')]
open('app/vector-glyphs.js','w').write('// Derived PDF path data (Latin subset); see VECTOR-LICENSE.txt.\nexport const glyphs='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
