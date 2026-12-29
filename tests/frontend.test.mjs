import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import * as commercial from '../dist/commercial.js';
import {readFileSync,existsSync} from 'node:fs';
const source=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'');
function createUi(fail=false){
 const elements=new Map(), events={}, storage=new Map(), location={hash:'',pathname:'/',search:''};
 const element=key=>{if(!elements.has(key))elements.set(key,{innerHTML:'',textContent:'',style:{},disabled:false,querySelector:()=>null});return elements.get(key)};
 const document={querySelector:key=>key==='#sample-audio'?null:element(key),addEventListener:(k,v)=>events[k]=v,querySelectorAll:()=>[],getElementById:()=>null};
 const history={pushState:(_,__,url)=>{location.hash=url},replaceState:()=>{location.hash=''}};
 let role='gestor';
 const fetch=async(url,opts)=>{
  if(fail)throw Error('offline');
  let result={};
  if(url.endsWith('/session'))result={token:'test-token'};
  if(url.endsWith('/context')){role=JSON.parse(opts.body).role;result={role}}
  if(url.endsWith('/bootstrap'))result={rows:[],logs:[],role,company:'0',companies:['Empresa']};
  return {ok:true,json:async()=>result};
 };
 const ctx=vm.createContext({document,location,history,fetch,AbortSignal,console,Date,URL,setTimeout,clearTimeout,
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  ...commercial,stopReading(){},readPortuguese(){},pauseVoice(){},resumeVoice(){},
  window:{scrollTo(){},addEventListener(){}},icon:()=>'',workbook(){},csv(){},openVoice(){},stopVoice(){},transcribeFile(){},releaseVoice(){},localAudio(){}});
 vm.runInContext(source+'\nglobalThis.ui={login,enter,handleAction,state,render,showModal,closeModal};',ctx);
 return {ui:ctx.ui,element,events};
}
test('landing, cinco perfis e entrada em cada perfil',async()=>{
 const {ui,element}=createUi();
 assert.match(element('#app').innerHTML,/Inteligência para cada conversa/);
 ui.login();
 for(const role of ['admin','gestor','vendedor','analista','participante']){
  assert.match(element('#app').innerHTML,new RegExp('data-id="'+role+'"'));
  await ui.handleAction({dataset:{action:'pick-role',id:role}});
  element('#login-email').value=role+'@vozera.demo';element('#login-password').value='VozeraDemo@2026';await ui.enter();
  assert.equal(ui.state.inside,true);
  assert.equal(ui.state.role,role);
  assert.equal(ui.state.access,false);
  assert.doesNotMatch(element('#access-status').textContent,/Não foi possível/);
  assert.match(element('#app').innerHTML,/class="workspace"/);
  assert.match(element('#app').innerHTML,/Desenvolvido por LMX/);
  ui.state.inside=false;ui.login();
 }
});
test('falha de conexão libera tentativa e apresenta mensagem',async()=>{
 const {ui,element}=createUi(true);ui.login();element('#login-email').value='gestor@vozera.demo';element('#login-password').value='VozeraDemo@2026';await ui.enter();
 assert.equal(ui.state.inside,false);assert.equal(ui.state.connecting,false);
 assert.match(element('#access-status').textContent,/Não foi possível conectar/);
 assert.equal(element('[data-action="enter"]').disabled,false);
});
test('imagens da landing e seleção existem localmente',()=>{
 for(const name of ['brand-standard.png','hero.webp','coach.webp','proposal.webp','leadership.webp','studio.webp','meeting-0.webp','meeting-1.webp','meeting-3.webp'])
  assert.ok(existsSync(new URL('../dist/assets/'+name,import.meta.url)),name);
});

test('diálogos e navegação das abas',async()=>{
 const {ui,element}=createUi();ui.login();element('#login-email').value='gestor@vozera.demo';element('#login-password').value='VozeraDemo@2026';await ui.enter();
 ui.showModal('Editar','<p>Conteúdo</p>');assert.match(element('#overlay').innerHTML,/Conteúdo/);
 ui.closeModal();assert.equal(element('#overlay').innerHTML,'');
 for(const view of ['dashboard','central','agenda','contacts','opportunities','tasks','playbooks','objections','evaluations','training','quality','reports','settings']){
  ui.state.view=view;ui.render();assert.match(element('#app').innerHTML,/class="workspace"/,view);
 }
});
