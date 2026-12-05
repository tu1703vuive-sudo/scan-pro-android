// Stable database name per deployment path; additive migrations only.
const root=new URL('./',location.href).pathname;
const name='scan-pro:'+root;
let dbPromise;
export const uid=()=>crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
export function db(){return dbPromise??=new Promise((resolve,reject)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('documents'))d.createObjectStore('documents',{keyPath:'id'});if(!d.objectStoreNames.contains('pages')){const s=d.createObjectStore('pages',{keyPath:'id'});s.createIndex('docId','docId')}if(!d.objectStoreNames.contains('settings'))d.createObjectStore('settings',{keyPath:'key'});if(!d.objectStoreNames.contains('folders'))d.createObjectStore('folders',{keyPath:'id'})};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();resolve(r.result)};r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Đóng các tab Scan Pro khác rồi thử lại.'))})}
const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
export async function all(store){return req((await db()).transaction(store).objectStore(store).getAll())}
export async function get(store,key){return req((await db()).transaction(store).objectStore(store).get(key))}
export async function pagesFor(id){const rows=await req((await db()).transaction('pages').objectStore('pages').index('docId').getAll(id));return rows.sort((a,b)=>a.order-b.order)}
export async function write(stores,fn){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction(stores,'readwrite');t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error||Error('Lỗi ghi dữ liệu'));t.onabort=()=>reject(t.error||Error('Đã hủy ghi dữ liệu'));try{fn(Object.fromEntries(stores.map(s=>[s,t.objectStore(s)])))}catch(e){t.abort();reject(e)}})}
export const put=(store,value)=>write([store],s=>s[store].put(value));
export async function addPage(doc,page){await write(['documents','pages'],s=>{s.documents.put(doc);s.pages.put(page)})}
export async function deleteDoc(id){const p=await pagesFor(id);await write(['documents','pages'],s=>{p.forEach(x=>s.pages.delete(x.id));s.documents.delete(id)})}
export async function deletePage(doc,page,remaining){await write(['documents','pages'],s=>{s.pages.delete(page.id);remaining.forEach((p,i)=>s.pages.put({...p,order:i}));s.documents.put(doc)})}
export async function snapshot(){const d=await db();const t=d.transaction(['documents','pages','folders'],'readonly');return Object.fromEntries(await Promise.all(['documents','pages','folders'].map(async s=>[s,await req(t.objectStore(s).getAll())])))}
