import {workbook,csv} from './export.js';
import {icon} from './icons.js';
import {openVoice,stopVoice,transcribeFile,releaseVoice,localAudio,pauseVoice,resumeVoice} from './voice.js';
import {evaluateSteps,pendingAdvice,detectCommand,nextDue,operationStats,defaultSteps} from './commercial.js';
import {readPortuguese,stopReading} from './pt-voice.js';
const API='https://vozera-api.treinador-jhonysmariani-941.workers.dev';
const app=document.querySelector('#app'),overlay=document.querySelector('#overlay');
const writable={
 admin:['contacts','opportunities','meetings','tasks','playbooks','objections','evaluations','suggestions','feedback','teams','users','settings'],
 gestor:['contacts','opportunities','meetings','tasks','playbooks','objections','evaluations','suggestions','feedback','teams'],
 vendedor:['contacts','opportunities','meetings','tasks','suggestions'],
 analista:['evaluations','feedback','suggestions'],participante:[]
};
const canWrite=k=>writable[state.role]?.includes(k);
const canTransfer=()=>['admin','gestor'].includes(state.role);
const roleNames={admin:'Administrador',gestor:'Gestor comercial',vendedor:'Vendedor',analista:'Analista de qualidade',participante:'Participante'};
const nav=[
 ['dashboard','Visão geral','grid'],['central','Central ao vivo','mic'],['agenda','Agenda','calendar'],['contacts','Contatos','users'],['opportunities','Oportunidades','layers'],['tasks','Tarefas','check'],['playbooks','Playbooks','book'],['objections','Objeções','message'],['evaluations','Avaliações','target'],['training','Treinamento','users'],['quality','Qualidade da IA','spark'],['reports','Relatórios','chart'],['settings','Configurações','settings']
];
const labels={contacts:'Contato',opportunities:'Oportunidade',meetings:'Reunião',tasks:'Tarefa',playbooks:'Playbook',objections:'Objeção',evaluations:'Avaliação',suggestions:'Sugestão',feedback:'Feedback',teams:'Equipe',users:'Usuário',settings:'Configurações'};
const stages=['Qualificação','Diagnóstico','Proposta','Negociação','Concluída'];
const topics=defaultSteps;
let state={token:(()=>{try{return localStorage.getItem('vozera-session')||''}catch{return ''}})(),rows:[],logs:[],role:'gestor',company:'0',companies:[],view:'dashboard',inside:false,search:'',filter:'Todos',period:'30',scope:'all',taskView:'cards',agendaView:'Mensal',meeting:null,selectedDay:new Date().toISOString().slice(0,10),month:new Date(new Date().getFullYear(),new Date().getMonth(),1),rolePick:'gestor',menu:false,live:null,voice:false,assistant:true};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rows=k=>state.rows.filter(r=>r.kind===k);
const rec=(k,id)=>rows(k).find(r=>r.id===id);
const name=(k,id)=>rec(k,id)?.data.name||'Sem vínculo';
const initials=s=>String(s||'V').split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase();
const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const dateFmt=s=>s?new Date(s.slice(0,10)+'T12:00:00').toLocaleDateString('pt-BR'):'Sem data';
const brand=(light=false)=>`<span class="brand ${light?'light':''}"><span class="brand-mark"><img src="./assets/brand-${light?'light':'standard'}.png" alt="" width="256" height="256"></span>Vozera</span>`;
const btn=(text,action,cls='primary',ico='',extra='')=>`<button type="button" class="btn ${cls}" data-action="${action}" ${extra}>${esc(text)}</button>`;
const tag=(t,cls='')=>`<span class="tag ${cls}">${esc(t)}</span>`;
const footer=()=>'<footer class="footer">Desenvolvido por LMX Soluções Digitais/Segundo Almeida · DEMO</footer>';
const wave=()=>`<div class="wave-bars" aria-hidden="true">${Array.from({length:42},(_,i)=>`<i style="height:${12+Math.abs(Math.sin(i*1.6)*Math.cos(i*.19))*58}px"></i>`).join('')}</div>`;
let toastTimer;
function toast(s){let el=document.querySelector('#toast');el.textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',4200)}
async function api(path,method='GET',body){
 let res;
 try{res=await fetch(API+path,{method,signal:AbortSignal.timeout(15000),headers:{...(state.token?{Authorization:'Bearer '+state.token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})})}catch{throw Error('Não foi possível conectar à API Cloudflare. Verifique a conexão.')}
 let data=await res.json().catch(()=>({error:'Resposta inválida'}));if(!res.ok)throw Error(data.error||'Falha na operação');return data;
}
async function bootstrap(){let b=await api('/bootstrap');Object.assign(state,{rows:b.rows,logs:b.logs,role:b.role,company:b.company,companies:b.companies,authenticated:!!b.authenticated,userId:b.userId||'v1'});}
const demoEmail=role=>role+'@vozera.demo';
const demoPassword='VozeraDemo@2026';
async function enter(){
 if(state.connecting)return;
 const email=document.querySelector('#login-email')?.value.trim().toLowerCase(),password=document.querySelector('#login-password')?.value||'';
 const status=document.querySelector('#access-status'),button=document.querySelector('[data-action="enter"]');
 if(!email||!password){if(status)status.textContent='Informe e-mail e senha.';return}
 state.connecting=true;if(button)button.disabled=true;if(status)status.textContent='Conectando…';
 try{
  let role=Object.keys(roleNames).find(k=>demoEmail(k)===email);
  let session;
  if(role&&password===demoPassword){
   if(state.token&&!state.authenticated){
    try{let current=await api('/bootstrap');if(!current.authenticated){await api('/context','POST',{role,company:state.company||'0'});session={token:state.token}}}catch{session=null}
   }
   if(!session){session=await api('/session','POST',{});state.token=session.token;await api('/context','POST',{role,company:'0'})}
  }else if(state.register){
   session=await api('/register','POST',{email,password,name:document.querySelector('#register-name')?.value,company:document.querySelector('#register-company')?.value});
  }else session=await api('/login','POST',{email,password});
  state.token=session.token;try{localStorage.setItem('vozera-session',state.token)}catch{}
  await bootstrap();
  state.inside=true;state.access=false;state.register=false;state.view=state.role==='participante'?'central':'dashboard';state.meeting=null;
  history.replaceState({},'',location.pathname+location.search);closeModal();render();window.scrollTo(0,0);
 }catch(e){if(status)status.textContent=e.message;if(button)button.disabled=false}
 finally{state.connecting=false}
}
function showModal(title,html,wide=false){
 overlay.innerHTML=`<div class="modal-back"><section class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button class="btn ghost" data-action="close" aria-label="Fechar">${icon('close')}</button></div>${html}</section></div>`;
 overlay.querySelector('button,input,select,textarea')?.focus();
}
function closeModal(){stopReading();overlay.innerHTML=''}
const roleDetails={
 admin:['Administração','Empresas, usuários e configurações do espaço.'],
 gestor:['Gestão comercial','Equipes, indicadores e acompanhamento de negociações.'],
 vendedor:['Vendas','Contatos, reuniões assistidas e próximos passos.'],
 analista:['Qualidade','Revisão de conversas, avaliações e feedback.'],
 participante:['Participante','Reuniões compartilhadas e resumos autorizados.']
};
function landing(){
 state.access=false;
 app.innerHTML=`<div class="marketing">
 <header class="site-header"><div class="site-header-inner">${brand()}<nav aria-label="Navegação principal">
 <button data-action="features">Recursos</button><button data-action="workflow">Como funciona</button><button data-action="scenarios">Cenários</button><button data-action="preview">Painel</button>
 ${btn('Acessar plataforma','login','primary','arrow')}</nav></div></header>
 <main>
 <section class="hero-v2"><div class="hero-v2-inner">
 <div class="hero-copy-v2"><div class="eyebrow">Inteligência comercial</div>
 <h1>Inteligência para cada conversa.</h1>
 <p>Reúna transcrição, orientação comercial e decisões em um único espaço de trabalho. Acompanhe a negociação enquanto ela acontece.</p>
 <div class="actions">${btn('Acessar plataforma','login','gold','arrow')}${btn('Conhecer recursos','features','outline-light','layers')}</div>
 <div class="hero-caption"><span class="accent-line"></span>Reuniões · Negociações · Qualidade</div></div>
 <figure class="hero-photo"><img src="./assets/hero.webp" alt="Profissionais em conversa comercial em uma sala de reuniões" fetchpriority="high" width="1600" height="900">
 <figcaption><span class="live-dot"></span> Central de assistência comercial</figcaption></figure>
 </div></section>
 <section class="proof-strip" aria-label="Recursos disponíveis"><div><strong>05</strong><span>Perfis de acesso</span></div><div><strong>06</strong><span>Cenários de conversa</span></div><div><strong>03</strong><span>Espaços empresariais</span></div><div><strong>Local</strong><span>Processamento de voz</span></div></section>
 <section class="editorial-section" id="features"><div class="section-kicker"><span></span> Plataforma</div>
 <div class="editorial-head"><h2>Da conversa ao próximo passo.</h2><p>Uma visão integrada para quem conduz negociações, acompanha equipes e revisa a qualidade do atendimento.</p></div>
 <div class="feature-photo-grid">
 ${[['coach','Central ao vivo','Acompanhe trechos, identifique objeções e consulte sugestões vinculadas à conversa.'],['proposal','Oportunidades conectadas','Organize contatos, etapas comerciais, propostas e retornos no mesmo fluxo.'],['leadership','Qualidade e treinamento','Revise atendimentos, registre feedbacks e acompanhe a evolução da equipe.']].map(([im,t,d],i)=>`<article class="feature-photo"><div class="photo-frame"><img src="./assets/${im}.webp" loading="lazy" decoding="async" alt="" width="900" height="600"></div><div class="feature-photo-body"><span class="section-index">0${i+1}</span><h3>${t}</h3><p>${d}</p></div></article>`).join('')}
 </div></section>
 <section class="workflow-section" id="workflow"><div class="workflow-inner"><div><div class="section-kicker light-kicker"><span></span> Fluxo de trabalho</div><h2>Uma conversa, quatro etapas.</h2><p>Do agendamento à revisão da ata, cada registro mantém o contexto da negociação.</p></div>
 <div class="workflow-steps">${[['Preparar','Selecione o contato, a oportunidade e o roteiro.'],['Acompanhar','Reproduza uma conversa ou autorize a captura de áudio.'],['Revisar','Confira trechos, objeções e recomendações.'],['Agir','Aprove a ata e confirme as tarefas de acompanhamento.']].map(([t,d],i)=>`<article><b>0${i+1}</b><div><h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div></div></section>
 <section class="editorial-section" id="scenarios"><div class="section-kicker"><span></span> Aplicações</div><div class="editorial-head"><h2>Cenários para explorar.</h2><p>Conheça as situações de atendimento disponíveis na central e acompanhe o registro de cada decisão.</p></div>
 <div class="scenario-grid">${[['meeting-0','Venda consultiva','Qualificação de necessidades e prazo de implantação.'],['meeting-1','Renovação de serviço','Comparação de propostas e tratamento de preço.'],['meeting-3','Atendimento técnico','Transferência de contexto para um especialista.']].map(([im,t,d])=>`<article class="scenario-card"><img src="./assets/${im}.webp" loading="lazy" decoding="async" alt="" width="900" height="600"><div><h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div></section>
 <section class="panel-showcase editorial-section" id="preview">
 <div class="section-kicker"><span></span> Espaço de trabalho</div>
 <div class="editorial-head"><h2>Explore a operação.</h2><p>Veja como cada área organiza as informações de uma negociação.</p></div>
 <div class="showcase-tabs" role="group" aria-label="Áreas do painel">${[['central','Central'],['pipeline','Oportunidades'],['quality','Qualidade']].map(([k,n])=>`<button data-action="preview-tab" data-id="${k}" aria-pressed="${(state.previewTab||'central')===k}">${n}</button>`).join('')}</div>
 <div id="showcase-content">${showcaseContent()}</div></section>
 <section class="faq-section editorial-section"><div class="section-kicker"><span></span> Perguntas frequentes</div><div class="editorial-head"><h2>Antes de começar.</h2></div>
 <div class="faq-grid">${[['Como acessar?','Escolha um perfil e entre no espaço de trabalho. Cada perfil apresenta uma visão da operação.'],['Como funciona a transcrição?','Abra uma reunião com áudio ou importe um arquivo autorizado. O processamento de voz ocorre no dispositivo.'],['Como acompanho uma negociação?','Em Oportunidades, consulte as etapas, valores e responsáveis. Atualize a etapa pelo cartão.'],['As recomendações podem ser revisadas?','Na central, consulte o trecho relacionado e registre se a recomendação foi aceita ou descartada.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="profile-section" id="perfis"><div class="editorial-head"><div><div class="section-kicker"><span></span> Acesso</div><h2>Escolha seu perfil.</h2></div><p>Entre no espaço de trabalho com a visão adequada à sua atividade.</p></div>
 <div class="profile-tiles">${Object.entries(roleNames).map(([k,v],i)=>`<button class="profile-tile" data-action="pick-role" data-id="${k}"><span>0${i+1}</span><strong>${v}</strong><small>${roleDetails[k][1]}</small><b aria-hidden="true">↗</b></button>`).join('')}</div></section>
 </main>${footer()}</div>`;
}
function showcaseContent(){
 let tabs={
 central:{title:'Central de reuniões',sub:'Transcrição e recomendações no contexto da conversa.',items:[['Transcrição','Trechos com horário e participante'],['Roteiro','Critérios abordados e pendentes'],['Recomendações','Revisão das sugestões']]},
 pipeline:{title:'Oportunidades',sub:'Acompanhe as negociações por etapa.',items:[['Qualificação','Necessidades e contato'],['Proposta','Valor e previsão'],['Negociação','Próximo passo e responsável']]},
 quality:{title:'Qualidade comercial',sub:'Revise recomendações e acompanhe feedbacks.',items:[['Avaliações','Pontuação por critério'],['Feedback','Revisão vinculada à reunião'],['Histórico','Decisões registradas']]}
 };
 let t=tabs[state.previewTab]||tabs.central;
 return `<div class="showcase-window"><div class="showcase-rail"><img src="./assets/brand-light.png" alt="" width="38" height="38"><span>Vozera</span></div><div class="showcase-body"><div class="eyebrow">Workspace</div><h3>${t.title}</h3><p>${t.sub}</p><div class="showcase-items">${t.items.map(([a,b])=>`<article><strong>${a}</strong><span>${b}</span></article>`).join('')}</div>${btn('Acessar plataforma','login','primary','arrow')}</div></div>`;
}
function login(role){
 state.rolePick=role&&roleNames[role]?role:(state.role||'gestor');
 state.access=true;state.register=false;
 if(location.hash!=='#acesso')history.pushState({access:true},'', '#acesso');
 accessPage();window.scrollTo(0,0);
}
function accessPage(){
 let selected=state.rolePick;
 app.innerHTML=`<div class="access-layout">
 <header class="site-header"><div class="site-header-inner">${brand()}<button class="btn secondary" data-action="leave-access">Voltar</button></div></header>
 <main class="access-main">
 <section class="access-intro"><div class="eyebrow">Vozera · Área de acesso</div><h1>Seu espaço de trabalho.</h1><p>Reuniões, negociações e qualidade comercial.</p>
 <div class="access-art"><img src="./assets/studio.webp" alt="" width="1000" height="667"></div></section>
 <section class="access-form"><div class="section-kicker"><span></span> Acesso à plataforma</div><h2>Escolha seu perfil</h2>
 <div class="access-roles" role="group" aria-label="Perfis de acesso">${Object.entries(roleNames).map(([k,v],i)=>`<button type="button" class="access-role ${selected===k?'selected':''}" data-action="pick-role" data-id="${k}" aria-pressed="${selected===k}"><span class="role-number">0${i+1}</span><strong>${v}</strong><i aria-hidden="true"></i></button>`).join('')}</div>
 <label class="compact-role">Perfil de acesso<select id="compact-role" class="field">${Object.entries(roleNames).map(([k,v])=>`<option value="${k}" ${k===selected?'selected':''}>${v}</option>`).join('')}</select></label>
 <p class="role-description">Selecione um perfil para preencher as credenciais de demonstração.</p>
 <div class="login-fields">
 <label class="form-label">E-mail<input class="field" id="login-email" type="email" autocomplete="username" value="${state.register?'':esc(demoEmail(selected))}"></label>
 <label class="form-label">Senha<input class="field" id="login-password" type="password" autocomplete="${state.register?'new-password':'current-password'}" value="${state.register?'':demoPassword}"></label>
 ${state.register?'<label class="form-label">Seu nome<input class="field" id="register-name" autocomplete="name" required></label><label class="form-label">Nome da empresa<input class="field" id="register-company" required></label><p class="muted small">Use uma senha de pelo menos 12 caracteres.</p>':''}
 </div>
 <div class="access-submit"><button class="btn primary" type="button" data-action="enter">${state.register?'Criar espaço':'Entrar na plataforma'} ${icon('arrow',18)}</button></div>
 <button class="btn secondary" type="button" data-action="toggle-register">${state.register?'Voltar ao login':'Criar espaço empresarial'}</button>
 <p id="access-status" class="access-status" role="status" aria-live="polite"></p></section></main>${footer()}</div>`;
}
function leaveAccess(){
 state.access=false;history.replaceState({},'',location.pathname+location.search);
 if(state.inside)render();else landing();
 window.scrollTo(0,0);
}
function shell(content){
 let current=nav.find(n=>n[0]===state.view)?.[1]||'Central ao vivo';
 app.innerHTML=`<div class="workspace"><div class="scrim ${state.menu?'open':''}" data-action="menu"></div><aside class="sidebar ${state.menu?'open':''}">${brand(true)}<div class="side-label">Workspace</div><nav class="side-nav">${nav.filter(([k])=>state.role!=='participante'||['central','agenda'].includes(k)).map(([k,t,i])=>`<button class="side-link ${state.view===k?'active':''}" data-action="nav" data-id="${k}">${icon(i,19)}${t}</button>`).join('')}</nav><div class="side-bottom">Vozera · Espaço comercial</div></aside>
 <main class="main"><header class="topbar"><div class="actions"><button class="mobile-menu" data-action="menu" aria-label="Abrir navegação">${icon('menu')}</button><strong>${esc(current)}</strong></div><div class="actions"><select class="field" id="company-select" aria-label="Empresa" ${state.authenticated&&state.role!=="admin"?"disabled":""}>${state.companies.map((c,i)=>c===null?'':`<option value="${i}" ${String(i)===state.company?'selected':''}>${esc(c)}</option>`).join('')}</select><button class="btn secondary" data-action="${state.authenticated?'exit':'login'}" aria-label="${state.authenticated?'Encerrar sessão':'Alterar perfil'}">${icon('users',17)} <span class="role-label">${esc(roleNames[state.role])}</span></button><button class="btn ghost" data-action="exit" aria-label="Sair">${icon('logout',18)}</button></div></header>
 <div class="content">${content}</div>${footer()}</main></div>`;
}
const head=(title,desc,actions='')=>`<div class="page-head"><div><div class="eyebrow">Vozera / Workspace</div><h1 class="page-title">${esc(title)}</h1><p>${esc(desc)}</p></div><div class="actions">${actions}</div></div>`;
function metric(label,value,ic,sub){
 return `<article class="card metric"><div class="metric-top"><span class="metric-index">${esc(sub)}</span><span class="metric-marker" aria-hidden="true"></span></div><div class="metric-value">${esc(value)}</div><div class="metric-name">${esc(label)}</div></article>`;
}
function chart(meetings){
 let days=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);return d.toISOString().slice(0,10)});
 let counts=days.map(d=>meetings.filter(r=>r.data.date===d).length),max=Math.max(3,...counts);
 let pts=counts.map((n,i)=>[35+i*70,150-n/max*118]);
 let line=pts.map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join(' ');
 return `<svg class="chart" viewBox="0 0 500 178" role="img" aria-label="Reuniões nos últimos sete dias"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#b88fc1" stop-opacity=".55"/><stop offset="1" stop-color="#dccde3" stop-opacity=".05"/></linearGradient></defs>
 ${[32,71,110,150].map(y=>`<path d="M20 ${y}H480" stroke="#e6dce5" stroke-dasharray="4 4"/>`).join('')}<path d="${line} L455 150 L35 150Z" fill="url(#area)"/><path d="${line}" fill="none" stroke="#542c55" stroke-width="3" stroke-linejoin="round"/>
 ${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#e8a23b" stroke="#542c55" stroke-width="1.5"><title>${dateFmt(days[i])} · ${counts[i]} reuniões</title></circle><text x="${x}" y="172" font-size="11" fill="#716775" text-anchor="middle">${days[i].slice(-2)}/${days[i].slice(5,7)}</text>`).join('')}</svg>`;
}
function dashboard(){
 let matches=r=>{
  if(state.scope==='all')return true;
  let [type,val]=state.scope.split(':');
  if(type==='seller')return r.data.owner===val;
  if(type==='team')return rec('users',r.data.owner)?.data.team===val;
  if(type==='channel')return r.data.type===val;
  if(type==='product')return rec('meetings',r.data.meeting)?.data.playbook===val||r.data.playbook===val;
  return true;
 };
 let ms=rows('meetings').filter(matches),op=rows('opportunities').filter(matches),ts=rows('tasks').filter(matches),cut=new Date();cut.setDate(cut.getDate()-Number(state.period));
 let recent=ms.filter(r=>r.data.date>=cut.toISOString().slice(0,10));
 let completed=op.filter(r=>r.data.stage==='Concluída').length;
 let stats=operationStats(recent,op,ts,rows('suggestions').filter(matches));
 let topObjections=Object.entries(stats.objections).sort((a,b)=>b[1]-a[1]).slice(0,4);
 let avg=stats.average===null?'Sem duração':Math.floor(stats.average/60)+' min '+stats.average%60+' s';
 return head('Visão geral','Acompanhe o pulso da operação comercial.',`<select id="period" class="field" aria-label="Período"><option value="7" ${state.period==='7'?'selected':''}>7 dias</option><option value="30" ${state.period==='30'?'selected':''}>30 dias</option><option value="90" ${state.period==='90'?'selected':''}>90 dias</option></select>${btn('Abrir central','nav','primary','mic','data-id="central"')}`)+
 `<div class="toolbar"><label class="form-label">Recorte da operação<select id="scope" class="field"><option value="all">Toda a operação</option>${scopeOptions()}</select></label></div>
 <section class="workspace-feature"><div class="workspace-feature-copy"><div class="eyebrow">Central de assistência</div><h2>Central de reuniões</h2><p>Abra a central para acompanhar transcrições e orientações comerciais.</p><div class="actions">${btn('Acessar central','nav','gold','arrow','data-id="central"')}</div></div><div class="workspace-feature-photo"><img src="./assets/studio.webp" alt="" width="1000" height="667"></div></section>
 <div class="metrics">${metric('Reuniões no período',recent.length,'calendar','Período')}${metric('Valor em negociação',money(op.filter(r=>r.data.stage!=='Concluída').reduce((a,r)=>a+Number(r.data.value||0),0)),'layers','Pipeline')}${metric('Conversão',op.length?Math.round(completed/op.length*100)+'%':'0%','target','Oportunidades')}${metric('Tarefas abertas',ts.filter(r=>r.data.status!=='Concluída').length,'check','Equipe')}</div>
 <section class="panel" style="margin-bottom:20px"><div class="panel-head"><h2>Indicadores da operação</h2></div><div class="metrics">
 ${metric('Reuniões agendadas',stats.scheduled,'calendar','Agenda')}${metric('Ligações concluídas',stats.calls,'phone','Ligações')}${metric('Duração média',avg,'clock','Conversas')}${metric('Follow-ups atrasados',stats.overdue,'check','Tarefas')}</div>
 <p class="muted small">Duração calculada pelos horários dos trechos disponíveis.</p>
 <div class="status-line" style="margin-top:12px">${tag('Sugestões aceitas: '+stats.accepted,'good')}${tag('Descartadas: '+stats.discarded,'neutral')}</div>
 <h3 style="margin-top:16px">Objeções frequentes</h3>${topObjections.map(([t,n])=>`<div class="report-bar"><span>${esc(t)}</span><div class="progress"><i style="width:${n/Math.max(1,...topObjections.map(x=>x[1]))*100}%"></i></div><strong>${n}</strong></div>`).join('')||empty()}</section>
 <div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><div class="eyebrow">Atividade</div><h2>Conversas por dia</h2></div>${tag('7 dias')}</div>${chart(ms)}</section>
 <section class="panel wave-panel"><div class="eyebrow">Copiloto comercial</div><h2 style="margin-top:8px">Central de assistência</h2>${wave()}<p class="muted small">Abra uma conversa para acompanhar o roteiro, a transcrição e as recomendações.</p><div class="actions" style="margin-top:14px">${btn('Iniciar sessão','nav','gold','play','data-id="central"')}</div></section></div>
 <div class="dashboard-grid"><section class="panel"><div class="panel-head"><h2>Conversas recentes</h2>${btn('Ver central','nav','ghost','arrow','data-id="central"')}</div>${ms.filter(r=>r.data.status==='Concluída').slice(0,4).map(r=>listMeeting(r)).join('')||empty()}</section>
 <section class="panel"><div class="panel-head"><h2>Próximas ações</h2></div>${ts.filter(r=>r.data.status!=='Concluída').slice(0,4).map(r=>`<div class="list-item"><span class="list-date" aria-hidden="true">${esc((r.data.due||'').slice(-2)||'—')}</span><div class="grow"><strong>${esc(r.data.name)}</strong><span class="muted small">${dateFmt(r.data.due)}</span></div></div>`).join('')||empty()}</section></div>`;
}
function empty(){return '<div class="empty">Nenhum registro encontrado.</div>'}
function listMeeting(r){
 let d=r.data;
 return `<div class="list-item meeting-row"><span class="list-date" aria-hidden="true">${esc((d.date||'').slice(-2)||'—')}</span><div class="grow"><strong>${esc(d.name)}</strong><span class="muted small">${dateFmt(d.date)} · ${esc(d.type)}</span></div>${btn('Abrir','meeting','ghost','',`data-id="${esc(r.id)}"`)}</div>`;
}
function toolbar(placeholder='Buscar registros',filters=[]){
 return `<div class="toolbar"><label class="searchbox">${icon('search',18)}<input id="search" placeholder="${esc(placeholder)}" value="${esc(state.search)}" aria-label="${esc(placeholder)}"></label>${filters.length?`<select class="field" id="filter" aria-label="Filtrar"><option>Todos</option>${filters.map(f=>`<option ${state.filter===f?'selected':''}>${esc(f)}</option>`).join('')}</select>`:''}</div>`;
}
function filtered(k,field='status'){return rows(k).filter(r=>JSON.stringify(r.data).toLocaleLowerCase('pt-BR').includes(state.search.toLocaleLowerCase('pt-BR'))&&(state.filter==='Todos'||r.data[field]===state.filter))}
const meetingPhotos=['meeting-0','meeting-1','meeting-2','meeting-3','meeting-4','meeting-5','training-listening','training-proposal','training-feedback','coach','proposal','leadership'];
function meetingPhoto(r,i=0){
 let n=/^m(\d+)$/.exec(r.id);return meetingPhotos[n?Number(n[1])%meetingPhotos.length:(i%meetingPhotos.length)];
}
function central(){
 if(state.meeting)return meetingView();
 let ms=filtered('meetings');
 return head('Central ao vivo','Acompanhe reuniões, transcrições e recomendações comerciais.',!canWrite('meetings')?'':btn('Nova reunião','new','primary','plus','data-kind="meetings"')+btn('Microfone','live','secondary','mic')+btn('Simular ligação','call-setup','secondary'))+
 toolbar('Buscar reuniões',['Concluída','Agendada','Em andamento'])+
 `<div class="cards media-grid">${ms.map((r,i)=>`<article class="card media-card"><div class="media-photo"><img src="./assets/${meetingPhoto(r,i)}.webp" loading="lazy" decoding="async" width="900" height="600" alt=""></div>
 <div class="media-body"><div class="card-meta">${statusTag(r.data.status)}</div>
 <h3>${esc(r.data.name)}</h3><p class="muted small">${dateFmt(r.data.date)} · ${esc(r.data.type||'Reunião')}</p>
 <div class="media-divider"></div><div class="actions">${btn('Abrir central','meeting','primary','play',`data-id="${r.id}"`)}${canWrite('meetings')?btn('Editar','edit','ghost','edit',`data-kind="meetings" data-id="${r.id}"`):''}</div></div></article>`).join('')||empty()}</div>`;
}
const rules=[
 ['Preço',/caro|preço menor|mais barato|valor alto|custoso/i,'Investigue os critérios de comparação e a faixa de investimento esperada.'],
 ['Prazo',/prazo|rápido|urgente|dias|mês/i,'Confirme a data limite e as prioridades de entrega.'],
 ['Aprovação',/sócio|diretor|responsável financeiro|aprova/i,'Identifique quem participa da decisão.'],
 ['Concorrência',/concorrente|outro fornecedor/i,'Pergunte quais critérios estão sendo comparados.'],
 ['Orçamento',/orçamento|investimento/i,'Confirme a faixa de investimento disponível.'],
 ['Técnica',/integração|técnic|documentação/i,'Valide a necessidade técnica e envolva um especialista se necessário.']
];
function analyze(segs){
 let text=segs.map(s=>s.text).join(' ');
 let base=rules.filter(([,rx])=>rx.test(text)).map(([topic,rx,advice])=>({topic,advice,evidence:segs.findIndex(s=>rx.test(s.text))}));
 for(let r of rows('objections')){
  let d=r.data,idx=segs.findIndex(s=>d.phrase&&s.text.toLowerCase().includes(d.phrase.toLowerCase()));
  if(d.status==='Ativa'&&idx>=0){let found=base.find(x=>x.topic===d.name);if(found){found.advice=d.advice;found.evidence=idx}else base.push({topic:d.name,advice:d.advice,evidence:idx})}
 }
 return base;
}
function meetingSteps(r){
 let steps=rec('playbooks',r?.data.playbook)?.data.steps;
 return Array.isArray(steps)&&steps.length?steps:defaultSteps;
}
function checklist(segs,steps=defaultSteps){return evaluateSteps(segs,steps)}
function readDemo(segs,button){
 if(button.dataset.reading==='true'){stopReading();button.dataset.reading='false';button.textContent='Ouvir com voz do dispositivo';return}
 document.querySelectorAll('audio').forEach(a=>a.pause());
 readPortuguese(segs,playing=>{button.dataset.reading=String(playing);button.textContent=playing?'Parar leitura':'Ouvir com voz do dispositivo'});
}
function meetingView(){
 let r=rec('meetings',state.meeting);if(!r){state.meeting=null;return central()}
 let d=r.data,segs=d.segments||[],insights=analyze(segs),audio=Number.isInteger(d.scene)?`<div class="audio-language"><span>Áudio demonstrativo · Português do Brasil</span><audio id="sample-audio" controls preload="metadata" src="./assets/conversa-${d.scene}.mp3"></audio>${speedControl("sample-audio")}${segs.length?'<button class="btn secondary" data-action="read-demo" data-reading="false">Ouvir com voz do dispositivo</button>':''}</div>`:'';
 return head(d.name,'Central de reunião · '+dateFmt(d.date),btn('Voltar','back','secondary','chevron')+(canWrite('meetings')?btn('Revisar ata','minutes','primary','file'):''))+
 `<div class="meeting-grid"><section class="panel"><div class="panel-head"><h2>Comunicação e transcrição</h2>${tag(d.status,'good')}</div>
 <div class="status-line">${tag(d.type||'Reunião')}${tag(d.consent?'Consentimento registrado':'Consentimento pendente',d.consent?'good':'goldtag')}</div>
 ${audio}${canWrite('meetings')&&Number.isInteger(d.scene)?btn('Simular ao vivo','simulate','secondary','play'):''}<div class="actions">${canWrite('meetings')?btn('Editar transcrição','transcript','secondary','edit'):''}${btn('Exportar texto','export-transcript','ghost','file')}</div>
 ${state.role==='participante'?`<section class="shared-summary"><h3>Resumo compartilhado</h3><p>${esc(d.summary||'Resumo ainda não compartilhado.')}</p>${String(d.decisions||'').split('\n').map(x=>x.trim()).filter(Boolean).map((line,i)=>`<div class="list-item"><div class="grow">${esc(line)}</div>${(d.decisionConfirmations||[]).includes(i)?tag('Confirmada','good'):btn('Confirmar decisão','confirm-shared','secondary','',`data-id="${i}"`)}</div>`).join('')}</section>`:''}
 <div class="transcript" id="transcript-list">${segs.map((s,i)=>`<div class="segment" data-segment="${i}"><div class="status-line"><span class="avatar">${initials(s.speaker)}</span><strong>${esc(s.speaker)}</strong><button data-action="seek" data-id="${i}">${Math.floor((s.start||0)/60)}:${String(Math.floor((s.start||0)%60)).padStart(2,'0')}</button></div><p>${esc(s.text)}</p></div>`).join('')||empty()}</div>
 <div class="actions">${canTransfer()?btn('Transferir contexto','transfer','secondary','users'):''}${canWrite('tasks')?btn('Gerar tarefas','tasks-from','primary','check'):''}</div></section>
 <div style="display:grid;gap:16px;align-content:start"><section class="panel wave-panel"><div class="eyebrow">Assistente contextual</div><h2 style="margin-top:8px">Recomendações</h2>${wave()}<div id="insights">${insights.map((x,i)=>`<div class="segment"><strong>${esc(x.topic)}</strong><p class="small">${esc(x.advice)}</p>${x.evidence>=0?btn("Ver trecho","seek","ghost","play",`data-id="${x.evidence}"`):""}<div class="actions">${canWrite('suggestions')?btn('Usar','suggestion','gold','check',`data-id="${i}" data-result="Aceita"`):''}${canWrite('suggestions')?btn('Descartar','suggestion','secondary','close',`data-id="${i}" data-result="Descartada"`):''}</div></div>`).join('')||'<p class="muted small">Aguardando trechos para análise.</p>'}</div>
 <div class="actions">${btn(state.assistant?'Silenciar':'Ativar assistente','assistant','secondary','pause')}</div></section>
 <section class="panel"><div class="panel-head"><h2>Roteiro comercial</h2>${tag(checklist(segs,meetingSteps(r)).filter(x=>x[1]).length+'/'+meetingSteps(r).length)}</div>${checklist(segs,meetingSteps(r)).map(([t,ok])=>`<div class="checkrow"><span>${esc(t)}</span>${tag(ok?'Abordado':'Pendente',ok?'good':'neutral')}</div>`).join('')}</section></div></div>`;
}
const statusTone=s=>['Concluída','Concluído','Aprovada','Publicado','Ativa','Aceita'].includes(s)?'good':['Pendente','Revisão','Em andamento','Rascunho','Alta'].includes(s)?'goldtag':'neutral';
const statusTag=s=>s?tag(s,statusTone(s)):'';
const detail=(label,value)=>value?`<details class="card-detail"><summary>${esc(label)}</summary><p>${esc(value)}</p></details>`:'';
const cardMeta=(label,value)=>value?`<div class="card-fact"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`:'';
function listCards(k,title,desc,filters=[]){
 let rs=filtered(k,k==='opportunities'?'stage':'status');
 let actions=canWrite(k)?btn('Novo '+labels[k].toLowerCase(),'new','primary','',`data-kind="${k}"`):'';
 return head(title,desc,actions)+toolbar('Buscar '+title.toLowerCase(),filters)+
 `<div class="cards record-grid">${rs.map(r=>{
 let d=r.data,photo=k==='contacts'&&/^c(\d+)$/.exec(r.id);
 let image=photo&&Number(photo[1])<18?`<img class="contact-portrait" src="./assets/contact-${photo[1]}.webp" loading="lazy" width="80" height="80" alt="">`:'';
 let subtitle=k==='contacts'?[d.company,d.segment].filter(Boolean).join(' · '):
  k==='tasks'?'':k==='playbooks'?d.product||'':k==='objections'?d.phrase||'':
  k==='evaluations'?name('meetings',d.meeting):d.team?name('teams',d.team):'';
 let score=(d.scores||[]).reduce((a,b)=>a+Number(b),0);
 let facts=k==='tasks'?cardMeta('Vencimento',dateFmt(d.due))+cardMeta('Prioridade',d.priority):
  k==='playbooks'?cardMeta('Etapas',String((d.steps||[]).length))+cardMeta('Versão',String(d.version||1)):
  k==='evaluations'?cardMeta('Pontuação',score+'/100'):
  k==='contacts'?cardMeta('Origem',d.source):'';
 let owner=d.owner?cardMeta('Responsável',name('users',d.owner)):'';
 let status=d.status?statusTag(d.status):'';
 return `<article class="card record-card ${k==='contacts'?'contact-card':''}">
 <div class="record-heading">${image}<div class="record-title"><h3>${esc(d.name)}</h3>${subtitle?`<p>${esc(subtitle)}</p>`:''}</div></div>
 ${status?`<div class="record-status">${status}</div>`:''}
 ${facts||owner?`<div class="record-facts">${facts}${owner}</div>`:''}
 ${k==='evaluations'?`<div class="progress" role="progressbar" aria-label="Pontuação" aria-valuenow="${Math.max(0,Math.min(100,score))}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0,Math.min(100,score))}%"></i></div>`:''}
 ${k==='objections'?detail('Abordagem recomendada',d.advice):k==='playbooks'?detail('Objetivo',d.objective):k==='evaluations'?detail('Justificativa',d.notes):k==='feedback'?detail('Feedback',d.notes):k==='contacts'&&d.notes!=='Contato demonstrativo'?detail('Observações',d.notes):''}
 <div class="record-actions">${canWrite(k)?btn('Editar','edit','secondary','',`data-kind="${k}" data-id="${esc(r.id)}"`):''}
 ${k==='tasks'&&canWrite(k)&&d.status!=='Concluída'?btn('Concluir','complete','ghost','',`data-id="${esc(r.id)}"`):''}
 ${k==='evaluations'?btn('Reunião','meeting','ghost','',`data-id="${esc(d.meeting)}"`):''}</div></article>`}).join('')||empty()}</div>`;
}
function pipeline(){
 let rs=filtered('opportunities','stage');
 return head('Oportunidades','Acompanhe negociações por etapa e atualize o funil.',btn('Nova oportunidade','new','primary','plus','data-kind="opportunities"'))+toolbar('Buscar oportunidades')+
 `<div class="kanban">${stages.map(stage=>{let group=rs.filter(r=>r.data.stage===stage);return `<section class="kanban-col"><h3>${stage} · ${group.length}</h3><p class="muted small">${money(group.reduce((a,r)=>a+Number(r.data.value||0),0))}</p>
 ${group.map(r=>`<article class="card"><h3>${esc(r.data.name)}</h3><div class="amount">${money(r.data.value)}</div><p class="muted small">${esc(name('contacts',r.data.contact))}</p><div class="probability-label">Probabilidade <strong>${Math.max(0,Math.min(100,Number(r.data.probability||0)))}%</strong></div><div class="progress"><i style="width:${Math.max(0,Math.min(100,Number(r.data.probability||0)))}%"></i></div><select class="field stage-select" data-id="${r.id}" aria-label="Mover etapa">${stages.map(s=>`<option ${s===stage?'selected':''}>${s}</option>`).join('')}</select><div class="actions">${btn('Editar','edit','ghost','edit',`data-kind="opportunities" data-id="${r.id}"`)}</div></article>`).join('')}</section>`}).join('')}</div>`;
}
function agenda(){
 let m=state.month,y=m.getFullYear(),mo=m.getMonth(),first=new Date(y,mo,1).getDay(),count=new Date(y,mo+1,0).getDate();
 const fmt=n=>`${y}-${String(mo+1).padStart(2,'0')}-${String(n).padStart(2,'0')}`;
 let selected=rows('meetings').filter(r=>{
  if(state.agendaView!=='Semanal')return r.data.date===state.selectedDay;
  let start=new Date(state.selectedDay+'T12:00:00');start.setDate(start.getDate()-start.getDay());
  let end=new Date(start);end.setDate(end.getDate()+7);
  let date=new Date(r.data.date+'T12:00:00');return date>=start&&date<end;
 });
 return head('Agenda','Organize reuniões e consulte o contexto de cada conversa.',`<select id="agenda-view" class="field" aria-label="Visualização">${['Diária','Semanal','Mensal'].map(x=>`<option ${state.agendaView===x?'selected':''}>${x}</option>`).join('')}</select>`+btn('Agendar reunião','new','primary','plus','data-kind="meetings"'))+
 `<div class="dashboard-grid"><section class="panel"><div class="panel-head"><h2>${m.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</h2><div class="actions">${btn('Anterior','month-prev','secondary','chevron')}${btn('Próximo','month-next','secondary','chevron')}</div></div>
 <div class="toolbar ${state.agendaView==='Mensal'?'hidden':''}"><label class="form-label">Data de referência<input id="agenda-date" class="field" type="date" value="${state.selectedDay}"></label></div><div class="calendar-grid ${state.agendaView!=='Mensal'?'hidden':''}">${['D','S','T','Q','Q','S','S'].map(x=>`<div class="muted small" style="text-align:center">${x}</div>`).join('')}${Array.from({length:first},()=>'<div></div>').join('')}
 ${Array.from({length:count},(_,i)=>{let d=fmt(i+1),n=rows('meetings').filter(r=>r.data.date===d).length;return `<button class="day ${state.selectedDay===d?'selected':''}" data-action="day" data-id="${d}">${i+1}${n?`<span class="badge-dot" title="${n} reuniões"></span>`:''}</button>`}).join('')}</div></section>
 <section class="panel"><div class="panel-head"><h2>${dateFmt(state.selectedDay)}</h2></div>${selected.map(listMeeting).join('')||empty()}</section></div>`;
}
function training(){
 let images=['training-listening','training-proposal','training-feedback'],titles=['Escuta e investigação','Negociação de propostas','Feedback da equipe'];
 return head('Treinamento','Revise conversas autorizadas e registre feedbacks.',btn('Registrar feedback','new','primary','plus','data-kind="feedback"'))+
 `<div class="cards">${titles.map((t,i)=>`<article class="card photo-card"><img src="./assets/${images[i]}.webp" alt=""><div class="photo-body"><h3>${t}</h3><p class="muted small">Conversa gravada · revisão guiada</p>${btn('Abrir conversa','meeting','ghost','play',`data-id="m${[0,1,4][i]}"`)}</div></article>`).join('')}</div>
 <section class="panel" style="margin-top:20px"><h2>Feedbacks registrados</h2>${rows('feedback').map(r=>`<div class="list-item"><div class="grow"><strong>${esc(r.data.name)}</strong><p class="muted small">${esc(r.data.notes)}</p></div>${btn('Editar','edit','ghost','edit',`data-kind="feedback" data-id="${r.id}"`)}</div>`).join('')||empty()}</section>`;
}
function quality(){
 let sug=rows('suggestions'),counts=['Pendente','Aceita','Descartada'].map(s=>[s,sug.filter(r=>r.data.status===s).length]);
 return head('Qualidade da IA','Resultados registrados das recomendações e revisões.',btn('Registrar avaliação','new','primary','plus','data-kind="suggestions"'))+
 `<div class="metrics">${counts.map(([s,n])=>metric(s,n,'spark','Registradas')).join('')}${metric('Trechos corrigidos',rows('meetings').filter(r=>r.data.corrected).length,'edit','Revisão')}</div>
 <section class="panel"><h2>Distribuição das avaliações</h2>${counts.map(([s,n])=>`<div class="report-bar"><span>${s}</span><div class="progress"><i style="width:${sug.length?n/sug.length*100:0}%"></i></div><strong>${n}</strong></div>`).join('')}</section>
 <section class="panel" style="margin-top:16px"><h2>Histórico de recomendações</h2>${sug.map(r=>`<div class="list-item"><div class="grow"><strong>${esc(r.data.name)}</strong><span class="muted small">${esc(r.data.topic)}</span></div>${tag(r.data.status)}${btn('Revisar','edit','ghost','edit',`data-kind="suggestions" data-id="${r.id}"`)}</div>`).join('')||empty()}</section>`;
}
function reports(){
 let types=['Reuniões','Oportunidades','Tarefas','Avaliações','Objeções'];
 return head('Relatórios','Exporte dados operacionais e acompanhe os resultados.',btn('Exportar CSV','csv','secondary','file')+btn('Excel','xlsx','primary','chart')+btn('PDF','print','secondary','file'))+
 `<div class="toolbar"><label class="form-label">Relatório<select id="report-type" class="field">${types.map(x=>`<option ${state.report===x?'selected':''}>${x}</option>`).join('')}</select></label></div><section class="panel"><h2>Distribuição · ${esc(state.report||types[0])}</h2>${reportPreview()}</section>`;
}
function reportData(){
 let k={'Reuniões':'meetings','Oportunidades':'opportunities','Tarefas':'tasks','Avaliações':'evaluations','Objeções':'objections'}[state.report||'Reuniões'];
 return rows(k).map(r=>({nome:r.data.name,status:r.data.status||r.data.stage||'',responsavel:name('users',r.data.owner),data:r.data.date||r.data.due||'',valor:r.data.value||'',pontuacao:(r.data.scores||[]).reduce((a,b)=>a+Number(b),0)||''}));
}
function reportPreview(){
 let data=reportData(),groups={};data.forEach(r=>{let k=r.status||'Registrado';groups[k]=(groups[k]||0)+1});
 return Object.entries(groups).map(([s,n])=>`<div class="report-bar"><span>${esc(s)}</span><div class="progress"><i style="width:${n/Math.max(1,data.length)*100}%"></i></div><strong>${n}</strong></div>`).join('')||empty();
}
function settings(){
 let s=rows('settings')[0];
 return head('Configurações','Gerencie o espaço e as preferências da empresa.')+
 (state.authenticated&&state.role==='admin'?`<section class="panel"><h2>Administração do espaço</h2><div class="actions">${btn('Nova empresa','admin-company','secondary','layers')}${btn('Cadastrar acesso','admin-user','primary','users')}${btn('Gerenciar acessos','admin-list','secondary','users')}</div></section>`:'')+
 `<div class="dashboard-grid"><section class="panel"><h2>Empresa</h2><p class="muted">${esc(s?.data.name||'')}</p><div class="actions" style="margin-top:14px">${s?btn('Editar configurações','edit','secondary','edit',`data-kind="settings" data-id="${s.id}"`):''}</div></section>
 <section class="panel"><h2>Equipe e permissões</h2><p class="muted small">Perfis e permissões organizados por empresa.</p><div class="actions" style="margin-top:14px">${btn('Usuários','manage','secondary','users','data-kind="users"')}${btn('Equipes','manage','secondary','layers','data-kind="teams"')}</div></section></div>
 <section class="panel"><h2>Histórico de operações</h2>${state.logs.map(l=>`<div class="list-item"><div class="grow"><strong>${esc(l.action)} · ${esc(l.kind)}</strong><span class="muted small">${new Date(l.created_at).toLocaleString('pt-BR')}</span></div>${tag(l.role)}</div>`).join('')||'<p class="muted small">Nenhuma alteração registrada.</p>'}</section>
 <div class="actions" style="margin-top:18px">${state.authenticated?'':btn('Restaurar espaço','reset','secondary','shield')}</div>`;
}
function render(){
 if(state.access){accessPage();return}
 if(!state.inside){landing();return}
 let views={dashboard,central,agenda,contacts:()=>listCards('contacts','Contatos','Relacionamentos e histórico comercial.'),opportunities:pipeline,tasks:tasksView,playbooks:()=>listCards('playbooks','Playbooks','Roteiros comerciais e critérios de atendimento.',['Publicado','Rascunho','Desativado']),objections:()=>listCards('objections','Objeções','Biblioteca de perguntas e abordagens.',['Ativa','Inativa']),evaluations:()=>listCards('evaluations','Avaliações','Pontuações e revisão de atendimentos.',['Revisão','Aprovada']),training,quality,reports,settings};
 if(state.view==='manage')shell(listCards(state.manage,labels[state.manage]+'s','Administração do espaço.'));
 else shell((views[state.view]||dashboard)());
 bindAudio();
 if(state.meeting)attachLocalAudio().catch(()=>{});
}
function bindAudio(){
 let a=document.querySelector('#sample-audio');if(!a)return;
 a.addEventListener('timeupdate',()=>{
  let segs=rec('meetings',state.meeting)?.data.segments||[];
  let index=segs.findIndex(s=>a.currentTime>=s.start&&a.currentTime<s.end);
  document.querySelectorAll('[data-segment]').forEach(el=>{el.style.background=Number(el.dataset.segment)===index?'#f3e6cc':''});
 });
}
const fieldDefs={
 contacts:[['name','Nome'],['company','Empresa'],['email','E-mail','email'],['phone','Telefone'],['segment','Segmento'],['source','Origem'],['owner','Responsável','users'],['notes','Observações','area']],
 opportunities:[['name','Nome'],['contact','Contato','contacts'],['owner','Responsável','users'],['value','Valor estimado','number'],['probability','Probabilidade (%)','number'],['stage','Etapa',stages],['due','Previsão','date'],['notes','Observações','area']],
 meetings:[['name','Título'],['contact','Contato','contacts'],['owner','Responsável','users'],['type','Tipo',['Reunião','Ligação']],['date','Data','date'],['time','Horário','time'],['status','Status',['Agendada','Em andamento','Concluída','Cancelada']],['topic','Tema'],['playbook','Roteiro','playbooks'],['shared','Compartilhar resumo com participante','boolean'],['sharedWith','Participantes autorizados','multiusers']],
 tasks:[['name','Descrição'],['contact','Contato','contacts'],['owner','Responsável','users'],['due','Vencimento','date'],['priority','Prioridade',['Baixa','Média','Alta']],['status','Status',['Pendente','Em andamento','Concluída']],['meeting','Reunião','meetings']],
 playbooks:[['name','Nome'],['objective','Objetivo','area'],['product','Produto'],['status','Status',['Rascunho','Publicado','Desativado']],['version','Versão','number'],['steps','Etapas, uma por linha','lines']],
 objections:[['name','Categoria'],['phrase','Expressão comum'],['advice','Abordagem recomendada','area'],['status','Status',['Ativa','Inativa']]],
 evaluations:[['name','Título'],['meeting','Reunião','meetings'],['owner','Vendedor','users'],['scores','Pontos dos 7 critérios (separados por vírgula)','numbers'],['status','Status',['Revisão','Aprovada']],['notes','Justificativa','area']],
 suggestions:[['name','Recomendação','area'],['meeting','Reunião','meetings'],['topic','Tema'],['status','Status',['Pendente','Aceita','Descartada','Omitida']]],
 feedback:[['name','Título'],['meeting','Reunião','meetings'],['owner','Vendedor','users'],['offset','Segundo do áudio','number'],['notes','Feedback','area'],['status','Status',['Aberto','Concluído']]],
 users:[['name','Nome'],['team','Equipe','teams'],['role','Perfil',['vendedor','gestor','analista']]],
 teams:[['name','Nome'],['leader','Liderança']],
 settings:[['name','Nome da empresa'],['timezone','Fuso horário'],['weights','Pesos dos critérios','numbers']]
};
function fieldHTML([key,label,type],d){
 let v=d[key]??'',c='class="field" name="'+key+'"';
 if(type==='boolean')return `<label class="full"><span><input type="checkbox" name="${key}" ${v?'checked':''}> ${esc(label)}</span></label>`;
 if(type==='multiusers')return `<label class="full">Participantes autorizados<select multiple ${c}>${rows('users').filter(r=>r.data.role==='participante').map(r=>`<option value="${esc(r.id)}" ${(v||[]).includes(r.id)?'selected':''}>${esc(r.data.name)}</option>`).join('')}</select></label>`;
 if(Array.isArray(type)||['users','contacts','meetings','teams','playbooks'].includes(type)){
  let opts=Array.isArray(type)?type.map(x=>[x,x]):rows(type).map(r=>[r.id,r.data.name]);
  return `<label>${esc(label)}<select ${c}><option value="">Selecione</option>${opts.map(([id,n])=>`<option value="${esc(id)}" ${String(id)===String(v)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
 }
 if(['area','lines','numbers'].includes(type)){
  let text=Array.isArray(v)?v.join(type==='lines'?'\n':', '):v;
  return `<label class="full">${esc(label)}<textarea ${c}>${esc(text)}</textarea></label>`;
 }
 return `<label>${esc(label)}<input ${c} type="${['email','number','date','time'].includes(type)?type:'text'}" value="${esc(v)}" ${key==='name'?'required':''} ${type==='number'?'min="0" step="any"':''}></label>`;
}
function editForm(kind,id){
 let r=id?rec(kind,id):null,d=r?.data||{owner:state.userId||'v1',date:new Date().toISOString().slice(0,10),time:'10:00',status:({meetings:'Agendada',tasks:'Pendente',playbooks:'Rascunho',objections:'Ativa',evaluations:'Revisão',suggestions:'Pendente'})[kind],stage:'Qualificação',priority:'Média',version:1,steps:topics,scores:[0,0,0,0,0,0,0]};
 if(!fieldDefs[kind])return;
 showModal((id?'Editar ':'Novo ')+(labels[kind]||kind),`<form id="record-form" data-kind="${kind}" data-id="${id||''}"><div class="form-grid">${fieldDefs[kind].map(f=>fieldHTML(f,d)).join('')}</div><div class="inline-error" id="form-error"></div><div class="actions"><button class="btn primary" type="submit">${icon('check',18)} Salvar</button>${id&&!['settings','users'].includes(kind)?btn('Excluir','delete','ghost danger','close',`data-kind="${kind}" data-id="${id}" type="button"`):''}</div></form>`);
}
async function save(kind,id,data){
 await api('/records/'+kind+(id?'/'+id:''),id?'PUT':'POST',data);await bootstrap();closeModal();render();toast('Registro salvo.');
}
function download(filename,content,type='text/plain;charset=utf-8'){
 let a=document.createElement('a'),url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function minutes(){
 let r=rec('meetings',state.meeting);if(!r)return;
 let d=r.data;
 showModal('Ata da reunião',`<form id="minutes-form"><div class="form-grid"><label class="full">Resumo executivo<textarea class="field" name="summary" required>${esc(d.summary)}</textarea></label>
 <label class="full">Decisões e próximos passos<textarea class="field" name="decisions">${esc(d.decisions||extractTasks(d.segments||[]).map(x=>x.text).join('\n'))}</textarea></label></div>
 <p class="muted small" style="margin-top:10px">Revise o texto antes de aprovar. As sugestões são extraídas localmente por regras.</p>
 <div class="actions"><button class="btn primary" type="submit">Salvar ata</button>${btn('Regenerar','regenerate','secondary','spark')}${btn('Gerar com modelo local','local-summary','secondary','spark')}${btn('Texto','export-minutes','secondary','file')}${btn('Documento','export-doc','secondary','file')}${btn('PDF','print-minutes','secondary','file')}</div></form>`,true);
}
function extractTasks(segs){
 return segs.map((s,i)=>({...s,index:i})).filter(s=>/vou |envie |enviar |agendar |confirmo |retornar |preparar /i.test(s.text));
}
function taskModal(){
 let r=rec('meetings',state.meeting);if(!r)return;
 let found=extractTasks(r.data.segments||[]);
 showModal('Confirmar próximas ações',`<form id="task-form">${found.map(s=>`<label class="list-item"><input type="checkbox" name="task" value="${s.index}" checked><span>${esc(s.text)}</span></label>`).join('')||empty()}
 <div class="form-grid" style="margin-top:12px"><label>Vencimento<input class="field" name="due" type="date" value="${new Date().toISOString().slice(0,10)}" required></label></div><div class="actions"><button class="btn primary" type="submit">Confirmar tarefas</button></div></form>`);
}
function transcript(){
 let r=rec('meetings',state.meeting);showModal('Revisar transcrição',`<form id="transcript-form"><div class="form-grid">${(r.data.segments||[]).map((s,i)=>`<label class="full">${esc(s.speaker)} · ${Number(s.start||0).toFixed(1)}s<textarea class="field" name="seg${i}">${esc(s.text)}</textarea></label>`).join('')}</div><div class="actions"><button class="btn primary">Salvar correções</button></div></form>`,true);
}
function plainMinutes(r){return `Vozera — Ata de reunião\n${r.data.name}\nData: ${dateFmt(r.data.date)}\n\nResumo\n${r.data.summary||''}\n\nDecisões\n${r.data.decisions||extractTasks(r.data.segments||[]).map(s=>s.text).join('\n')}\n`}
function printText(title,text){
 let w=window.open('','_blank');if(!w){toast('Permita pop-ups para imprimir.');return}
 w.document.write(`<!doctype html><html lang="pt-BR"><head><title>${esc(title)}</title><style>body{font:16px system-ui;padding:40px;color:#302832}pre{white-space:pre-wrap;font:inherit}</style></head><body><h1>${esc(title)}</h1><pre>${esc(text)}</pre><p>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</p></body></html>`);w.document.close();w.focus();w.print();
}
let liveId=null,liveSegments=[],liveError=false,liveCommand=null,liveActions=[],livePaused=false,liveMuted=false,liveOwner='v1',liveSteps=defaultSteps,liveTimer,liveStarted=0,pausedAt=0,pausedTotal=0;
const audioKey=id=>state.token.slice(-12)+':'+state.company+':'+id;
function liveModal(){
 showModal('Iniciar atendimento',`<form id="live-form"><div class="form-grid"><label class="full">Título<input class="field" name="name" required value="Atendimento por microfone"></label><label class="full">Contato<select class="field" name="contact">${rows('contacts').map(r=>`<option value="${r.id}">${esc(r.data.name)}</option>`).join('')}</select></label>
 <label class="full">Roteiro<select class="field" name="playbook"><option value="">Padrão</option>${rows('playbooks').filter(r=>r.data.status==='Publicado').map(r=>`<option value="${esc(r.id)}">${esc(r.data.name)}</option>`).join('')}</select></label></div>
 <div class="notice">O áudio fica neste navegador. O reconhecimento baixa o modelo na primeira utilização e processa a fala no dispositivo.</div>
 <label class="list-item"><input type="checkbox" name="consent" required> Todos os participantes autorizaram a gravação.</label>
 <div class="actions"><button class="btn primary" type="submit">${icon('mic')} Iniciar microfone</button></div></form>
 <hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><label class="form-label">Importar áudio autorizado<input class="field" id="audio-file" type="file" accept=".mp3,.wav,.m4a,audio/*"></label>`,true);
}
function livePanel(){
 showModal('Atendimento em andamento',`<div class="status-line">${tag('Microfone ativo','goldtag')}${tag('Processamento local')}</div><p id="voice-progress" class="muted small">Preparando reconhecimento local.</p>
 <p id="live-clock" class="muted small">00:00</p><div id="live-transcript" class="transcript"></div><div id="live-command"></div><div id="live-insights"></div><div id="live-check"></div><div class="actions">${btn('Pausar gravação','pause-live','secondary')} ${btn('Finalizar e salvar','stop-live','primary','stop')}</div>`,true);
}
function updateClock(){
 let el=document.querySelector('#live-clock');if(!el)return;
 let seconds=Math.max(0,Math.floor(((pausedAt||Date.now())-liveStarted-pausedTotal)/1000));
 el.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
function updateLive(){
 let el=document.querySelector('#live-transcript');if(el)el.innerHTML=liveSegments.map(s=>`<div class="segment"><strong>${esc(s.speaker)}</strong><p>${esc(s.text)}</p></div>`).join('');
 let cmd=document.querySelector('#live-command');if(cmd)cmd.innerHTML=liveCommand?`<div class="notice">Comando identificado · ${esc(liveCommand.text)}<div class="actions">${btn('Confirmar comando','voice-command','primary','check')}${btn('Ignorar','ignore-command','secondary')}</div></div>`:'';
 let ins=document.querySelector('#live-insights');if(ins)ins.innerHTML=liveMuted?'':[
  ...analyze(liveSegments),...pendingAdvice(liveSegments,liveSteps)
 ].map(x=>`<div class="notice"><strong>${esc(x.topic)}</strong> · ${esc(x.advice)}</div>`).join('');
 let check=document.querySelector('#live-check');if(check)check.innerHTML=checklist(liveSegments,liveSteps).map(([t,ok])=>`<div class="checkrow">${esc(t)} ${tag(ok?'Abordado':'Pendente',ok?'good':'neutral')}</div>`).join('');
}
const voiceCallbacks={
 progress:m=>{let el=document.querySelector('#voice-progress');if(el)el.textContent=m;else toast(m)},
 error:m=>{liveError=true;toast(m);let el=document.querySelector('#voice-progress');if(el)el.textContent=m},
 result:r=>{
  if(!r.text?.trim())return;
  liveSegments.push({speaker:'Voz',text:r.text.trim(),start:r.start,end:r.start+r.duration});
  let type=detectCommand(r.text);
  if(type)liveCommand={text:r.text.trim(),index:liveSegments.length-1,type};
  updateLive();
 }
};
async function startLive(form){
 let f=new FormData(form),playbook=String(f.get('playbook')||'');
 liveSteps=rec('playbooks',playbook)?.data.steps||defaultSteps;
 if(!liveSteps.length)liveSteps=defaultSteps;
 liveSegments=[];liveError=false;liveCommand=null;liveActions=[];livePaused=false;liveMuted=false;liveOwner=state.userId||'v1';
 await openVoice(voiceCallbacks);
 try{
 let res=await api('/records/meetings','POST',{name:f.get('name'),contact:f.get('contact'),owner:state.userId||'v1',type:'Reunião',status:'Em andamento',date:new Date().toISOString().slice(0,10),time:new Date().toTimeString().slice(0,5),consent:true,segments:[],playbook});
 liveId=res.id;liveStarted=Date.now();pausedAt=0;pausedTotal=0;
 clearInterval(liveTimer);liveTimer=setInterval(updateClock,1000);livePanel();updateClock();
 }catch(e){await stopVoice();throw e}
}
async function finishLive(){
 clearInterval(liveTimer);
 let b=await stopVoice(),r=rec('meetings',liveId);
 if(!r){await bootstrap();r=rec('meetings',liveId)}
 if(b)await localAudio(audioKey(liveId),b);
 await api('/records/meetings/'+liveId,'PUT',{...r.data,owner:liveOwner,status:'Concluída',segments:liveSegments,summary:[...liveActions.filter(x=>x.type==='note').map(x=>x.text),...liveSegments.map(x=>x.text)].join(' ').slice(0,1500)});
 for(let a of liveActions.filter(x=>x.type==='task')){
  
  await api('/records/tasks','POST',{name:a.text,owner:liveOwner,due:nextDue(a.text),priority:'Média',status:'Pendente',meeting:liveId,source:liveId+'_voice_'+a.index});
 }
 state.meeting=liveId;state.view='central';liveId=null;releaseVoice();await bootstrap();closeModal();render();toast(liveError?'Reunião salva com falha parcial na transcrição.':'Reunião salva.');
}
async function importAudio(file){
 if(!file)return;if(file.size>50*1024*1024)throw Error('O arquivo deve ter até 50 MB.');
 showModal('Consentimento de áudio',`<form id="import-form"><p>${esc(file.name)}</p><label class="list-item"><input type="checkbox" required> Os participantes autorizaram o uso deste áudio.</label><div class="actions"><button class="btn primary">Transcrever localmente</button></div></form>`);
 document.querySelector('#import-form').onsubmit=async e=>{
  e.preventDefault();try{
   liveSegments=[];liveError=false;showModal('Transcrição local','<p id="voice-progress">Carregando modelo de voz.</p><div id="live-transcript" class="transcript"></div>',true);
   await transcribeFile(file,voiceCallbacks);
   if(liveError)throw Error('A transcrição falhou. Verifique a conexão para baixar o modelo e tente novamente.');
   let result=await api('/records/meetings','POST',{name:file.name,owner:state.userId||'v1',type:'Reunião',status:'Concluída',date:new Date().toISOString().slice(0,10),consent:true,segments:liveSegments,summary:[...liveActions.filter(x=>x.type==='note').map(x=>x.text),...liveSegments.map(x=>x.text)].join(' ').slice(0,1500)});
   await localAudio(audioKey(result.id),file);releaseVoice();await bootstrap();state.view='central';state.meeting=result.id;closeModal();render();toast('Áudio importado neste dispositivo.');
  }catch(err){toast(err.message);closeModal();releaseVoice()}
 };
}
async function attachLocalAudio(){
 if(!state.meeting)return;
 let blob=await localAudio(audioKey(state.meeting));if(!blob)return;
 let panel=document.querySelector('#transcript-list');if(!panel)return;
 let a=document.createElement('audio');a.controls=true;a.src=URL.createObjectURL(blob);panel.before(a);
}
function confirmAction(title,description,fn){
 showModal(title,`<p>${esc(description)}</p><div class="actions">${btn('Cancelar','close','secondary')}${btn('Confirmar','confirm','primary','check')}</div>`);
 document.querySelector('[data-action="confirm"]').onclick=async e=>{e.stopPropagation();try{await fn();closeModal()}catch(err){toast(err.message)}};
}
async function handleAction(el){
 let action=el.dataset.action,id=el.dataset.id,kind=el.dataset.kind;
 switch(action){
  case 'features':case 'scenarios':case 'workflow':case 'preview':document.getElementById(action)?.scrollIntoView({behavior:'smooth'});break;
  case 'preview-tab':state.previewTab=id;landing();document.getElementById('preview')?.scrollIntoView({block:'start'});document.querySelector(`[data-action="preview-tab"][data-id="${id}"]`)?.focus({preventScroll:true});break;
  case 'login':login();break;
  case 'pick-role':if(state.access){state.rolePick=id;state.register=false;accessPage()}else login(id);break;
  case 'admin-company':showModal('Nova empresa',`<form id="admin-company-form"><label class="form-label">Nome da empresa<input class="field" name="name" required maxlength="120"></label><div class="actions"><button class="btn primary">Criar empresa</button></div></form>`);break;
  case 'admin-user':showModal('Cadastrar acesso',`<form id="admin-user-form"><div class="form-grid"><label>Nome<input class="field" name="name" required></label><label>E-mail<input class="field" type="email" name="email" required></label><label>Senha inicial<input class="field" type="password" name="password" minlength="12" autocomplete="new-password" required></label><label>Perfil<select class="field" name="role">${Object.entries(roleNames).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><label>Empresa<select class="field" name="company">${state.companies.map((n,i)=>`<option value="${i}">${esc(n)}</option>`).join('')}</select></label></div><div class="actions"><button class="btn primary">Cadastrar</button></div></form>`);break;
  case 'admin-list':{let r=await api('/admin/users');showModal('Acessos do espaço',r.users.map(u=>`<div class="list-item"><div class="grow"><strong>${esc(u.name)}</strong><span class="muted small">${esc(u.email)} · ${esc(roleNames[u.role])} · ${esc(state.companies[Number(u.company)])}</span></div>${btn(u.active?'Desativar':'Ativar','admin-toggle','secondary','',`data-id="${esc(u.id)}" data-active="${u.active?0:1}"`)}</div>`).join(''));break}
  case 'admin-toggle':await api('/admin/users/'+id,'PUT',{active:el.dataset.active==='1'});closeModal();toast('Acesso atualizado.');break;
  case 'toggle-register':state.register=!state.register;accessPage();break;
  case 'leave-access':leaveAccess();break;
  case 'enter':await enter(state.rolePick);break;
  case 'confirm-shared':await api('/shared/meetings/'+state.meeting+'/confirm','POST',{index:Number(id)});await bootstrap();render();toast('Decisão confirmada.');break;
  case 'call-setup':callSetup();break;
  case 'call-accept':await acceptCall();break;
  case 'call-decline':await declineCall();break;
  case 'read-demo':{let r=rec('meetings',state.meeting);readDemo(r?.data.segments||[],el);break}
  case 'read-simulation':readDemo(simulation?.segs||[],el);break;
  case 'pause-live':{livePaused=!livePaused;if(livePaused){pauseVoice();pausedAt=Date.now()}else{resumeVoice();if(pausedAt)pausedTotal+=Date.now()-pausedAt;pausedAt=0}updateClock();el.textContent=livePaused?'Retomar gravação':'Pausar gravação';let p=document.querySelector('#voice-progress');if(p)p.textContent=livePaused?'Gravação pausada.':'Gravação retomada.';break}
  case 'close':if(simulation){toast('Encerre a simulação antes de fechar.');break}if(liveId){toast('Finalize a gravação antes de fechar.');break}closeModal();break;
  case 'exit':
   if(state.authenticated){try{await api('/logout','POST',{})}catch{}state.token='';state.authenticated=false;try{localStorage.removeItem('vozera-session')}catch{}}
   state.inside=false;state.meeting=null;closeModal();render();break;
  case 'menu':state.menu=!state.menu;render();break;
  case 'nav':state.view=id;state.meeting=null;state.search='';state.filter='Todos';state.menu=false;render();window.scrollTo(0,0);break;
  case 'meeting':state.view='central';state.meeting=id;state.search='';closeModal();render();window.scrollTo(0,0);break;
  case 'back':state.meeting=null;render();break;
  case 'new':editForm(kind);break;
  case 'edit':editForm(kind,id);break;
  case 'manage':state.manage=kind;state.view='manage';state.search='';state.filter='Todos';render();break;
  case 'delete':confirmAction('Excluir registro','Esta ação exclui o registro deste espaço.',async()=>{await api('/records/'+kind+'/'+id,'DELETE');await bootstrap();render();toast('Registro excluído.')});break;
  case 'complete':{let r=rec('tasks',id);await save('tasks',id,{...r.data,status:'Concluída'});break}
  case 'month-prev':case 'month-next':state.month=new Date(state.month.getFullYear(),state.month.getMonth()+(action==='month-next'?1:-1),1);render();break;
  case 'day':state.selectedDay=id;render();break;
  case 'seek':{let a=document.querySelector('#sample-audio'),s=rec('meetings',state.meeting)?.data.segments?.[Number(id)];if(a&&s){a.currentTime=s.start;a.play().catch(()=>{})}break}
  case 'minutes':minutes();break;
  case 'transcript':transcript();break;
  case 'tasks-from':taskModal();break;
  case 'assistant':state.assistant=!state.assistant;let ins=document.querySelector('#insights');if(ins)ins.style.display=state.assistant?'':'none';el.textContent=state.assistant?'Silenciar':'Ativar assistente';break;
  case 'suggestion':{let r=rec('meetings',state.meeting),x=analyze(r.data.segments||[])[Number(id)];if(x){await api('/records/suggestions','POST',{name:x.advice,topic:x.topic,meeting:r.id,owner:r.data.owner,status:el.dataset.result,evidence:x.evidence,latency:0});await bootstrap();render();toast('Avaliação registrada.')}break}
  case 'transfer':{if(!canTransfer())break;let r=rec('meetings',state.meeting);showModal('Transferir atendimento',`<form id="transfer-form"><label class="form-label">Novo responsável<select name="owner" class="field">${rows('users').map(u=>`<option value="${u.id}">${esc(u.data.name)}</option>`).join('')}</select></label><div class="actions"><button class="btn primary">Confirmar transferência</button></div></form>`);break}
  case 'regenerate':{let r=rec('meetings',state.meeting),f=document.querySelector('#minutes-form');f.elements.summary.value=(r.data.segments||[]).map(x=>x.text).join(' ').slice(0,1500);f.elements.decisions.value=extractTasks(r.data.segments||[]).map(x=>x.text).join('\n');toast('Ata regenerada para revisão.');break}
  case 'export-transcript':{let r=rec('meetings',state.meeting);download('transcricao.txt',(r.data.segments||[]).map(s=>s.speaker+': '+s.text).join('\n'));break}
  case 'export-minutes':download('ata.txt',plainMinutes(rec('meetings',state.meeting)));break;
  case 'export-doc':{let r=rec('meetings',state.meeting);download('ata.doc','<!doctype html><meta charset="utf-8"><pre>'+esc(plainMinutes(r))+'</pre>','application/msword');break}
  case 'print-minutes':printText('Ata de reunião',plainMinutes(rec('meetings',state.meeting)));break;
  case 'csv':download('relatorio.csv',csv(reportData()),'text/csv;charset=utf-8');break;
  case 'xlsx':download('relatorio.xlsx',workbook(reportData()));break;
  case 'print':printText('Relatório · '+(state.report||'Reuniões'),reportData().map(r=>Object.values(r).join(' · ')).join('\n'));break;
  case 'reset':confirmAction('Restaurar espaço','As alterações das três empresas deste espaço serão removidas.',async()=>{await api('/reset','POST',{});await bootstrap();render();toast('Espaço restaurado.')});break;
  case 'simulate':await simulate();break;
  case 'finish-simulation':await finishSimulation();break;
  case 'local-summary':await localSummary();break;
  case 'ignore-command':liveCommand=null;updateLive();break;
  case 'voice-command':{
   if(!liveCommand)break;
   let c=liveCommand;liveCommand=null;
   if(c.type==='task'){
    if(!liveActions.some(x=>x.type==='task'&&x.index===c.index))liveActions.push({type:'task',text:c.text.replace(/^(criar (uma )?tarefa|agendar retorno)\s*[:,-]?\s*/i,'').trim()||'Retornar ao cliente',index:c.index});
    toast('Tarefa confirmada para criação ao finalizar.');
   }else if(c.type==='note'){liveActions.push({type:'note',text:c.text,index:c.index});toast('Trecho marcado para a ata.')}
   else if(c.type==='pause'){liveMuted=!liveMuted;toast(liveMuted?'Assistente silenciado.':'Assistente reativado.')}
   else if(c.type==='pending')toast('Pendentes: '+checklist(liveSegments,liveSteps).filter(x=>!x[1]).map(x=>x[0]).join(', '));
   else if(c.type==='transfer'){
    if(!canTransfer()){toast('Solicite a transferência ao gestor.');updateLive();break}
    showModal('Transferir atendimento',`<form id="live-transfer-form"><p>O contexto e a transcrição atual serão vinculados ao responsável escolhido.</p><label class="form-label">Responsável<select class="field" name="owner" required>${rows('users').map(u=>`<option value="${esc(u.id)}">${esc(u.data.name)}</option>`).join('')}</select></label><div class="actions"><button class="btn primary">Confirmar transferência</button><button type="button" class="btn secondary" data-action="return-live">Voltar</button></div></form>`);
    break;
   }else if(c.type==='finish'){await finishLive();break}
   updateLive();break;
  }
  case 'return-live':livePanel();updateLive();break;
  case 'transfer-live':break;
  case 'live':liveModal();break;
  case 'stop-live':await finishLive();break;
 }
}
document.addEventListener('click',async e=>{
 let el=e.target.closest('[data-action]');if(!el||el.dataset.action==='confirm')return;
 e.preventDefault();try{await handleAction(el)}catch(err){toast(err.message)}
});
document.addEventListener('change',async e=>{
 let el=e.target;
 try{
  if(el.classList.contains('audio-speed')){let a=document.getElementById(el.dataset.audio);if(a)a.playbackRate=Number(el.value);return}
  if(el.id==='compact-role'){state.rolePick=el.value;state.register=false;accessPage();document.querySelector('#compact-role')?.focus();return}
  if(el.id==='company-select'){await api('/context','POST',{role:state.role,company:el.value});await bootstrap();state.meeting=null;state.search='';state.filter='Todos';render();toast('Empresa alterada.')}
  if(el.id==='period'){state.period=el.value;render()}
  if(el.id==='scope'){state.scope=el.value;render()}
  if(el.id==='agenda-view'){state.agendaView=el.value;render()}
  if(el.id==='agenda-date'&&el.value){state.selectedDay=el.value;let d=new Date(el.value+'T12:00:00');state.month=new Date(d.getFullYear(),d.getMonth(),1);render()}
  if(el.id==='task-view'){state.taskView=el.value;render()}
  if(el.id==='filter'){state.filter=el.value;render()}
  if(el.id==='report-type'){state.report=el.value;render()}
  if(el.classList.contains('stage-select')){let r=rec('opportunities',el.dataset.id);await save('opportunities',r.id,{...r.data,stage:el.value})}
  if(el.id==='audio-file')await importAudio(el.files[0]);
 }catch(err){toast(err.message);if(state.inside)render()}
});
document.addEventListener('input',e=>{
 if(e.target.id==='search'){
  let pos=e.target.selectionStart;state.search=e.target.value;render();let n=document.querySelector('#search');if(n){n.focus();n.setSelectionRange(pos,pos)}
 }
});
document.addEventListener('submit',async e=>{
 let f=e.target;if(!['record-form','minutes-form','transcript-form','task-form','transfer-form','live-form','live-transfer-form','call-setup-form','admin-company-form','admin-user-form'].includes(f.id))return;
 e.preventDefault();let fd=new FormData(f);
 try{
 if(f.id==='admin-company-form'||f.id==='admin-user-form'){
  await api(f.id==='admin-company-form'?'/admin/companies':'/admin/users','POST',Object.fromEntries(fd));
  await bootstrap();closeModal();render();toast('Cadastro concluído.');
 }
 if(f.id==='record-form'){
  let kind=f.dataset.kind,id=f.dataset.id,old=id?rec(kind,id)?.data:{},d={...old};
  for(let [key,,type] of fieldDefs[kind]){
   let v=fd.get(key);if(type==='multiusers'){d[key]=fd.getAll(key);continue}if(type==='boolean'){d[key]=v==='on';continue}if(v===null)continue;
   d[key]=type==='number'?Number(v):type==='numbers'?String(v).split(',').map(Number):type==='lines'?String(v).split('\n').map(x=>x.trim()).filter(Boolean):v;
  }
  await save(kind,id,d);
 }
 if(f.id==='minutes-form'){let r=rec('meetings',state.meeting);await save('meetings',r.id,{...r.data,summary:fd.get('summary'),decisions:fd.get('decisions')})}
 if(f.id==='transcript-form'){let r=rec('meetings',state.meeting);let segments=r.data.segments.map((s,i)=>({...s,text:fd.get('seg'+i)}));await save('meetings',r.id,{...r.data,segments,corrected:true})}
 if(f.id==='task-form'){
  let r=rec('meetings',state.meeting),seg=r.data.segments||[];
  for(let i of fd.getAll('task').map(Number))await api('/records/tasks','POST',{name:seg[i].text,owner:r.data.owner,contact:r.data.contact,due:fd.get('due'),priority:'Média',status:'Pendente',meeting:r.id,source:r.id+'_'+i});
  await bootstrap();closeModal();render();toast('Tarefas confirmadas sem duplicação.');
 }
 if(f.id==='transfer-form'){let r=rec('meetings',state.meeting);await save('meetings',r.id,{...r.data,owner:fd.get('owner'),transfer:fd.get('owner')})}
 if(f.id==='call-setup-form'){
  callDraft={scene:Number(fd.get('scene')),direction:String(fd.get('direction'))};callRinging();
 }
 if(f.id==='live-transfer-form'){
  let owner=String(fd.get('owner')),r=rec('meetings',liveId);
  if(!r){await bootstrap();r=rec('meetings',liveId)}
  await api('/records/meetings/'+liveId,'PUT',{...r.data,owner,transfer:owner,segments:liveSegments});
  liveOwner=owner;livePanel();updateLive();toast('Responsável atualizado com o contexto.');
 }
 if(f.id==='live-form')await startLive(f);
 }catch(err){toast(err.message);let x=document.querySelector('#form-error');if(x)x.textContent=err.message}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!liveId)closeModal()});
if(location.hash==='#acesso')login();else landing();
window.addEventListener('popstate',()=>{if(location.hash==='#acesso')login();else{state.access=false;render()}});
let simulation=null, demoTiming;
async function simulate(){
 let r=rec('meetings',state.meeting);if(!r)return;
 demoTiming=demoTiming||await fetch('./demo-timing.json').then(r=>r.json());
 let scene=Number(r.data.scene)||0,segs=demoTiming[scene];
 simulation={id:r.id,segs,scene};
 showModal('Simulação de atendimento',`<div class="status-line">${tag('Áudio em português do Brasil','goldtag')} ${tag('Transcrição progressiva')}</div>
 <audio id="sim-audio" controls src="./assets/conversa-${scene}.mp3"></audio>${speedControl("sim-audio")}<button class="btn secondary" data-action="read-simulation" data-reading="false">Ouvir com voz do dispositivo</button>
 <div class="meeting-grid"><section class="panel"><h2>Transcrição ao vivo</h2><div id="sim-transcript" class="transcript"><p class="muted">Reproduza o áudio para iniciar.</p></div></section><section class="panel"><h2>Copiloto</h2><div id="sim-insights"></div><div id="sim-check"></div></section></div>
 <div class="actions">${btn('Encerrar e salvar','finish-simulation','primary','stop')}</div>`,true);
 let a=document.querySelector('#sim-audio');
 a.ontimeupdate=()=>{
  if(!simulation)return;
  let shown=segs.filter(s=>s.start<=a.currentTime);
  document.querySelector('#sim-transcript').innerHTML=shown.map(s=>`<div class="segment"><strong>${esc(s.speaker)}</strong><p>${esc(s.text)}</p></div>`).join('');
  document.querySelector('#sim-insights').innerHTML=analyze(shown).map(x=>`<div class="notice"><strong>${esc(x.topic)}</strong> · ${esc(x.advice)}</div>`).join('');
  document.querySelector('#sim-check').innerHTML=checklist(shown).map(([t,v])=>`<div class="checkrow">${esc(t)} ${tag(v?'Abordado':'Pendente',v?'good':'neutral')}</div>`).join('');
 };
 a.play().catch(()=>{});
}
async function finishSimulation(){
 if(!simulation)return;
 let r=rec('meetings',simulation.id),a=document.querySelector('#sim-audio');
 let segs=simulation.segs.filter(s=>s.start<=(a?.currentTime||0));
 if(!segs.length){toast('Reproduza a conversa antes de salvar.');return}
 await api('/records/meetings/'+r.id,'PUT',{...r.data,status:'Concluída',segments:segs,summary:segs.map(s=>s.text).join(' ').slice(0,1500)});
 simulation=null;await bootstrap();closeModal();render();toast('Simulação salva.');
}
let summaryWorker;
async function localSummary(){
 let r=rec('meetings',state.meeting);if(!r)return;
 showModal('Gerar ata com modelo local',`<p>O modelo será baixado para este dispositivo na primeira execução. O arquivo quantizado pode ocupar centenas de megabytes. A transcrição será processada no navegador.</p><div class="actions">${btn('Baixar e gerar','run-summary','primary','spark')}${btn('Cancelar','close','secondary')}</div>`);
 document.querySelector('[data-action="run-summary"]').onclick=async e=>{
  e.stopPropagation();
  showModal('Processamento local','<p id="summary-progress">Preparando modelo.</p><div class="actions"><button class="btn secondary" id="cancel-summary">Cancelar</button></div>');
  summaryWorker=new Worker('./summary-worker.js',{type:'module'});
  document.querySelector('#cancel-summary').onclick=()=>{summaryWorker.terminate();summaryWorker=null;closeModal()};
  summaryWorker.onmessage=async({data})=>{
   let p=document.querySelector('#summary-progress');
   if(data.type==='progress'&&p)p.textContent=data.message;
   if(data.type==='error'){summaryWorker.terminate();summaryWorker=null;closeModal();toast(data.message)}
   if(data.type==='result'){
    summaryWorker.terminate();summaryWorker=null;
    try{await api('/records/meetings/'+r.id,'PUT',{...r.data,summary:data.text});await bootstrap();closeModal();render();minutes();toast('Ata gerada para revisão.')}catch(err){toast(err.message)}
   }
  };
  summaryWorker.onerror=()=>{summaryWorker?.terminate();summaryWorker=null;closeModal();toast('Falha na execução do modelo local.')};
  summaryWorker.postMessage({text:(r.data.segments||[]).map(s=>s.speaker+': '+s.text).join('\n')});
 };
}
function scopeOptions(){
 let groups=[['seller','Vendedores',rows('users').map(r=>[r.id,r.data.name])],['team','Equipes',rows('teams').map(r=>[r.id,r.data.name])],['channel','Canais',[['Reunião','Reunião'],['Ligação','Ligação']]],['product','Produtos e roteiros',rows('playbooks').map(r=>[r.id,r.data.name])]];
 return groups.map(([type,label,opts])=>`<optgroup label="${label}">${opts.map(([id,n])=>`<option value="${esc(type+':'+id)}" ${state.scope===type+':'+id?'selected':''}>${esc(n)}</option>`).join('')}</optgroup>`).join('');
}
function tasksView(){
 let select=`<select class="field" id="task-view" aria-label="Visualização de tarefas">${[['cards','Cartões'],['board','Kanban'],['calendar','Calendário']].map(([v,n])=>`<option value="${v}" ${state.taskView===v?'selected':''}>${n}</option>`).join('')}</select>`;
 if(state.taskView==='cards')return listCards('tasks','Tarefas','Acompanhe os próximos passos da equipe.',['Pendente','Em andamento','Concluída']).replace('<div class="actions"></div>', '') .replace('<div class="toolbar">','<div class="toolbar">'+select);
 let rs=filtered('tasks'),headHtml=head('Tarefas','Acompanhe os próximos passos da equipe.',select+btn('Nova tarefa','new','primary','plus','data-kind="tasks"'))+toolbar('Buscar tarefas');
 if(state.taskView==='board')return headHtml+`<div class="kanban">${['Pendente','Em andamento','Concluída'].map(st=>`<section class="kanban-col"><h3>${st}</h3>${rs.filter(r=>r.data.status===st).map(r=>`<article class="card"><h3>${esc(r.data.name)}</h3><p class="muted small">${dateFmt(r.data.due)}</p><div class="actions">${btn('Editar','edit','ghost','edit',`data-kind="tasks" data-id="${r.id}"`)}</div></article>`).join('')}</section>`).join('')}</div>`;
 let dates=[...new Set(rs.map(r=>r.data.due||'Sem data'))].sort();
 return headHtml+`<div class="cards">${dates.map(d=>`<section class="card"><h3>${dateFmt(d)}</h3>${rs.filter(r=>(r.data.due||'Sem data')===d).map(r=>`<div class="list-item"><div class="grow"><strong>${esc(r.data.name)}</strong>${tag(r.data.status)}</div>${btn('Editar','edit','ghost','edit',`data-kind="tasks" data-id="${r.id}"`)}</div>`).join('')}</section>`).join('')}</div>`;
}

function speedControl(id){
 return `<label class="speed-label">Velocidade <select class="field audio-speed" data-audio="${id}" aria-label="Velocidade de reprodução">${[0.75,1,1.25,1.5,2].map(n=>`<option value="${n}" ${n===1?'selected':''}>${n}×</option>`).join('')}</select></label>`;
}
let callDraft=null;
function callSetup(){
 let scenes=Array.from({length:6},(_,i)=>rows('meetings').find(r=>r.data.scene===i)).filter(Boolean);
 showModal('Simulador de ligação',`<form id="call-setup-form"><div class="form-grid">
 <label>Direção<select class="field" name="direction"><option value="incoming">Recebida</option><option value="outgoing">Realizada</option></select></label>
 <label>Cenário<select class="field" name="scene">${scenes.map(r=>`<option value="${r.data.scene}">${esc(r.data.name)}</option>`).join('')}</select></label></div>
 <p class="muted small" style="margin-top:12px">A ligação usa áudio demonstrativo e permanece dentro da plataforma.</p>
 <div class="actions"><button class="btn primary">Preparar ligação</button></div></form>`);
}
function callRinging(){
 let r=rows('meetings').find(x=>x.data.scene===callDraft.scene);
 showModal(callDraft.direction==='incoming'?'Ligação recebida':'Ligação realizada',`<p>${esc(name('contacts',r?.data.contact))}</p>
 <div class="actions">${btn(callDraft.direction==='incoming'?'Atender':'Iniciar ligação','call-accept','primary')}${btn('Recusar','call-decline','secondary')}</div>`);
}
async function createCall(status){
 let r=rows('meetings').find(x=>x.data.scene===callDraft.scene);
 if(!r)throw Error('Cenário indisponível.');
 let result=await api('/records/meetings','POST',{name:'Ligação · '+r.data.name,contact:r.data.contact,owner:r.data.owner||'v1',type:'Ligação',status,scene:callDraft.scene,date:nextDue(''),time:new Date().toTimeString().slice(0,5),consent:true,segments:[]});
 await bootstrap();return result.id;
}
async function acceptCall(){
 let id=await createCall('Em andamento');
 state.view='central';state.meeting=id;callDraft=null;closeModal();render();await simulate();
}
async function declineCall(){
 await createCall('Cancelada');callDraft=null;closeModal();render();toast('Ligação recusada e registrada.');
}
