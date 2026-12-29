import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateSteps,pendingAdvice,detectCommand,nextDue,operationStats} from '../dist/commercial.js';

test('roteiro usa a fala disponível e critérios personalizados',()=>{
 let seg=[{text:'Olá. Precisamos de um sistema. Nosso orçamento é de dez mil reais.'}];
 assert.deepEqual(evaluateSteps(seg,['Apresentação','Orçamento','Prazo','Integração SAP']),[
  ['Apresentação',true],['Orçamento',true],['Prazo',false],['Integração SAP',false]
 ]);
 assert.ok(pendingAdvice(seg,['Orçamento','Prazo']).every(x=>x.topic==='Prazo'));
 assert.deepEqual(pendingAdvice([]),[]);
});
test('comandos e prazos em português',()=>{
 assert.equal(detectCommand('Criar uma tarefa para amanhã'),'task');
 assert.equal(detectCommand('Transferir para o supervisor'),'transfer');
 assert.equal(detectCommand('Pausar assistente'),'pause');
 assert.equal(detectCommand('Encerrar reunião'),'finish');
 assert.equal(detectCommand('Olá, tudo bem?'),null);
 let d=new Date(2026,11,29,12);
 assert.equal(nextDue('retornar sexta-feira',d),'2027-01-01');
 assert.equal(nextDue('depois de amanhã',d),'2026-12-31');
 assert.equal(nextDue('amanhã',d),'2026-12-30');
});
test('indicadores refletem registros e ausência de duração',()=>{
 let m=[{data:{status:'Concluída',type:'Ligação',segments:[{text:'Achei caro',end:60}]}},{data:{status:'Agendada'}}];
 let s=operationStats(m,[{}],[{data:{status:'Pendente',due:'2020-01-01'}}],[{data:{status:'Aceita'}},{data:{status:'Descartada'}}]);
 assert.equal(s.calls,1);assert.equal(s.average,60);assert.equal(s.scheduled,1);
 assert.equal(s.overdue,1);assert.equal(s.accepted,1);assert.equal(s.discarded,1);assert.equal(s.objections['Preço'],1);
 assert.equal(operationStats([],[],[],[]).average,null);
});
