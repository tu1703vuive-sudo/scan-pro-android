// Presentation-only preferences. No document or OCR data stored here.
export const DEFAULT_PINNED=['pdfkit:merge','pdfkit:compress','imgkit:hd','aikit:ocr'];
export const PIN_KEY='scan-pro:tool-pins:v1';
export const normalizeToolText=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim();
const aliases={'pdfkit:merge':'merge noi ghep','pdfkit:split':'split cat trang','pdfkit:compress':'compress reduce','pdfkit:images':'convert jpg png','imgkit:hd':'scan ai lam net trang nen','imgkit:compress':'compress resize','aikit:ocr':'chat gpt nhan dien chu','aikit:excel':'xlsx bang tinh','aikit:pdfword':'docx convert','backup:export':'backup','backup:import':'restore'};
export function catalog(pdf,image,ai){return [
 ['pdf','PDF',[['import:new','image','Ảnh sang PDF','Nhập nhiều ảnh và xuất PDF'],...pdf.map(([a,i,t,d])=>['pdfkit:'+a,i,t,d])]],
 ['image','Hình ảnh',image.map(([a,i,t,d])=>['imgkit:'+a,i,t,d])],
 ['scan','Scan & OCR',[['nav:scan','scan','Quét tài liệu','Chụp và chỉnh phối cảnh'],['ocr:hub','scan','OCR Pro','Nhận diện và tìm kiếm văn bản']]],
 ['ai','AI & văn bản',ai.map(([a,i,t,d])=>['aikit:'+a,i,t,d])],
 ['data','Dữ liệu',[['backup:export','download','Sao lưu ZIP','Tất cả tài liệu và ảnh gốc'],['backup:import','upload','Khôi phục ZIP','Nhập từ bản sao Scan Pro']]]];}
export function filterTools(sections,group='all',query=''){const terms=normalizeToolText(query).split(/\s+/).filter(Boolean);return sections.filter(([k])=>group==='all'||k===group).map(([k,n,items])=>[k,n,items.filter(([a,i,t,d])=>{const hay=normalizeToolText([n,t,d,aliases[a]||''].join(' '));return terms.every(term=>hay.includes(term));})]).filter(([, ,items])=>items.length);}
export function validPins(value,sections){const allowed=new Set(sections.flatMap(([, ,items])=>items.map(t=>t[0])));return [...new Set((Array.isArray(value)?value:DEFAULT_PINNED).filter(x=>allowed.has(x)))];}
export function loadPins(storage,sections){try{const raw=storage.getItem(PIN_KEY);return validPins(raw===null?DEFAULT_PINNED:JSON.parse(raw),sections);}catch{return validPins(DEFAULT_PINNED,sections);}}
export function togglePin(pins,id,sections){return validPins(pins.includes(id)?pins.filter(x=>x!==id):[...pins,id],sections);}
export function savePins(storage,pins){try{storage.setItem(PIN_KEY,JSON.stringify(pins));return true;}catch{return false;}}
export function activeNav(view,docId){return ['doc','editor','zones'].includes(view)||['ocr','hd'].includes(view)&&docId?'home':view==='ocr'||view==='hd'?'tools':view;}
