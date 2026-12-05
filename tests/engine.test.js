import test from 'node:test';import assert from 'node:assert/strict';import {detect,fullQuad,validQuad,warp,enhance,rotate,dragCorner,smoothQuad,fingerprintDistance,cameraQuality} from '../app/engine.js';import {crc32,zip,unzip,pdf,selectExportPages,exportStem,exportImageEntries} from '../app/export.js';
function fixture(w=200,h=240){let data=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=x>25&&x<175&&y>20&&y<220?235:45;if(x>45&&x<155&&y>40&&y<205&&y%14<2)v=20;data.set([v,v,v,255],(y*w+x)*4)}return {data,w,h}}
test('paper detection and corner ordering',()=>{const p=fixture(),r=detect(p.data,p.w,p.h);assert.ok(validQuad(r.quad));assert.ok(Math.abs(r.quad[0][0]-.13)<.03);assert.ok(Math.abs(r.quad[2][1]-.92)<.03)});
test('dark frame has no document',()=>{assert.equal(detect(new Uint8ClampedArray(100*100*4),100,100).quad,null)});
test('perspective, resize, rotation and invalid crop',()=>{const p=fixture(),q=fullQuad(),r=warp(p.data,p.w,p.h,q,100);assert.equal(r.h,100);assert.equal(r.w,83);const rr=rotate(r,1);assert.equal(rr.w,100);assert.equal(rr.h,83);assert.throws(()=>warp(p.data,p.w,p.h,[q[0],q[2],q[1],q[3]]))});
test('six filters preserve dimensions and alpha',()=>{for(const f of ['original','color','gray','bw','shadow','sharp']){const p=fixture(),r=enhance(p,f);assert.equal(r.data.length,200*240*4);assert.equal(r.data[3],255);if(f==='bw')assert.ok([0,255].includes(r.data[0]))}});
test('ZIP roundtrip, UTF8 and CRC corruption detection',async()=>{assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);const b=await zip([['manifest.json','{"a":1}'],['ảnh.jpg',new Uint8Array([1,2,3])]]),m=await unzip(b);assert.deepEqual([...m.get('ảnh.jpg')],[1,2,3]);const arr=new Uint8Array(await b.arrayBuffer());arr[44]^=1;await assert.rejects(unzip(new Blob([arr])))});
test('PDF structure with two pages',async()=>{const p={w:10,h:20,blob:new Blob([new Uint8Array([255,216,255,217])])},b=await pdf([p,p]);const s=await b.text();assert.ok(s.startsWith('%PDF-1.4'));assert.match(s,/\/Count 2/);assert.match(s,/startxref/);await assert.rejects(pdf([]))});

test('crop handle drag preserves grab offset and clamps to actual image',()=>{assert.deepEqual(dragCorner([0,0],0,0,240,320),[0,0]);assert.deepEqual(dragCorner([0,0],24,32,240,320),[.1,.1]);assert.deepEqual(dragCorner([1,1],50,50,240,320),[1,1]);assert.deepEqual(dragCorner([.5,.5],-200,200,240,320),[0,1]);assert.deepEqual(dragCorner([.5,.5],3,4,0,320),[.5,.5])});

const samplePages=Array.from({length:10},(_,i)=>({id:`p${i+1}`}));
test('export all, single and inclusive range preserve current page order',()=>{
  assert.deepEqual(selectExportPages(samplePages,{scope:'all'}).items.map(x=>x.number),[1,2,3,4,5,6,7,8,9,10]);
  assert.equal(selectExportPages(samplePages,{scope:'single',page:'5'}).items[0].page.id,'p5');
  assert.deepEqual(selectExportPages(samplePages,{scope:'range',from:'3',to:'7'}).items.map(x=>x.page.id),['p3','p4','p5','p6','p7']);
  assert.equal(selectExportPages(samplePages,{scope:'range',from:10,to:10}).items.length,1);
  assert.equal(selectExportPages([...samplePages].reverse(),{scope:'single',page:1}).items[0].page.id,'p10');
  assert.equal(selectExportPages([samplePages[0]],{scope:'all'}).items.length,1);
});
test('export rejects missing, decimal, reversed and out of bounds page selections',()=>{
  for(const page of ['',undefined,0,-1,1.5,11,'abc',Infinity])assert.throws(()=>selectExportPages(samplePages,{scope:'single',page}));
  for(const [from,to] of [[7,3],[0,3],[1,11],[1,''],[2.5,4]])assert.throws(()=>selectExportPages(samplePages,{scope:'range',from,to}));
  assert.throws(()=>selectExportPages([],{scope:'all'}));assert.throws(()=>selectExportPages(samplePages,{scope:'unknown'}));
});
test('partial exports keep original page numbers in PDF names and ZIP entries',async()=>{
  const selection=selectExportPages(samplePages,{scope:'range',from:3,to:5});
  assert.equal(exportStem('Hồ sơ',selection,10),'Hồ sơ-trang-3-5');
  assert.equal(exportStem('Hồ sơ',selectExportPages(samplePages,{scope:'single',page:5}),10),'Hồ sơ-trang-5');
  assert.equal(exportStem('Hồ sơ',selectExportPages(samplePages),10),'Hồ sơ');
  const results=selection.items.map(x=>({number:x.number,w:10,h:20,blob:new Blob([new Uint8Array([255,216,255,217])])}));
  assert.match(await (await pdf(results)).text(),/\/Count 3/);
  const entries=exportImageEntries('Hồ sơ',results,'png');assert.deepEqual(entries.map(x=>x[0]),['Hồ sơ-003.png','Hồ sơ-004.png','Hồ sơ-005.png']);
  const b=await zip([['manifest.json','{}'],...entries]);assert.deepEqual([... (await unzip(b)).keys()],['manifest.json','Hồ sơ-003.png','Hồ sơ-004.png','Hồ sơ-005.png']);
});

test('detects tilted paper, including dark paper against light background',()=>{
 const w=200,h=240,q=[[.19,.12],[.81,.23],[.72,.89],[.12,.78]];
 for(const inverted of [false,true]){
  const data=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=[x/(w-1),y/(h-1)],inside=q.every((a,i)=>{const b=q[(i+1)%4];return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>=0});
   let v=inside?225:55;if(inverted)v=255-v;data.set([v,v,v,255],(y*w+x)*4);
  }
  const r=detect(data,w,h);assert.ok(validQuad(r.quad),JSON.stringify(r));for(let i=0;i<4;i++)assert.ok(Math.hypot(r.quad[i][0]-q[i][0],r.quad[i][1]-q[i][1])<.035,JSON.stringify(r.quad));assert.ok(r.edgeCoverage>.8);
 }
});
test('flat bright image does not count as a document',()=>{const data=new Uint8ClampedArray(100*100*4).fill(255);assert.equal(detect(data,100,100).quad,null)});
test('quality checks require valid boundaries, adequate light and detail',()=>{
 const q=[[.1,.1],[.9,.1],[.9,.9],[.1,.9]],r={quad:q,confidence:.8,edgeCoverage:.9,brightness:160,sharpness:8};assert.equal(cameraQuality(r).ok,true);assert.equal(cameraQuality({...r,quad:null}).ok,false);assert.equal(cameraQuality({...r,quad:fullQuad()}).ok,false);assert.equal(cameraQuality({...r,brightness:40}).ok,false);assert.equal(cameraQuality({...r,sharpness:0}).ok,false);assert.equal(cameraQuality({...r,edgeCoverage:.2}).ok,false);
});
test('fingerprint similarity and smoothing discriminate changes and reduce jitter',()=>{
 const p=fixture(),a=detect(p.data,p.w,p.h);assert.equal(a.fingerprint.length,432);assert.equal(fingerprintDistance(a.fingerprint,a.fingerprint),0);assert.ok(fingerprintDistance(a.fingerprint,a.fingerprint.map(v=>255-v))>13);assert.equal(fingerprintDistance(null,a.fingerprint),Infinity);
 const q=a.quad,b=q.map(([x,y])=>[x+.01,y]);assert.ok(Math.abs(smoothQuad(q,b)[0][0]-q[0][0]-.0045)<1e-9);assert.deepEqual(smoothQuad(null,q),q);
});
test('shadow correction brightens paper but preserves dark ink and colored marks',()=>{
 const w=120,h=160,data=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=x<60?125:230;let rgb=[v,v,v];if(y>=50&&y<54)rgb=[15,15,15];if(y>=85&&y<100&&x>=15&&x<35)rgb=[145,30,30];data.set([...rgb,255],(y*w+x)*4)}const r=enhance({data,w,h},'shadow');const at=(x,y)=>Array.from(r.data.slice((y*w+x)*4,(y*w+x)*4+3));assert.ok(at(20,20)[0]>190);assert.ok(at(20,51)[0]<55);const red=at(22,90);assert.ok(red[0]-red[1]>90);assert.ok(at(100,20)[0]>220);
});
