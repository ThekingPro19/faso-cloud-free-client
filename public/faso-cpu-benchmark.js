let started=false;
self.onmessage=async(e)=>{
 if(e.data!=="start"||started)return;
 started=true;
 const start=performance.now(); let count=0;
 const input=new Uint8Array(32); const view=new DataView(input.buffer);
 while(performance.now()-start<29500){
  const slice=performance.now();
  while(performance.now()-slice<20 && performance.now()-start<29500){
   view.setUint32(0,count>>>0);
   await crypto.subtle.digest("SHA-256",input);
   count++;
  }
  self.postMessage({rate:count/Math.max((performance.now()-start)/1000,0.001)});
  await new Promise(resolve=>setTimeout(resolve,80));
 }
 self.postMessage({done:true});
};
