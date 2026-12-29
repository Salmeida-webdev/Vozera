import {pipeline,env} from './assets/transformers.min.js';
env.backends.onnx.wasm.wasmPaths=new URL('./assets/',import.meta.url).href;
env.backends.onnx.wasm.numThreads=1;
let model,queue=Promise.resolve();
async function load(){
 if(!model)model=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{dtype:'q8',device:'wasm',progress_callback:p=>{if(p.status==='progress')self.postMessage({type:'progress',message:'Carregando modelo local · '+Math.round(p.progress||0)+'%'});}});
 return model;
}
self.onmessage=({data})=>{
 queue=queue.then(async()=>{
  if(data.type==='init'){await load();self.postMessage({type:'progress',message:'Modelo local pronto'});return}
  if(data.type==='transcribe'){
   let m=await load(),result=await m(data.samples,{language:'portuguese',task:'transcribe',return_timestamps:true});
   self.postMessage({type:'result',text:result.text||'',start:data.start, duration:data.samples.length/16000,chunks:result.chunks||[]});
  }
 }).catch(e=>{self.postMessage({type:'error',message:'Falha no reconhecimento local: '+e.message});});
};
