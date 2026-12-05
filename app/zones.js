import {normalizeLevels} from './levels.js';
import {cleanOCR,textLines} from './ocr-data.js';
import {remapBox} from './ocr-pro.js';
export const ZONE_DEFS=[['agency','Cơ quan + số hiệu',[.035,.025,.45,.175],'book'],['nation','Quốc hiệu + ngày tháng',[.45,.025,.98,.175],'book'],['subject','Tên loại + trích yếu',[.08,.175,.94,.28],'book'],['body','Nội dung',[.035,.28,.98,.78],'document'],['recipients','Nơi nhận',[.035,.78,.45,.98],'book'],['signature','Chức vụ, chữ ký, con dấu',[.45,.78,.98,.98],'book']];
const LETTER_DEFS=ZONE_DEFS.map(([id,t,b,l])=>[id,t,({agency:[.025,.075,.46,.176],nation:[.46,.075,.985,.176],subject:[.025,.176,.46,.235],body:[.025,.235,.985,.735],recipients:[.025,.735,.46,.96],signature:[.46,.735,.985,.96]})[id]||b,id==='body'?'book':l]);
export const defaultZones=(kind='first')=>(kind==='letter'?LETTER_DEFS:kind==='body'?[['body','Nội dung',[.025,.015,.975,.985],'document']]:kind==='last'?[['body','Nội dung',[.025,.015,.975,.72],'document'],...ZONE_DEFS.slice(4).map(([id,t,b,l])=>[id,t,[b[0],.72,b[2],b[3]],l])]:ZONE_DEFS).map(([id,title,box,layout])=>({id,title,box:[...box],layout,enabled:true,levels:normalizeLevels()}));
export function validBox(b){return Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]>=0&&b[1]>=0&&b[2]<=1&&b[3]<=1&&b[2]-b[0]>=.02&&b[3]-b[1]>=.02;}
export function sanitizeZones(zones){if(!Array.isArray(zones))return [];const seen=new Set();return zones.slice(0,20).flatMap(z=>{if(!z||!validBox(z.box)||typeof z.id!=='string'||!/^[a-z0-9-]{1,50}$/.test(z.id)||seen.has(z.id))return [];seen.add(z.id);return [{id:z.id,title:String(z.title||'Vùng chữ').slice(0,80),box:z.box.slice(),layout:['book','document','line','region'].includes(z.layout)?z.layout:'book',enabled:z.enabled!==false,levels:normalizeLevels(z.levels),...(z.result?{result:cleanOCR(z.result)}:{})}];});}
export function overlap(a,b){return Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));}
export function overlapWarnings(zones){const z=zones.filter(x=>x.enabled);return z.flatMap((a,i)=>z.slice(i+1).filter(b=>overlap(a.box,b.box)>.08*Math.min(overlap(a.box,a.box),overlap(b.box,b.box))).map(b=>`${a.title} / ${b.title}`));}
export function combineZones(zones,lang){const active=zones.filter(z=>z.enabled),good=active.filter(z=>z.result?.text?.trim());if(!good.length)throw Error('Chưa có kết quả OCR vùng');const lines=good.flatMap(z=>textLines(z.result).map(l=>({...l,box:remapBox(l.box,z.box)})));const text=good.map(z=>z.result.text.trim()).join('\n');return cleanOCR({text,raw:text,lang,lines,confidence:good.reduce((s,z)=>s+z.result.confidence,0)/good.length,updated:Date.now(),model:good.every(z=>z.result.model===good[0].result.model)?good[0].result.model:good.some(z=>z.result.model==='chatgpt')?'hybrid':undefined});}
// Fit three manually cropped, non-overlapping strips with uniform scale and no stretching.
export function stripPlacement(sizes,w=2480,h=3508){if(sizes.length!==3||sizes.some(s=>!(Number.isFinite(s.w)&&Number.isFinite(s.h)&&s.w>0&&s.h>0)))throw Error('Cần 3 ảnh hợp lệ');const ratio=sizes.reduce((n,s)=>n+s.h/s.w,0),width=Math.min(w,h/ratio),height=width*ratio;let y=(h-height)/2;return {ratio,coverage:Math.min(width/w,height/h),rects:sizes.map(s=>{const dh=width*s.h/s.w,r={x:(w-width)/2,y,w:width,h:dh};y+=dh;return r;})};}
export function snapZones(zones,image){ // conservative whitespace snapping only; user must review
 const {w,h,data}=image, row=new Float32Array(h);for(let y=0;y<h;y++){let dark=0,n=0;for(let x=Math.floor(w*.04);x<w*.97;x+=2){const i=(y*w+x)*4;dark+=(data[i]+data[i+1]+data[i+2])/3<150?1:0;n++;}row[y]=dark/Math.max(1,n);}
 const boundaries=new Map();for(const z of zones)for(const v of [z.box[1],z.box[3]])if(v>.1&&v<.9&&!boundaries.has(v)){let best=Math.round(v*h),score=Infinity;for(let y=Math.max(2,Math.round((v-.035)*h));y<Math.min(h-2,(v+.035)*h);y++){const s=(row[y-2]+row[y-1]+row[y]+row[y+1]+row[y+2])/5+Math.abs(y/h-v)*.45;if(s<score){score=s;best=y;}}boundaries.set(v,best/h);}
 return zones.map(z=>{const b=[z.box[0],boundaries.get(z.box[1])??z.box[1],z.box[2],boundaries.get(z.box[3])??z.box[3]];return {...z,box:validBox(b)?b:z.box,result:null};});
}

// Only explicitly selected, saved enabled regions opt into batch zone OCR.
export const usePageZones=page=>page?.ocrUseZones===true&&sanitizeZones(page.zones).some(z=>z.enabled);
export const pageOCRMethod=page=>usePageZones(page)?"zones":"full";
export const hasPageOCR=page=>typeof page?.ocr?.text==="string"&&!!page.ocr.text.trim();
