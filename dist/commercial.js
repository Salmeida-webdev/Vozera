export const defaultSteps=[
 'Apresentação','Necessidade','Problema atual','Orçamento','Prazo','Decisor',
 'Solução','Objeções','Condições comerciais','Próximo passo'
];
const patterns=[
 /olá|bom dia|boa tarde|meu nome|prazer/i,
 /necessidade|precisamos|queremos|prioridade|como funciona/i,
 /dificuldade|problema|planilhas|atualmente|hoje/i,
 /orçamento|investimento|reais|valor disponível/i,
 /prazo|dias|amanhã|mês|sexta|segunda/i,
 /sócio|diretor|responsável|decisor|aprova/i,
 /solução|sistema|podemos|integração/i,
 /caro|concorrente|objeção|preço/i,
 /pagamento|condições comerciais|parcelamento|desconto/i,
 /proposta|demonstração|retornar|agendar|enviar/i
];
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const aliases=['apresentacao','necessidade','problema atual','orcamento','prazo','decisor','solucao','objecoes','condicoes comerciais','proximo passo'];
export function evaluateSteps(segments,steps=defaultSteps){
 const text=segments.map(s=>s.text||'').join(' ');
 return steps.map(step=>{
  const i=aliases.indexOf(norm(step));
  return [step,i>=0?patterns[i].test(text):norm(text).includes(norm(step))&&!!norm(step)];
 });
}
export function pendingAdvice(segments,steps=defaultSteps){
 if(!segments.some(s=>s.text?.trim()))return [];
 const advice={'Orçamento':'Pergunte qual faixa de investimento está disponível.','Prazo':'Confirme a data desejada para a contratação.','Decisor':'Pergunte quem participa da decisão.','Próximo passo':'Combine a próxima ação e a data de retorno.'};
 return evaluateSteps(segments,steps).filter(([s,done])=>!done&&advice[s]).map(([s])=>({topic:s,advice:advice[s],evidence:-1})).slice(0,2);
}
export function detectCommand(text){
 const t=norm(text);
 if(/criar (uma )?tarefa|agendar retorno/.test(t))return 'task';
 if(/marcar esta informacao|adicionar ao resumo|registrar (uma )?objecao/.test(t))return 'note';
 if(/pausar assistente/.test(t))return 'pause';
 if(/mostrar assuntos pendentes/.test(t))return 'pending';
 if(/transferir para/.test(t))return 'transfer';
 if(/encerrar reuniao/.test(t))return 'finish';
 return null;
}
export function nextDue(text,now=new Date()){
 let d=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
 let t=norm(text),days=['domingo','segunda','terca','quarta','quinta','sexta','sabado'];
 if(t.includes('depois de amanha'))d.setDate(d.getDate()+2);
 else if(t.includes('amanha'))d.setDate(d.getDate()+1);
 else {
  let n=days.findIndex(x=>t.includes(x));
  if(n>=0)d.setDate(d.getDate()+((n-d.getDay()+7)%7||7));
 }
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function operationStats(meetings,opportunities,tasks, suggestions){
 const done=meetings.filter(r=>r.data.status==='Concluída');
 const duration=done.map(r=>Math.max(0,...(r.data.segments||[]).map(s=>Number(s.end)||0))).filter(Boolean);
 const objections={};
 for(const r of done)for(const [topic,rx] of [['Preço',/caro|preço/i],['Prazo',/prazo|urgente/i],['Aprovação',/sócio|diretor/i],['Concorrência',/concorrente|fornecedor/i]]){
  if(rx.test((r.data.segments||[]).map(s=>s.text).join(' ')))objections[topic]=(objections[topic]||0)+1;
 }
 return {completed:done.length,scheduled:meetings.filter(r=>r.data.status==='Agendada').length,
  calls:done.filter(r=>r.data.type==='Ligação').length,
  average:duration.length?Math.round(duration.reduce((a,b)=>a+b,0)/duration.length):null,
  opportunities:opportunities.length,overdue:tasks.filter(r=>r.data.status!=='Concluída'&&r.data.due&&r.data.due<nextDue('')).length,
  accepted:suggestions.filter(r=>r.data.status==='Aceita').length,
  discarded:suggestions.filter(r=>r.data.status==='Descartada').length,objections};
}
