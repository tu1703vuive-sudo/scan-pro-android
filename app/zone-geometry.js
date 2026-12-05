// Coordinates stay normalized to the original rectified image, regardless of viewport zoom.
import {validBox} from './zones.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function dragZone(box,corner,dx,dy,width,height){
 if(!validBox(box)||!(width>0&&height>0)||![dx,dy].every(Number.isFinite))return box;
 const x=dx/width,y=dy/height,n=[...box];
 if(corner==null){const a=clamp(x,-box[0],1-box[2]),b=clamp(y,-box[1],1-box[3]);return [box[0]+a,box[1]+b,box[2]+a,box[3]+b].map(v=>clamp(v,0,1));}
 const c=Number(corner);if(![0,1,2,3].includes(c))return box;
 const xi=c===0||c===3?0:2,yi=c<2?1:3,minimum=.020001;
 n[xi]=clamp(box[xi]+x,xi===0?0:box[0]+minimum,xi===0?box[2]-minimum:1);
 n[yi]=clamp(box[yi]+y,yi===1?0:box[1]+minimum,yi===1?box[3]-minimum:1);
 return validBox(n)?n:box;
}
export function zoneFit(width,height,iw,ih,pad=26){return Math.max(1,Math.min(Math.max(1,width-2*pad),Math.max(1,height-2*pad)*iw/ih));}
export function zoneFocus(box,fit,width,height,ratio,pad=26){const availableW=Math.max(1,width-2*pad),availableH=Math.max(1,height-2*pad);return clamp(Math.min(availableW/(fit*(box[2]-box[0])),availableH/(fit*ratio*(box[3]-box[1])))*.86,1,4);}
export function zoneZoom(value){return clamp(Number.isFinite(value)?value:1,1,4);}
