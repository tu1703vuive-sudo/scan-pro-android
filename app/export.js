import {saveAndroid} from './android-bridge.js';
import {textLines} from './ocr-data.js';
const enc=new TextEncoder(),dec=new TextDecoder();const bytes=s=>enc.encode(s);
const concat=chunks=>{const b=new Uint8Array(chunks.reduce((s,x)=>s+x.length,0));let o=0;for(const x of chunks){b.set(x,o);o+=x.length}return b};
// Type3 glyphs are intentionally empty: the original scan is the only visible content.
// ToUnicode maps each character to its exact Unicode code point, including Vietnamese.
const utf16hex=s=>Array.from({length:s.length},(_,i)=>s.charCodeAt(i).toString(16).padStart(4,'0')).join('').toUpperCase();
const hex=n=>n.toString(16).padStart(2,'0');
export async function pdf(pages,format='a4',searchable=false){
 if(!pages.length)throw Error('Chưa có trang tài liệu');
 let chunks=[],len=0,offset=[0];const push=x=>{if(typeof x==='string')x=bytes(x);chunks.push(x);len+=x.length};const obj=(id,content)=>{offset[id]=len;push(`${id} 0 obj\n`);for(const c of (Array.isArray(content)?content:[content]))push(c);push('\nendobj\n')};const streamObj=(id,s)=>obj(id,[`<< /Length ${bytes(s).length} >>\nstream\n`,s,'\nendstream']);
 const lines=pages.map(p=>searchable?textLines(p.ocr):[]),chars=[...new Set(lines.flatMap(ls=>ls.flatMap(l=>Array.from(l.text))))],groups=[],map=new Map();let next=3+pages.length*3;
 for(let i=0;i<chars.length;i+=240){const c=chars.slice(i,i+240),font=next++,unicode=next++,glyph=next++,index=groups.length;groups.push({c,font,unicode,glyph});c.forEach((ch,j)=>map.set(ch,{index,code:j+1}));}
 push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);
 for(let i=0;i<pages.length;i++){
 const p=pages[i],id=3+i*3;let W=595.28,H=841.89;if(format==='letter'){W=612;H=792}if(format==='original'){W=p.w*72/150;H=p.h*72/150}else if(p.w>p.h)[W,H]=[H,W];const pad=format==='original'?0:12,scale=Math.min((W-2*pad)/p.w,(H-2*pad)/p.h),w=p.w*scale,h=p.h*scale,x=(W-w)/2,y=(H-h)/2,f=n=>n.toFixed(3);
 let stream=`q\n${f(w)} 0 0 ${f(h)} ${f(x)} ${f(y)} cm\n/Im0 Do\nQ\n`;
 for(const l of lines[i]){const a=Array.from(l.text);if(!a.length)continue;const [x0,y0,x1,y1]=l.box,fs=Math.max(1,(y1-y0)*h*.85),advance=(x1-x0)*w/a.length,ts=Math.max(.01,advance/(fs*.6)*100);let pos=0;while(pos<a.length){const start=pos,g=map.get(a[pos]).index;let code='';while(pos<a.length&&map.get(a[pos]).index===g){code+=hex(map.get(a[pos]).code);pos++;}stream+=`BT /F${g} ${f(fs)} Tf 3 Tr ${f(ts)} Tz 1 0 0 1 ${f(x+x0*w+start*advance)} ${f(y+(1-y1)*h+(y1-y0)*h*.15)} Tm <${code}> Tj ET\n`;}}
 obj(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(W)} ${f(H)}] /Resources << /XObject << /Im0 ${id+1} 0 R >> ${groups.length?'/Font << '+groups.map((g,j)=>`/F${j} ${g.font} 0 R`).join(' ')+' >>':''} >> /Contents ${id+2} 0 R >>`);
 const img=new Uint8Array(await p.blob.arrayBuffer());obj(id+1,[`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`,img,'\nendstream']);streamObj(id+2,stream);
 }
 for(const g of groups){const names=g.c.map((_,i)=>'/g'+(i+1));obj(g.font,`<< /Type /Font /Subtype /Type3 /Name /OCR /FontBBox [0 0 600 1000] /FontMatrix [.001 0 0 .001 0 0] /CharProcs << ${names.map(n=>`${n} ${g.glyph} 0 R`).join(' ')} >> /Encoding << /Type /Encoding /Differences [1 ${names.join(' ')}] >> /FirstChar 1 /LastChar ${g.c.length} /Widths [${g.c.map(()=>600).join(' ')}] /Resources << >> /ToUnicode ${g.unicode} 0 R >>`);streamObj(g.glyph,'600 0 d0');let cmap='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /ScanOCR def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n';for(let j=0;j<g.c.length;j+=100){const block=g.c.slice(j,j+100);cmap+=`${block.length} beginbfchar\n`+block.map((ch,k)=>`<${hex(j+k+1)}> <${utf16hex(ch)}>`).join('\n')+'\nendbfchar\n';}cmap+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';streamObj(g.unicode,cmap);}
 const xref=len;push(`xref\n0 ${offset.length}\n0000000000 65535 f \n`);for(let i=1;i<offset.length;i++)push(`${String(offset[i]).padStart(10,'0')} 00000 n \n`);push(`trailer\n<< /Size ${offset.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);return new Blob(chunks,{type:'application/pdf'});
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0});
export function crc32(b){let c=0xffffffff;for(const v of b)c=crcTable[(c^v)&255]^(c>>>8);return (c^0xffffffff)>>>0}
const header=(n)=>{const b=new Uint8Array(n);return [b,new DataView(b.buffer)]};
export async function zip(entries){if(entries.length>65535)throw Error('Quá nhiều tệp ZIP');let local=[],central=[],offset=0;for(const [name,value] of entries){const n=bytes(name),b=value instanceof Blob?new Uint8Array(await value.arrayBuffer()):typeof value==='string'?bytes(value):value,c=crc32(b);if(offset+b.length>0xffffffff)throw Error('ZIP vượt giới hạn 4 GB');const [l,v]=header(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,c,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);local.push(l,n,b);const [h,d]=header(46);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,c,true);d.setUint32(20,b.length,true);d.setUint32(24,b.length,true);d.setUint16(28,n.length,true);d.setUint32(42,offset,true);central.push(h,n);offset+=30+n.length+b.length}const size=central.reduce((s,b)=>s+b.length,0),[end,e]=header(22);e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);return new Blob([...local,...central,end],{type:'application/zip'})}
// Backup ZIP v1: validate local entries, central directory and end record before restoring.
export async function unzip(blob){
 if(blob.size>500*1024*1024)throw Error('Bản sao lưu vượt 500 MB; chia nhỏ dữ liệu trước khi nhập.');
 const b=new Uint8Array(await blob.arrayBuffer()),d=new DataView(b.buffer),out=new Map(),entries=new Map();let o=0;
 const invalid=()=>Error('ZIP không hợp lệ hoặc chưa tải đầy đủ.');
 while(o+30<=b.length&&d.getUint32(o,true)===0x04034b50){
  const flags=d.getUint16(o+6,true),method=d.getUint16(o+8,true),crc=d.getUint32(o+14,true),size=d.getUint32(o+18,true),raw=d.getUint32(o+22,true),nl=d.getUint16(o+26,true),xl=d.getUint16(o+28,true),start=o+30+nl+xl,end=start+size;
  if(method!==0||(flags&9)||size!==raw||end>b.length||!nl)throw Error('Chỉ hỗ trợ ZIP sao lưu do Scan Pro tạo.');
  const name=dec.decode(b.subarray(o+30,o+30+nl)),data=b.subarray(start,end);
  if(out.has(name)||crc32(data)!==crc)throw Error('Bản sao lưu lỗi CRC hoặc trùng tệp.');
  out.set(name,data);entries.set(o,{name,flags,method,crc,size});o=end;
 }
 const centralStart=o,seen=new Set();
 while(o+46<=b.length&&d.getUint32(o,true)===0x02014b50){
  const flags=d.getUint16(o+8,true),method=d.getUint16(o+10,true),crc=d.getUint32(o+16,true),size=d.getUint32(o+20,true),raw=d.getUint32(o+24,true),nl=d.getUint16(o+28,true),xl=d.getUint16(o+30,true),cl=d.getUint16(o+32,true),disk=d.getUint16(o+34,true),offset=d.getUint32(o+42,true),end=o+46+nl+xl+cl,entry=entries.get(offset);
  if(end>b.length||!nl||disk!==0||!entry||seen.has(offset)||flags!==entry.flags||method!==entry.method||crc!==entry.crc||size!==entry.size||raw!==size||dec.decode(b.subarray(o+46,o+46+nl))!==entry.name)throw invalid();
  seen.add(offset);o=end;
 }
 if(o+22>b.length||d.getUint32(o,true)!==0x06054b50||d.getUint16(o+4,true)!==0||d.getUint16(o+6,true)!==0||d.getUint16(o+8,true)!==entries.size||d.getUint16(o+10,true)!==entries.size||d.getUint32(o+12,true)!==o-centralStart||d.getUint32(o+16,true)!==centralStart||o+22+d.getUint16(o+20,true)!==b.length||seen.size!==entries.size||!out.has('manifest.json'))throw invalid();
 return out;
}
export const safeName=s=>String(s).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').trim().slice(0,100)||'Scan';
export function download(blob,name){if(globalThis.ScanProAndroid){saveAndroid(blob,name).catch(e=>alert(e.message));return;}const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}

// Page numbers are one-based, in the current document order.
export function selectExportPages(pages,options={}){
  const n=pages.length,mode=options.scope??'all';
  if(!n)throw Error('Chưa có trang tài liệu.');
  const read=v=>{const x=Number(v);if(v==null||String(v).trim()===''||!Number.isSafeInteger(x)||x<1||x>n)throw Error(`Số trang phải là số nguyên từ 1 đến ${n}.`);return x};
  let start=1,end=n;
  if(mode==='single')start=end=read(options.page);
  else if(mode==='range'){start=read(options.from);end=read(options.to);if(start>end)throw Error('Trang bắt đầu phải nhỏ hơn hoặc bằng trang kết thúc.');}
  else if(mode!=='all')throw Error('Chế độ xuất không hợp lệ.');
  return {start,end,items:pages.slice(start-1,end).map((page,i)=>({page,number:start+i}))};
}
export function exportStem(title,selection,total){
  const name=safeName(title),{start,end}=selection;
  return start===1&&end===total?name:`${name}-trang-${start}${end===start?'':`-${end}`}`;
}
export function exportImageEntries(name,results,kind){
  return results.map(r=>[`${name}-${String(r.number).padStart(3,'0')}.${kind}`,r.blob]);
}
