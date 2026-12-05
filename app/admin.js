import {fold} from './ocr-data.js';
import {vietnameseAnomalies,vietnameseQuality} from './ocr-pro.js';
const trimmed=s=>String(s||'').trim();
// Match only header labels using a normalized copy. Never rewrite OCR text or numbers.
export function adminInfo(pages){
 const first=pages[0]?.ocr?.text||pages.find(p=>p.ocr?.text)?.ocr?.text||'';
 const head=first.split(/\r?\n/).map(trimmed).filter(Boolean).slice(0,24);
 const types=['QUYẾT ĐỊNH','NGHỊ ĐỊNH','THÔNG TƯ','THÔNG BÁO','CÔNG VĂN','BIÊN BẢN','TỜ TRÌNH','BÁO CÁO','KẾ HOẠCH','CHỈ THỊ','HỢP ĐỒNG'];
 const review={};let type='',number='',date='',agency='',subject='';
 const norm=l=>fold(l).replace(/\s+/g,' ').trim();
 for(const l of head){const n=norm(l);const t=types.find(t=>norm(t)===n.replace(/:$/,''));if(t){type=l;if(l!==t)review.type='Đối chiếu tiêu đề với bản gốc';break;}}
 for(const l of head.slice(0,16)){
  const m=l.match(/^\s*([^:：]{1,12})[:：]\s*([^\s,;]+(?:\s*\/\s*[^\s,;]+)?)/u);
  if(!m||!['so','s','s0'].includes(norm(m[1])))continue;
  if(!/\d/.test(m[2]))continue;
  number=m[2];if(!/^Số$/iu.test(m[1].trim()))review.number='Nhãn số hiệu bị lỗi OCR: '+m[1];break;
 }
 for(const l of head.slice(0,16)){
  const n=norm(l),m=n.match(/\bngay\s*[.,:]?\s*(\d{1,2})\s*thang\s*(\d{1,2})\s+nam\s*(\d{4})\b/);
  if(!m)continue;const [d,mo,y]=m.slice(1).map(Number),v=new Date(Date.UTC(y,mo-1,d));
  if(y<1900||y>2200||v.getUTCFullYear()!==y||v.getUTCMonth()!==mo-1||v.getUTCDate()!==d)continue;
  const exact=l.match(/ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/iu);
  date=exact?exact[0]:`${String(d).padStart(2,'0')}/${String(mo).padStart(2,'0')}/${y}`;
  if(!exact)review.date='Ngày suy ra từ các chữ số OCR: '+l;break;
 }
 const agencies=head.slice(0,12).filter(l=>/^(tong cuc|cuc|uy ban|bo|so|hoi dong|truong|van phong|ban|chi cuc)\s+\p{L}/u.test(norm(l))&&!/^so\s*:/u.test(norm(l)));
 // Prefer the actual issuing unit over its parent ministry, where both are present.
 const a=agencies.find(l=>/^(tong cuc|chi cuc|cuc)\s/u.test(norm(l)))||agencies[0];
 if(a){agency=a;review.agency='Đối chiếu tên cơ quan với bản gốc';}
 subject=head.find(l=>/^(v\s*\/\s*v|ve viec)\s*[:.]?\s+/u.test(norm(l)))||'';
 if(!type&&number&&subject&&/^v\s*\/\s*v\b/u.test(norm(subject))&&head.some(l=>/^kinh\s+g(?:ui|u|i)\s*:/u.test(norm(l)))){type='Công văn';review.type='Suy đoán từ số hiệu, V/v và Kính gửi; cần xác nhận';}
 return {type,number,date,agency,subject,review};
}
export function adminTitle(pages){const m=adminInfo(pages);return [m.type,m.number,m.subject].filter(Boolean).join(' – ').slice(0,150);}
export function readingOrder(lines){const ls=lines.filter(l=>l.text?.trim()&&l.box?.length===4).slice();return ls.sort((a,b)=>a.box[1]-b.box[1]||a.box[0]-b.box[0]);}
export function layoutRows(lines){const rows=[];for(const l of readingOrder(lines)){const center=(l.box[1]+l.box[3])/2,h=l.box[3]-l.box[1];const last=rows.at(-1);if(last&&Math.abs(center-last.center)<Math.max(.003,Math.min(h,last.height)*.5)){last.lines.push(l);}else rows.push({center,height:h,lines:[l]});}return rows.map(r=>r.lines.sort((a,b)=>a.box[0]-b.box[0]));}
export function qualityNote(o){if(!o?.text?.trim())return 'Không tìm thấy chữ';const n=o.text.trim().length,recognized=o.recognized,detected=o.detected;const warnings=[];if(n<45)warnings.push('Rất ít chữ; có thể bỏ sót nội dung');if(detected>0&&recognized/detected<.75)warnings.push(`Chỉ đọc ${recognized}/${detected} vùng chữ phát hiện`);if(['chatgpt','hybrid'].includes(o.model))warnings.push('AI nhập thủ công · chưa đo độ chính xác · vị trí chữ PDF ước tính');else if(o.confidence<80)warnings.push('Độ tin cậy thấp');if(o.lang!=='eng'&&vietnameseAnomalies(o.text).count)warnings.push('Có ký tự lạ, có thể sai chữ hoặc dấu tiếng Việt');if(o.lang!=='eng'&&vietnameseQuality(o.text).penalty>=2)warnings.push('Nghi ngờ thiếu dấu hoặc nguyên âm tiếng Việt; thử ảnh gốc / OCR lại');return warnings.join(' · ')||'Cần đối chiếu nội dung với bản gốc';}
export function paddleResult(result,lang,w,h,region=[0,0,1,1]){const clamp=x=>Math.max(0,Math.min(1,x));const lines=[];for(const item of result?.items||[]){if(typeof item.text!=='string'||!item.text.trim()||!Array.isArray(item.poly)||item.poly.length<4)continue;const xs=item.poly.map(p=>Number(p[0])/w),ys=item.poly.map(p=>Number(p[1])/h);if(![...xs,...ys].every(Number.isFinite))continue;const b=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)].map(clamp);if(b[2]<=b[0]||b[3]<=b[1])continue;lines.push({text:item.text,box:b.map((v,i)=>i%2?region[1]+v*(region[3]-region[1]):region[0]+v*(region[2]-region[0])),score:Math.max(0,Math.min(1,Number(item.score)||0))});}const ordered=layoutRows(lines).flat(),text=ordered.map(l=>l.text).join('\n');if(!text)throw Error('PaddleOCR không nhận diện được chữ');return {text,raw:text,lang,confidence:100*ordered.reduce((s,l)=>s+l.score,0)/ordered.length,lines:ordered.map(({text,box})=>({text,box})),model:'paddle',detected:Math.max(ordered.length,Number(result.metrics?.detectedBoxes)||0),recognized:ordered.length,updated:Date.now(),edited:false,attempts:1};}
