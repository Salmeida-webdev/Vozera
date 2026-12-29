import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../infra/worker.mjs';
class D1 {
 constructor(){this.db=new DatabaseSync(':memory:');this.db.exec(readFileSync(new URL('../infra/schema.sql',import.meta.url),'utf8').replaceAll('--> statement-breakpoint',''))}
 prepare(sql){
  let args=[],db=this.db;
  return {bind(...a){args=a;return this},async first(){return db.prepare(sql).get(...args)||null},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return db.prepare(sql).run(...args)}};
 }
 async batch(stmts){this.db.exec('BEGIN');try{let r=[];for(let s of stmts)r.push(await s.run());this.db.exec('COMMIT');return r}catch(e){this.db.exec('ROLLBACK');throw e}}
}
const DB=new D1(),origin='https://vozera-inteligencia-comercial.boundlessanchovy32.chatgpt.site';
async function call(path,method='GET',data,token,from=origin){
 let r=await worker.fetch(new Request('https://worker.example'+path,{method,headers:{Origin:from,...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})}),{DB});
 return [r.status,await r.json()];
}
test('isolamento, permissões e persistência',async()=>{
 let [sa,a]=await call('/session','POST',{}),[sb,b]=await call('/session','POST',{});assert.equal(sa,201);assert.equal(sb,201);
 let [,aa]=await call('/bootstrap','GET',null,a.token),[,bb]=await call('/bootstrap','GET',null,b.token);
 assert.ok(aa.rows.length>50);assert.equal(aa.companies.length,3);
 let [st,created]=await call('/records/contacts','POST',{name:'Contato privado A',owner:'v1'},a.token);assert.equal(st,200);
 [,aa]=await call('/bootstrap','GET',null,a.token);[,bb]=await call('/bootstrap','GET',null,b.token);
 assert.ok(aa.rows.some(x=>x.id===created.id));assert.ok(!bb.rows.some(x=>x.id===created.id));
 await call('/context','POST',{role:'gestor',company:'1'},a.token);
 [,aa]=await call('/bootstrap','GET',null,a.token);assert.ok(!aa.rows.some(x=>x.id===created.id));
 assert.equal((await call('/records/contacts/'+created.id,'PUT',{name:'Alterado'},a.token))[0],404);
 await call('/context','POST',{role:'participante',company:'0'},a.token);
 assert.equal((await call('/records/contacts','POST',{name:'Proibido'},a.token))[0],403);
 [,aa]=await call('/bootstrap','GET',null,a.token);assert.ok(aa.rows.every(r=>r.kind==='meetings'&&r.data.shared));
 await call('/context','POST',{role:'gestor',company:'0'},a.token);
 let task={name:'Enviar proposta',source:'m0_2',status:'Pendente'};
 let [,t1]=await call('/records/tasks','POST',task,a.token),[,t2]=await call('/records/tasks','POST',task,a.token);assert.equal(t1.id,t2.id);
 assert.equal((await call('/records/tasks/'+t1.id,'PUT',{...task,status:'Concluída'},a.token))[0],200);
 [,aa]=await call('/bootstrap','GET',null,a.token);assert.equal(aa.rows.find(r=>r.id===t1.id).data.status,'Concluída');
 assert.equal((await call('/bootstrap','GET',null,a.token,'https://evil.example'))[0],403);
 assert.equal((await call('/bootstrap','GET',null,'invalid'))[0],401);
 assert.equal((await call('/reset','POST',{},a.token))[0],200);
 [,aa]=await call('/bootstrap','GET',null,a.token);assert.ok(!aa.rows.some(x=>x.id===created.id));
});

test('participante recebe somente resumo compartilhado e confirma decisões válidas',async()=>{
 let [,session]=await call('/session','POST',{});
 let [,meeting]=await call('/records/meetings','POST',{name:'Reunião teste',shared:true,consent:true,summary:'Resumo autorizado',decisions:'Enviar proposta\nAgendar retorno',segments:[{text:'Trecho privado'}]},session.token);
 let [,privateMeeting]=await call('/records/meetings','POST',{name:'Privada',shared:false,decisions:'Segredo'},session.token);
 await call('/context','POST',{role:'participante',company:'0'},session.token);
 let [,b]=await call('/bootstrap','GET',null,session.token);
 let shared=b.rows.find(x=>x.id===meeting.id);
 assert.equal(shared.data.summary,'Resumo autorizado');
 assert.equal(shared.data.segments,undefined);
 assert.ok(!b.rows.some(x=>x.id===privateMeeting.id));
 assert.equal((await call('/shared/meetings/'+privateMeeting.id+'/confirm','POST',{index:0},session.token))[0],403);
 assert.equal((await call('/shared/meetings/'+meeting.id+'/confirm','POST',{index:99},session.token))[0],400);
 for(let i=0;i<2;i++)assert.equal((await call('/shared/meetings/'+meeting.id+'/confirm','POST',{index:0},session.token))[0],200);
 [,b]=await call('/bootstrap','GET',null,session.token);
 assert.deepEqual(b.rows.find(x=>x.id===meeting.id).data.decisionConfirmations,[0]);
});

test('autenticação real, empresas e permissões não podem ser trocadas pelo cliente',async()=>{
 const pw='SenhaDeTeste@2026';
 let [status,a]=await call('/register','POST',{email:'admin@example.com',password:pw,name:'Admin',company:'Empresa A'});
 assert.equal(status,201);
 let [st,b]=await call('/register','POST',{email:'outro@example.com',password:pw,name:'Outro',company:'Empresa B'});assert.equal(st,201);
 assert.equal((await call('/login','POST',{email:'admin@example.com',password:'errada'}))[0],401);
 let [ls,logged]=await call('/login','POST',{email:'admin@example.com',password:pw});assert.equal(ls,200);
 assert.equal((await call('/admin/companies','POST',{name:'Filial'},a.token))[0],201);
 assert.equal((await call('/admin/users','POST',{name:'Vendedora',email:'v@example.com',password:pw,role:'vendedor',company:'0'},a.token))[0],201);
 let [,vendor]=await call('/login','POST',{email:'v@example.com',password:pw});
 assert.equal((await call('/context','POST',{role:'admin',company:'0'},vendor.token))[0],403);
 assert.equal((await call('/context','POST',{role:'vendedor',company:'1'},vendor.token))[0],403);
 assert.equal((await call('/admin/users','GET',null,vendor.token))[0],403);
 let [,record]=await call('/records/contacts','POST',{name:'Contato A'},vendor.token);
 let [,other]=await call('/bootstrap','GET',null,b.token);assert.ok(!other.rows.some(r=>r.id===record.id));
 assert.equal((await call('/records/contacts/'+record.id,'PUT',{name:'Invadido'},b.token))[0],404);
 assert.equal((await call('/reset','POST',{},a.token))[0],403);
 let [,users]=await call('/admin/users','GET',null,a.token);
 let v=users.users.find(u=>u.email==='v@example.com');
 assert.equal((await call('/admin/users/'+v.id,'PUT',{active:false},a.token))[0],200);
 assert.equal((await call('/bootstrap','GET',null,vendor.token))[0],401);
 assert.equal((await call('/login','POST',{email:'v@example.com',password:pw}))[0],401);
 assert.equal((await call('/logout','POST',{},logged.token))[0],200);
 assert.equal((await call('/bootstrap','GET',null,logged.token))[0],401);
});
test('participante real só acessa reuniões explicitamente compartilhadas',async()=>{
 const password='SenhaDeTeste@2026';
 let [,admin]=await call('/register','POST',{email:'adm2@example.com',password,name:'Admin',company:'Empresa'});
 let [,p]=await call('/admin/users','POST',{name:'Cliente',email:'p@example.com',password,role:'participante',company:'0'},admin.token);
 let [,user]=await call('/login','POST',{email:'p@example.com',password});
 let [,shared]=await call('/records/meetings','POST',{name:'Compartilhada',shared:true,sharedWith:[p.id],summary:'Resumo'},admin.token);
 let [,privateMeeting]=await call('/records/meetings','POST',{name:'Outra',shared:true,sharedWith:[]},admin.token);
 let [,b]=await call('/bootstrap','GET',null,user.token);
 assert.ok(b.rows.some(r=>r.id===shared.id));assert.ok(!b.rows.some(r=>r.id===privateMeeting.id));
});
