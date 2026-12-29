import {pipeline,env} from './assets/transformers.min.js';
env.backends.onnx.wasm.wasmPaths=new URL('./assets/',import.meta.url).href;
env.backends.onnx.wasm.numThreads=1;
let generator;
self.onmessage=async({data})=>{
 try{
  if(!generator)generator=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{dtype:'q4',device:'wasm',progress_callback:p=>{if(p.status==='progress')postMessage({type:'progress',message:'Baixando modelo local · '+Math.round(p.progress||0)+'%'})}});
  postMessage({type:'progress',message:'Gerando ata neste dispositivo.'});
  let messages=[{role:'system',content:'Você resume reuniões comerciais em português brasileiro. Use somente fatos presentes. Indique quando dados não foram informados.'},{role:'user',content:'Produza um resumo executivo curto e uma lista de decisões, responsáveis e prazos mencionados desta transcrição:\n'+String(data.text).slice(0,6000)}];
  let out=await generator(messages,{max_new_tokens:240,do_sample:false,return_full_text:false});
  let result=out[0].generated_text;
  if(Array.isArray(result))result=result.at(-1).content;
  postMessage({type:'result',text:String(result)});
 }catch(e){postMessage({type:'error',message:'Não foi possível executar o modelo local: '+e.message})}
};
