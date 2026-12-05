import {run} from './processing.js';
self.onmessage=async e=>{const {id,kind,payload}=e.data;try{self.postMessage({id,result:await run(kind,payload)})}catch(err){self.postMessage({id,error:err.message||String(err)})}};
