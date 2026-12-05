// APK-only bridge. Browser/PWA builds continue to use the existing export.
export async function saveAndroid(blob,name){
 const bridge=globalThis.ScanProAndroid;
 if(!bridge)throw Error('Android bridge unavailable');
 if(!bridge.begin(String(name),blob.type||'application/octet-stream',blob.size))throw Error('Không thể bắt đầu lưu (tối đa 300 MB hoặc đang lưu file khác).');
 try{
  for(let i=0;i<blob.size;i+=192*1024){
   const data=new Uint8Array(await blob.slice(i,i+192*1024).arrayBuffer());let binary='';
   for(let j=0;j<data.length;j+=8192)binary+=String.fromCharCode(...data.subarray(j,j+8192));
   if(!bridge.append(btoa(binary)))throw Error('Lỗi ghi tệp tạm.');
  }
  if(!bridge.finish())throw Error('Không hoàn tất được tệp.');
 }catch(e){bridge.abort();throw e;}
}
if(globalThis.ScanProAndroid){
 try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{globalThis.ScanProAndroid.copy(String(t));}}});}catch{}
}
