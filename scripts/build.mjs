import {copyFileSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
mkdirSync('dist/assets',{recursive:true});
for(const file of ['transformers.min.js','ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm']){
 copyFileSync('node_modules/@huggingface/transformers/dist/'+file,'dist/assets/'+file);
}
await build({entryPoints:['dist/app.js'],outfile:'dist/app.bundle.js',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true});
const hash=createHash('sha256').update(readFileSync('dist/app.bundle.js')).digest('base64');
let html=readFileSync('scripts/index.template.html','utf8').replace('src="./app.bundle.js"','src="./app.bundle.js" integrity="sha256-'+hash+'" crossorigin="anonymous"');
writeFileSync('dist/index.html',html);
writeFileSync('dist/_headers',`/*
  Content-Security-Policy: default-src 'self'; script-src 'sha256-${hash}' 'strict-dynamic' 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' https://*.workers.dev https://huggingface.co https://*.huggingface.co https://*.hf.co; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: microphone=(self), camera=(), geolocation=()
/speech-worker.js
  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' https://huggingface.co https://*.huggingface.co https://*.hf.co; worker-src 'self' blob:
/summary-worker.js
  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' https://huggingface.co https://*.huggingface.co https://*.hf.co; worker-src 'self' blob:
`);
