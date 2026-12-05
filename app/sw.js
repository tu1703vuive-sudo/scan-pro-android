const PREFIX='scan-pro:'+self.registration.scope+':';const CACHE=PREFIX+'v1.9.16';const ASSETS=['./','./index.html','./android-bridge.js','./style.css','./app.js','./resource-center.js','./settings-center.js','./tools-home.js','./ai-toolkit.js','./ai-toolkit-ui.js','./image-toolkit.js','./image-toolkit-ui.js','./pdf-toolkit.js','./pdf-toolkit-ui.js','./workflow.js','./image-viewer.js','./engine.js','./levels.js','./processing.js','./worker.js','./db.js','./export.js','./ocr.js','./ocr-data.js','./ocr-pro.js','./admin.js','./paddle.js','./word.js','./zones.js','./zone-ui.js','./zone-geometry.js','./hybrid.js','./hybrid-ui.js','./direct-ai.js','./studio-ui.js','./studio-engine.js','./studio-vector.js','./vector-glyphs.js','./VECTOR-LICENSE.txt','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
// App shell updates independently of pinned PDF resources and document data.
const PDF_CACHE='scan-pro-pdf:'+self.registration.scope+':pdf-lib-1.17.1-pdfjs-4.10.38';
const PDF_ROOT=self.registration.scope+'pdf-vendor/';
const isPDFResource=url=>url.startsWith(PDF_ROOT);
const validResource=r=>r&&r.ok&&!/text\/html|application\/json/i.test(r.headers.get('content-type')||'');
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(ASSETS.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE){
  // Previous releases stored PDF libraries in the shell cache. Preserve them if available.
  try{const old=await caches.open(k),pdf=await caches.open(PDF_CACHE);
   for(const req of await old.keys())if(isPDFResource(req.url)&&!(await pdf.match(req))){const r=await old.match(req);if(validResource(r))await pdf.put(req,r);}
   await caches.delete(k);
  }catch(err){console.warn('Không thể chuyển cache cũ:',err);}
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.pathname==='/auth/callback'||u.pathname.startsWith('/api/'))return;
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  if(e.request.url.startsWith(self.registration.scope+'ocr-runtime/')){const r=await (await caches.open('scan-pro-ocr:'+self.registration.scope+':v1.6')).match(e.request.url);return r||new Response('OCR resource missing',{status:404});}
  if(isPDFResource(e.request.url)){
   const c=await caches.open(PDF_CACHE),cached=await c.match(e.request);if(validResource(cached))return cached;
   const r=await fetch(e.request);if(validResource(r)){try{await c.put(e.request,r.clone());}catch(err){console.warn('Không lưu được PDF cache:',err);}}return r;
  }
  const c=await caches.open(CACHE);
  if(e.request.mode==='navigate')return (await c.match('./index.html'))||fetch(e.request);
  return (await c.match(e.request))||fetch(e.request);
 })());
});
