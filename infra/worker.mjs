import {seed,companies,roles,kinds} from './seed.mjs';
const allowedFields={
 contacts:['name','company','email','phone','segment','source','owner','notes'],
 opportunities:['name','contact','owner','value','stage','probability','due','notes'],
 meetings:['name','contact','owner','type','status','date','time','scene','topic','consent','segments','summary','shared','playbook','transfer','decisions','corrected','sharedWith'],
 tasks:['name','owner','contact','due','priority','status','meeting','source'],
 playbooks:['name','objective','product','status','version','steps','weights'],
 objections:['name','phrase','advice','status','uses'],
 evaluations:['name','meeting','owner','scores','status','notes'],
 suggestions:['name','meeting','topic','status','owner','latency','evidence'],
 feedback:['name','meeting','owner','notes','offset','status'],
 teams:['name','leader'],users:['name','team','role','active'],
 settings:['name','weights','model','timezone']
};
const writable={
 admin:kinds,gestor:['contacts','opportunities','meetings','tasks','playbooks','objections','evaluations','suggestions','feedback','teams'],
 vendedor:['contacts','opportunities','meetings','tasks','suggestions'],
 analista:['evaluations','feedback','suggestions'],participante:[]
};
const uuid=()=>crypto.randomUUID();
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(b=>b.toString(16).padStart(2,'0')).join('');
const json=(o,status=200,origin='')=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','access-control-allow-origin':origin,'vary':'Origin','access-control-allow-methods':'GET,POST,PUT,DELETE,OPTIONS','access-control-allow-headers':'authorization,content-type','access-control-max-age':'86400'}});
const validOrigin=o=>{try{let u=new URL(o);return ['https://vozera.netlify.app','https://vozera-inteligencia-comercial.boundlessanchovy32.chatgpt.site'].includes(o)||(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname))}catch{return false}};
const fail=(m,s=400)=>{let e=new Error(m);e.status=s;throw e};
async function body(req){let raw=await req.text();if(raw.length>100000)fail('Conteúdo muito grande',413);try{return JSON.parse(raw||'{}')}catch{fail('JSON inválido')}}
function tenant(s){return s.workspace+':'+s.company}
async function seedTenant(db,t,i){
 let rows=seed(i);
 return db.prepare('INSERT OR IGNORE INTO records(tenant,kind,id,data,updated_at) SELECT ?,json_extract(value,\'$.kind\'),json_extract(value,\'$.id\'),json_extract(value,\'$.data\'),? FROM json_each(?)').bind(t,Date.now(),JSON.stringify(rows)).run();
}
function visible(r,s){
 if(s.role==='participante')return r.kind==='meetings'&&r.data.shared===true&&(!s.user_id||(Array.isArray(r.data.sharedWith)&&r.data.sharedWith.includes(s.user_id)));
 if(s.role==='vendedor'&&['contacts','opportunities','meetings','tasks','suggestions','evaluations','feedback'].includes(r.kind))return r.data.owner===(s.user_id||'v1');
 return true;
}
async function audit(db,t,s,action,kind,id){return db.prepare('INSERT INTO audit VALUES(?,?,?,?,?,?,?)').bind(uuid(),t,action,kind,id,s.role,Date.now())}

const enc=new TextEncoder();
const hex=a=>Array.from(new Uint8Array(a)).map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/.{2}/g)||[],x=>parseInt(x,16));
async function passwordKey(password,salt){
 let k=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:unhex(salt),iterations:100000,hash:'SHA-256'},k,256));
}
async function makePassword(password){let salt=hex(crypto.getRandomValues(new Uint8Array(16)));return salt+':'+await passwordKey(password,salt)}
async function verifyPassword(password,stored){
 if(typeof stored!=='string'||!stored.includes(':'))return false;
 let [salt,expected]=stored.split(':'),actual=await passwordKey(password,salt),diff=actual.length^expected.length;
 for(let i=0;i<actual.length;i++)diff|=actual.charCodeAt(i)^(expected.charCodeAt(i)||0);
 return diff===0;
}
function credentials(b){
 let email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||password.length<12||password.length>128)fail('Informe e-mail válido e senha de 12 a 128 caracteres');
 return {email,password};
}
async function limit(db,key,max,seconds){
 let now=Date.now(),bucket=await hash(key);
 let q=await db.prepare('INSERT INTO auth_limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=CASE WHEN expires_at<=? THEN 1 ELSE count+1 END,expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING count').bind(bucket,now+seconds*1000,now,now).first();
 if(q.count>max)fail('Muitas tentativas. Tente novamente mais tarde',429);
}
async function realSession(db,u){
 let token=uuid()+uuid(),th=await hash(token),now=Date.now();
 await db.batch([db.prepare('INSERT INTO sessions VALUES(?,?,?,?,?,?)').bind(th,u.workspace,u.role,u.company,now,now+12*3600000),db.prepare('INSERT INTO session_identity VALUES(?,?)').bind(th,u.id)]);
 return {token,role:u.role,company:u.company};
}
async function companyNames(db,s){
 if(!s.user_id)return companies;
 let r=await db.prepare('SELECT id,name FROM auth_companies WHERE workspace=? ORDER BY CAST(id AS INTEGER)').bind(s.workspace).all();
 return r.results.map(x=>s.role==='admin'||x.id===s.company?x.name:null);
}
function cleanName(v){let n=String(v||'').trim();if(!n||n.length>120)fail('Informe um nome de até 120 caracteres');return n}
export default {async fetch(req,env){
 const origin=req.headers.get('Origin')||'';
 if(!validOrigin(origin))return json({error:'Origem não autorizada'},403);
 const reply=(o,s=200)=>json(o,s,origin);
 if(req.method==='OPTIONS')return reply({});
 try{
  const u=new URL(req.url),p=u.pathname.split('/').filter(Boolean),db=env.DB;
  if(p[0]==='health'&&req.method==='GET'){await db.prepare('SELECT 1').first();return reply({ok:true})}
  if(p[0]==='register'&&req.method==='POST'){
   await limit(db,'register-global',50,86400);
   let b=await body(req),{email,password}=credentials(b),name=cleanName(b.name),company=cleanName(b.company);
   if(await db.prepare('SELECT id FROM auth_users WHERE email=?').bind(email).first())fail('Não foi possível cadastrar este acesso',409);
   let workspace='real_'+uuid(),id=uuid(),pw=await makePassword(password),now=Date.now();
   await db.batch([
    db.prepare('INSERT INTO auth_users VALUES(?,?,?,?,?,?,?,1)').bind(id,workspace,email,pw,name,'admin','0'),
    db.prepare('INSERT INTO auth_companies VALUES(?,?,?)').bind(workspace,'0',company),
    db.prepare('INSERT INTO records VALUES(?,?,?,?,?)').bind(workspace+':0','users',id,JSON.stringify({name,role:'admin',active:true}),now),
    db.prepare('INSERT INTO records VALUES(?,?,?,?,?)').bind(workspace+':0','settings','default',JSON.stringify({name:company,timezone:'America/Sao_Paulo',model:'Whisper local + regras contextuais',weights:[10,20,15,15,15,10,15]}),now)
   ]);
   return reply(await realSession(db,{workspace,id,role:'admin',company:'0'}),201);
  }
  if(p[0]==='login'&&req.method==='POST'){
   let b=await body(req),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
   await limit(db,'login:'+email,12,900);
   if(password.length>128||email.length>254)fail('Credenciais inválidas',401);
   let u=await db.prepare('SELECT * FROM auth_users WHERE email=? AND active=1').bind(email).first();
   if(!u||!await verifyPassword(password,u.password_hash))fail('Credenciais inválidas',401);
   return reply(await realSession(db,u));
  }
  if(p[0]==='session'&&req.method==='POST'){
   let day=new Date().toISOString().slice(0,10);
   let q=await db.prepare('INSERT INTO quotas(day,count) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET count=count+1 WHERE count<50 RETURNING count').bind(day).first();
   if(!q)fail('Limite diário de demonstrações atingido',429);
   let token=uuid()+uuid(),workspace=uuid(),now=Date.now();
   await db.prepare('INSERT INTO sessions VALUES(?,?,?,?,?,?)').bind(await hash(token),workspace,'gestor','0',now,now+30*24*3600000).run();
   for(let i=0;i<3;i++)await seedTenant(db,workspace+':'+i,i);
   return reply({token,role:'gestor',company:'0',companies,roles},201)
  }
  const token=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
  if(!/^[a-f0-9-]{72}$/.test(token))fail('Sessão inválida',401);
  let s=await db.prepare('SELECT * FROM sessions WHERE token_hash=? AND expires_at>?').bind(await hash(token),Date.now()).first();
  if(!s)fail('Sessão expirada',401);
  let identity=await db.prepare('SELECT u.id,u.role,u.company,u.active FROM session_identity i JOIN auth_users u ON u.id=i.user_id WHERE i.token_hash=?').bind(s.token_hash).first();
  if(s.workspace.startsWith('real_')&&!identity)fail('Sessão inválida',401);
  if(identity){if(!identity.active||identity.role!==s.role)fail('Sessão inválida',401);s.user_id=identity.id;}
  let t=tenant(s);
  if(p[0]==='logout'&&req.method==='POST'){
   await db.batch([db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(s.token_hash),db.prepare('DELETE FROM session_identity WHERE token_hash=?').bind(s.token_hash)]);
   return reply({ok:true});
  }
  if(p[0]==='admin'&&(!s.user_id||s.role!=='admin'))fail('Permissão insuficiente',403);
  if(p[0]==='admin'&&s.user_id&&s.role==='admin'){
   if(p[1]==='companies'&&req.method==='POST'){
    let b=await body(req),name=cleanName(b.name);
    let next=await db.prepare('SELECT COALESCE(MAX(CAST(id AS INTEGER)),-1)+1 AS n FROM auth_companies WHERE workspace=?').bind(s.workspace).first(),id=String(next.n);
    if(next.n>=100)fail('Limite de empresas atingido',409);
    await db.batch([db.prepare('INSERT INTO auth_companies VALUES(?,?,?)').bind(s.workspace,id,name),
     db.prepare('INSERT INTO records VALUES(?,?,?,?,?)').bind(s.workspace+':'+id,'settings','default',JSON.stringify({name,timezone:'America/Sao_Paulo'}),Date.now()),
     db.prepare('INSERT INTO records VALUES(?,?,?,?,?)').bind(s.workspace+':'+id,'users',s.user_id,JSON.stringify({name:'Administrador',role:'admin',active:true}),Date.now())]);
    return reply({id},201);
   }
   if(p[1]==='users'&&req.method==='GET'){
    let r=await db.prepare('SELECT id,name,email,role,company,active FROM auth_users WHERE workspace=? ORDER BY name').bind(s.workspace).all();
    return reply({users:r.results});
   }
   if(p[1]==='users'&&p[2]&&req.method==='PUT'){
    let b=await body(req),u=await db.prepare('SELECT * FROM auth_users WHERE id=? AND workspace=?').bind(p[2],s.workspace).first();
    if(!u)fail('Usuário não encontrado',404);
    if(u.id===s.user_id)fail('Não é possível desativar o próprio acesso');
    if(typeof b.active!=='boolean')fail('Status inválido');
    await db.batch([db.prepare('UPDATE auth_users SET active=? WHERE id=? AND workspace=?').bind(b.active?1:0,u.id,s.workspace),
     db.prepare('DELETE FROM sessions WHERE token_hash IN (SELECT token_hash FROM session_identity WHERE user_id=?)').bind(u.id),
     db.prepare('DELETE FROM session_identity WHERE user_id=?').bind(u.id)]);
    let old=await db.prepare('SELECT data FROM records WHERE tenant=? AND kind=? AND id=?').bind(s.workspace+':'+u.company,'users',u.id).first();
    if(old){let d=JSON.parse(old.data);d.active=b.active;await db.prepare('UPDATE records SET data=?,updated_at=? WHERE tenant=? AND kind=? AND id=?').bind(JSON.stringify(d),Date.now(),s.workspace+':'+u.company,'users',u.id).run()}
    return reply({ok:true});
   }
   if(p[1]==='users'&&req.method==='POST'){
    let b=await body(req),{email,password}=credentials(b),name=cleanName(b.name),role=b.role,company=String(b.company);
    if(!roles.includes(role)||!await db.prepare('SELECT id FROM auth_companies WHERE workspace=? AND id=?').bind(s.workspace,company).first())fail('Perfil ou empresa inválidos');
    if(await db.prepare('SELECT id FROM auth_users WHERE email=?').bind(email).first())fail('Não foi possível cadastrar este acesso',409);
    let id=uuid(),pw=await makePassword(password);
    await db.batch([db.prepare('INSERT INTO auth_users VALUES(?,?,?,?,?,?,?,1)').bind(id,s.workspace,email,pw,name,role,company),
     db.prepare('INSERT INTO records VALUES(?,?,?,?,?)').bind(s.workspace+':'+company,'users',id,JSON.stringify({name,role,active:true}),Date.now())]);
    return reply({id},201);
   }
  }
  if(p[0]==='context'&&req.method==='POST'){
   let b=await body(req);
   if(s.user_id){
    let company=String(b.company),exists=await db.prepare('SELECT id FROM auth_companies WHERE workspace=? AND id=?').bind(s.workspace,company).first();
    if(b.role!==s.role||!exists||(s.role!=='admin'&&company!==s.company))fail('Permissão insuficiente',403);
   }else if(!roles.includes(b.role)||!['0','1','2'].includes(String(b.company)))fail('Contexto inválido');
   await db.prepare('UPDATE sessions SET role=?,company=? WHERE token_hash=?').bind(b.role,String(b.company),s.token_hash).run();
   return reply({role:b.role,company:String(b.company),companies:await companyNames(db,s),roles})
  }
  if(p[0]==='bootstrap'&&req.method==='GET'){
   let result=await db.prepare('SELECT kind,id,data,updated_at FROM records WHERE tenant=? ORDER BY updated_at DESC LIMIT 1500').bind(t).all();
   let rows=result.results.map(r=>({...r,data:JSON.parse(r.data)})).filter(r=>visible(r,s));
   let logs=s.role==='participante'?[]:(await db.prepare('SELECT action,kind,record_id,role,created_at FROM audit WHERE tenant=? ORDER BY created_at DESC LIMIT 60').bind(t).all()).results;
   if(s.role==='participante')rows=rows.map(r=>{
    let d=r.data;
    return {...r,data:{name:d.name,date:d.date,time:d.time,type:d.type,status:d.status,shared:true,
     consent:d.consent===true,summary:d.summary||'',decisions:d.decisions||'',decisionConfirmations:d.decisionConfirmations||[],
     ...(Number.isInteger(d.scene)?{scene:d.scene}:{})}};
   });
   return reply({rows,logs,role:s.role,company:s.company,companies:await companyNames(db,s),roles,authenticated:!!s.user_id,userId:s.user_id||'v1'});
  }
  if(p[0]==='shared'&&p[1]==='meetings'&&p[3]==='confirm'&&req.method==='POST'){
   if(s.role!=='participante')fail('Permissão insuficiente',403);
   let id=p[2],row=await db.prepare('SELECT data FROM records WHERE tenant=? AND kind=? AND id=?').bind(t,'meetings',id).first();
   if(!row)fail('Registro não encontrado',404);
   let d=JSON.parse(row.data);if(!visible({kind:'meetings',data:d},s)||d.shared!==true)fail('Permissão insuficiente',403);
   let b=await body(req),lines=String(d.decisions||'').split('\n').map(x=>x.trim()).filter(Boolean);
   if(!Number.isInteger(b.index)||b.index<0||b.index>=lines.length)fail('Decisão inválida');
   d.decisionConfirmations=[...new Set([...(d.decisionConfirmations||[]),b.index])];
   await db.batch([db.prepare('UPDATE records SET data=?,updated_at=? WHERE tenant=? AND kind=? AND id=?').bind(JSON.stringify(d),Date.now(),t,'meetings',id),await audit(db,t,s,'confirmar','meetings',id)]);
   return reply({ok:true});
  }
  if(p[0]==='reset'&&req.method==='POST'){
   if(s.user_id)fail('Restauração disponível apenas na demonstração',403);
   if(s.role!=='admin'&&s.role!=='gestor')fail('Permissão insuficiente',403);
   for(let i=0;i<3;i++){
    let ti=s.workspace+':'+i;
    await db.batch([db.prepare('DELETE FROM records WHERE tenant=?').bind(ti),db.prepare('DELETE FROM audit WHERE tenant=?').bind(ti)]);
    await seedTenant(db,ti,i);
   }return reply({ok:true})
  }
  if(p[0]==='records'){
   let kind=p[1],id=p[2];if(s.user_id&&kind==='users')fail('Use a administração de acessos',403);if(!kinds.includes(kind)||!writable[s.role].includes(kind))fail('Permissão insuficiente',403);
   if(id&&!/^[a-zA-Z0-9_-]{1,100}$/.test(id))fail('Identificador inválido');
   let old=id?await db.prepare('SELECT data FROM records WHERE tenant=? AND kind=? AND id=?').bind(t,kind,id).first():null;
   if(old&&!visible({kind,data:JSON.parse(old.data)},s))fail('Permissão insuficiente',403);
   if(req.method==='DELETE'&&id){
    if(!old)fail('Registro não encontrado',404);
    await db.batch([db.prepare('DELETE FROM records WHERE tenant=? AND kind=? AND id=?').bind(t,kind,id),await audit(db,t,s,'excluir',kind,id)]);return reply({ok:true})
   }
   if((req.method==='POST'&&!id)||(req.method==='PUT'&&id)){
    if(req.method==='PUT'&&!old)fail('Registro não encontrado',404);
    let b=await body(req),data={};
    for(let k of allowedFields[kind])if(b[k]!==undefined){
     let v=b[k];if(typeof v==='string')v=v.slice(0,12000);
     if(typeof v==='number'&&!Number.isFinite(v))fail('Número inválido');
     data[k]=v;
    }
    if(typeof data.name!=='string'||!data.name.trim())fail('Informe o nome');
    if(data.value!==undefined&&(!Number.isFinite(Number(data.value))||Number(data.value)<0))fail('Valor inválido');
    if(data.probability!==undefined&&(!Number.isFinite(Number(data.probability))||Number(data.probability)<0||Number(data.probability)>100))fail('Probabilidade inválida');
    if(data.sharedWith!==undefined&&(!Array.isArray(data.sharedWith)||data.sharedWith.length>100||data.sharedWith.some(x=>typeof x!=='string')))fail('Participantes inválidos');
    if(data.segments!==undefined&&(!Array.isArray(data.segments)||data.segments.length>1000))fail('Transcrição inválida');
    if(data.scores!==undefined&&(!Array.isArray(data.scores)||data.scores.length!==7||data.scores.some(n=>!Number.isFinite(Number(n))||Number(n)<0)||data.scores.reduce((a,n)=>a+Number(n),0)>100))fail('Pontuação inválida');
    if(req.method==='POST'&&!(kind==='tasks'&&data.source)){
     let count=await db.prepare('SELECT COUNT(*) AS n FROM records WHERE tenant=? AND kind=?').bind(t,kind).first();
     if(count.n>=400)fail('Limite de registros deste módulo atingido',409);
    }
    if(kind==='meetings'&&old){
     let previous=JSON.parse(old.data);
     if(previous.decisions===data.decisions&&previous.decisionConfirmations)data.decisionConfirmations=previous.decisionConfirmations;
    }
    if(s.role==='vendedor'){data.owner=s.user_id||'v1';}
    if(kind==='meetings'&&data.status==='Em andamento'&&data.consent!==true)fail('Consentimento obrigatório');
    if(req.method==='POST'&&kind==='tasks'&&data.source){id='task_'+String(data.source).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,85)}
    id=id||uuid();let now=Date.now();
    if(req.method==='POST'&&kind==='tasks'&&data.source){
     await db.prepare('INSERT OR IGNORE INTO records VALUES(?,?,?,?,?)').bind(t,kind,id,JSON.stringify(data),now).run();
    }else{
     await db.batch([db.prepare('INSERT INTO records VALUES(?,?,?,?,?) ON CONFLICT(tenant,kind,id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at').bind(t,kind,id,JSON.stringify(data),now),await audit(db,t,s,req.method==='POST'?'criar':'editar',kind,id)]);
    }return reply({id,data})
   }
  }
  fail('Rota não encontrada',404);
 }catch(e){return reply({error:e.status?e.message:'Falha ao processar a solicitação'},e.status||500)}
}};
