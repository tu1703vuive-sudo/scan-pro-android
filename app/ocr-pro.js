// Pure OCR-only image processing and candidate selection. No document writes.
export const layouts={document:3,book:6,invoice:11,table:6,card:11,line:7,region:6};
export function planOCR(mode='smart',layout='document'){
 const psm=layouts[layout]??3;
 if(mode==='fast')return [{variant:'original',psm}];
 if(mode==='accurate')return [{variant:'original',psm},{variant:'gray',psm},{variant:'contrast',psm:psm===3?6:psm}];
 return [{variant:'original',psm},{variant:'gray',psm:psm===3?6:psm},{variant:'contrast',psm}];
}
export function regionBox(r){if(!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||r[0]<0||r[1]<0||r[2]>1||r[3]>1||r[2]-r[0]<.02||r[3]-r[1]<.02)throw Error('Vùng OCR không hợp lệ');return r;}
export function cropRegion(image,r){const {w,h,data}=image;const [l,t,rr,b]=regionBox(r);const x=Math.floor(l*w),y=Math.floor(t*h),right=Math.min(w,Math.ceil(rr*w)),bottom=Math.min(h,Math.ceil(b*h)),cw=right-x,ch=bottom-y;const out=new Uint8ClampedArray(cw*ch*4);for(let i=0;i<ch;i++)out.set(data.subarray(((y+i)*w+x)*4,((y+i)*w+right)*4),i*cw*4);return {w:cw,h:ch,data:out,region:[x/w,y/h,right/w,bottom/h]};}
export function remapBox(b,r=[0,0,1,1]){return [r[0]+b[0]*(r[2]-r[0]),r[1]+b[1]*(r[3]-r[1]),r[0]+b[2]*(r[2]-r[0]),r[1]+b[3]*(r[3]-r[1])];}
export function preprocess(image,variant='gray'){
 if(variant==='original')return image;
 const {w,h,data}=image,n=w*h,g=new Uint8Array(n),out=new Uint8ClampedArray(n*4);
 for(let i=0;i<n;i++)g[i]=Math.round(.299*data[4*i]+.587*data[4*i+1]+.114*data[4*i+2]);
 if(variant==='gray'){for(let i=0;i<n;i++){out[4*i]=out[4*i+1]=out[4*i+2]=g[i];out[4*i+3]=255;}return {w,h,data:out};}
 // Local background from bright percentile, interpolated between tile centers.
 const step=Math.max(16,Math.round(Math.min(w,h)/24)),gw=Math.ceil(w/step),gh=Math.ceil(h/step),bg=new Float32Array(gw*gh),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const bins=new Uint32Array(256);let count=0;for(let y=j*step;y<Math.min(h,(j+1)*step);y+=2)for(let x=i*step;x<Math.min(w,(i+1)*step);x+=2){bins[g[y*w+x]]++;count++;}let k=0,s=0;for(;k<255;k++){s+=bins[k];if(s>=count*.85)break;}bg[j*gw+i]=Math.max(45,k);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const fx=cl(x/step-.5,0,gw-1),fy=cl(y/step-.5,0,gh-1),ix=Math.floor(fx),iy=Math.floor(fy),a=fx-ix,b=fy-iy,jx=Math.min(gw-1,ix+1),jy=Math.min(gh-1,iy+1),base=(bg[iy*gw+ix]*(1-a)+bg[iy*gw+jx]*a)*(1-b)+(bg[jy*gw+ix]*(1-a)+bg[jy*gw+jx]*a)*b,i=y*w+x;let v=cl(g[i]*245/base,0,255);v=variant==='binary'?(v<180?0:255):cl((v-18)*1.12,0,255);out[4*i]=out[4*i+1]=out[4*i+2]=v;out[4*i+3]=255;}
 return {w,h,data:out};
}
// Vietnamese alphabet check is a warning/heuristic, not a spelling corrector.
const viLetters=new Set([...('abcdefghijklmnopqrstuvwxyzàáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ')]);
export function vietnameseAnomalies(text){const letters=[...String(text||'').normalize('NFC').toLowerCase()].filter(c=>/\p{L}/u.test(c));const count=letters.filter(c=>!viLetters.has(c)).length;return {count,ratio:count/Math.max(1,letters.length)};}
// A weak language-quality signal, not autocorrection. Short identifiers are not scored.
export function vietnameseQuality(text){
 const tokens=String(text||'').normalize('NFC').match(/\p{L}+/gu)||[];
 const words=tokens.filter(t=>t.length>1&&t!==t.toUpperCase());
 if(words.length<12)return {words:words.length,marked:0,vowelless:0,penalty:0};
 const marked=words.filter(t=>/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/iu.test(t)).length/words.length;
 const vowelless=words.filter(t=>!/[aeiouy]/i.test(t.normalize('NFD').replace(/\p{M}/gu,''))).length/words.length;
 return {words:words.length,marked,vowelless,penalty:Math.min(18,Math.max(0,.38-marked)*30+vowelless*55)};
}
// Only for the OCR copy of a signature region. Red ink is not transcribed as text.
export function suppressRedInk(image){const data=image.data.slice();for(let i=0;i<data.length;i+=4){const r=data[i],g=data[i+1],b=data[i+2];if(r>g+25&&r>b+20&&r>1.18*Math.max(g,b)){data[i]=data[i+1]=data[i+2]=255;}}return {...image,data};}
export function shouldStopSmart(o,layout,passIndex){if(!o||o.confidence<90||o.text.trim().length<30)return false;if(layout==='document'&&passIndex<1)return false;return o.lang==='eng'||(vietnameseAnomalies(o.text).count===0&&vietnameseQuality(o.text).penalty<2);}
export function candidateScore(o){const t=o?.text?.trim()||'',n=[...t].length;if(!n)return -100;const bad=(t.match(/[�\u0000-\u0008]/g)||[]).length;const strange=o.lang==='eng'?0:vietnameseAnomalies(t).ratio;return (Number(o.confidence)||0)-100*bad/n-Math.min(25,180*strange)+Math.min(10,Math.log2(n+1))-(o.lang==='eng'?0:vietnameseQuality(t).penalty);}
export function chooseCandidate(candidates){const nonempty=candidates.filter(o=>o?.text?.trim());if(!nonempty.length)return null;const max=Math.max(...nonempty.map(o=>o.text.trim().length));return [...nonempty].sort((a,b)=>(candidateScore(b)-25*(1-b.text.trim().length/max))-(candidateScore(a)-25*(1-a.text.trim().length/max)))[0];}
