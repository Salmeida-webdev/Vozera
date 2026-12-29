let paused=false;
let worker,stream,ctx,node,source,silent,buffer=[],size=0,total=0,pending=0,callbacks={},waiters=[],recorder,parts=[];
function getWorker(){
 if(worker)return worker;
 worker=new Worker(new URL('./speech-worker.js',import.meta.url),{type:'module'});
 worker.onmessage=({data})=>{
  if(data.type==='progress')callbacks.progress?.(data.message);
  if(data.type==='result'){pending=Math.max(0,pending-1);callbacks.result?.(data);if(!pending)waiters.splice(0).forEach(f=>f())}
  if(data.type==='error'){pending=Math.max(0,pending-1);callbacks.error?.(data.message);if(!pending)waiters.splice(0).forEach(f=>f())}
 };
 worker.onerror=()=>{pending=0;callbacks.error?.('Falha no processamento local.');waiters.splice(0).forEach(f=>f())};
 return worker;
}
function submit(samples,start){pending++;getWorker().postMessage({type:'transcribe',samples,start},[samples.buffer])}
function resample(input,rate){
 if(rate===16000)return input;
 let out=new Float32Array(Math.floor(input.length*16000/rate));
 for(let i=0;i<out.length;i++){let x=i*rate/16000,j=Math.floor(x),f=x-j;out[i]=(input[j]||0)*(1-f)+(input[j+1]||0)*f}return out;
}
function flush(){
 if(!size||!ctx)return;
 let all=new Float32Array(size),offset=0;for(let b of buffer){all.set(b,offset);offset+=b.length}
 submit(resample(all,ctx.sampleRate),total/ctx.sampleRate);total+=size;buffer=[];size=0;
}
export async function openVoice(cbs){
 callbacks=cbs;
 if(!navigator.mediaDevices?.getUserMedia)throw Error('Microfone indisponível neste navegador.');
 stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
 try{
  ctx=new AudioContext();source=ctx.createMediaStreamSource(stream);node=ctx.createScriptProcessor(4096,1,1);silent=ctx.createGain();silent.gain.value=0;
  buffer=[];total=0;size=0;parts=[];paused=false;
  if(window.MediaRecorder){recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};recorder.start()}
  node.onaudioprocess=e=>{if(paused)return;let a=new Float32Array(e.inputBuffer.getChannelData(0));buffer.push(a);size+=a.length;if(size>=ctx.sampleRate*8)flush()};
  source.connect(node);node.connect(silent);silent.connect(ctx.destination);await ctx.resume();
 }catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
}
export function pauseVoice(){
 if(!ctx||paused)return false;
 flush();paused=true;
 if(recorder?.state==='recording')recorder.pause();
 return true;
}
export function resumeVoice(){
 if(!ctx||!paused)return false;
 if(recorder?.state==='paused')recorder.resume();
 paused=false;return true;
}
export async function stopVoice(){
 flush();
 let blob=recorder&&recorder.state!=='inactive'?await new Promise(resolve=>{recorder.onstop=()=>resolve(new Blob(parts,{type:recorder.mimeType}));recorder.stop()}):null;
 if(node){node.disconnect();source.disconnect();silent.disconnect();node.onaudioprocess=null}
 stream?.getTracks().forEach(t=>t.stop());if(ctx)await ctx.close();
 node=source=silent=stream=ctx=recorder=null;paused=false;
 if(pending)await new Promise(r=>waiters.push(r));return blob;
}
export async function transcribeFile(file,cbs){
 callbacks=cbs;let c=new AudioContext();
 try{
  let decoded=await c.decodeAudioData(await file.arrayBuffer()),mono=decoded.getChannelData(0),samples=resample(mono,decoded.sampleRate);
  for(let i=0;i<samples.length;i+=16000*20)submit(samples.slice(i,i+16000*20),i/16000);
  if(pending)await new Promise(r=>waiters.push(r));
 }finally{await c.close()}
}
export function releaseVoice(){worker?.terminate();worker=null;pending=0;waiters.splice(0).forEach(f=>f())}
function database(){return new Promise((resolve,reject)=>{let r=indexedDB.open('vozera-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function localAudio(id,blob,remove=false){
 let db=await database();return new Promise((resolve,reject)=>{
  let tx=db.transaction('audio',blob||remove?'readwrite':'readonly'),store=tx.objectStore('audio'),r=remove?store.delete(id):blob?store.put(blob,id):store.get(id);
  tx.oncomplete=()=>{db.close();resolve(r.result)};tx.onerror=()=>{db.close();reject(tx.error)};
 });
}
