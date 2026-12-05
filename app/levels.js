// Non-destructive, composite RGB Levels. Identity by default for older pages.
export const DEFAULT_LEVELS=Object.freeze({black:0,white:255,gamma:1,outBlack:0,outWhite:255});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d)=>typeof v==='number'&&Number.isFinite(v)?v:d;
export function normalizeLevels(v){const p=v&&typeof v==='object'?v:{};const black=clamp(Math.round(num(p.black,0)),0,254),white=clamp(Math.round(num(p.white,255)),black+1,255),outBlack=clamp(Math.round(num(p.outBlack,0)),0,255),outWhite=clamp(Math.round(num(p.outWhite,255)),outBlack,255);return {black,white,gamma:clamp(num(p.gamma,1),.1,3),outBlack,outWhite};}
export function levelsIdentity(v){const p=normalizeLevels(v);return Object.keys(DEFAULT_LEVELS).every(k=>p[k]===DEFAULT_LEVELS[k]);}
export function levelsLUT(v){const p=normalizeLevels(v),lut=new Uint8ClampedArray(256);for(let i=0;i<256;i++){const x=clamp((i-p.black)/(p.white-p.black),0,1);lut[i]=Math.round(p.outBlack+(p.outWhite-p.outBlack)*Math.pow(x,1/p.gamma));}return lut;}
// Write the same LUT into an existing preview buffer; never modify source pixels.
export function applyLevelsInto(source,target,v){if(source.length!==target.length)throw Error('Invalid Levels buffer');if(levelsIdentity(v)){target.set(source);return target;}const lut=levelsLUT(v);for(let i=0;i<source.length;i+=4){target[i]=lut[source[i]];target[i+1]=lut[source[i+1]];target[i+2]=lut[source[i+2]];target[i+3]=source[i+3];}return target;}
export function applyLevels(image,v){if(levelsIdentity(v))return image;const data=new Uint8ClampedArray(image.data.length);applyLevelsInto(image.data,data,v);return {...image,data};}
export function histogram(image){const bins=new Array(256).fill(0),data=image.data,stride=Math.max(1,Math.floor(data.length/4/200000))*4;for(let i=0;i<data.length;i+=stride){if(data[i+3]===0)continue;bins[data[i]]++;bins[data[i+1]]++;bins[data[i+2]]++;}return bins;}
export function autoLevels(bins){if(!Array.isArray(bins)||bins.length!==256)return {...DEFAULT_LEVELS};const sum=bins.reduce((a,b)=>a+b,0);if(!sum)return {...DEFAULT_LEVELS};const quantile=q=>{let n=0;for(let i=0;i<256;i++){n+=bins[i];if(n>=sum*q)return i;}return 255;};const black=quantile(.005),white=quantile(.995);return white-black<16?{...DEFAULT_LEVELS}:normalizeLevels({black,white,gamma:1,outBlack:0,outWhite:255});}
