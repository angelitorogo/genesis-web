/// <reference lib="webworker" />
import {executeEnvironment398,resultTransfers398,type Job398} from './environment-parallel-398-core';
addEventListener('message',async ({data}:MessageEvent<{id:number;job:Job398}>)=>{
 try{const result=await executeEnvironment398(data.job);postMessage({id:data.id,result},resultTransfers398(result));}
 catch{postMessage({id:data.id,result:null});}
});
