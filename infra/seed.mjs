import {scenes} from './scenes.mjs';
import timing from './timing.json' with {type:'json'};
export {scenes};
export const companies=['Vozera Comercial','Horizonte Consultoria','Prisma Negócios'];
export const roles=['admin','gestor','vendedor','analista','participante'];
export const kinds=['contacts','opportunities','meetings','tasks','playbooks','objections','evaluations','suggestions','feedback','teams','users','settings'];
const iso=(offset)=>{let d=new Date();d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10)};
export function seed(company=0){
 let rows=[];let add=(kind,id,data)=>rows.push({kind,id,data});
 const people=['Ana Martins','Pedro Almeida','Luiza Ribeiro','Bruno Ferreira','Carla Mendes','Diego Santos'];
 people.forEach((name,i)=>add('users','v'+(i+1),{name,team:'e'+(i%2+1),role:'vendedor',active:true}));
 ['Equipe Consultiva','Equipe de Expansão'].forEach((name,i)=>add('teams','e'+(i+1),{name,leader:people[i]}));
 const names=['Marina Costa','Rafael Lima','Beatriz Nunes','André Rocha','Camila Alves','Lucas Ferreira','Juliana Melo','Felipe Dias','Renata Borges','Paulo Vieira','Clara Souza','Mateus Alves','Alice Freitas','Gabriel Neri','Bianca Ramos','Thiago Reis','Helena Prado','Vitor Castro'];
 const orgs=['Atlas Gestão','Horizonte Serviços','Norte Consultoria','Vértice Imóveis','Prisma Marketing','Aurora Digital','Cobalto Logística','Vereda Educação','Solidez Gestão'];
 names.forEach((name,i)=>add('contacts','c'+i,{name,company:orgs[i%9],email:'contato'+i+'@example.com',phone:'',segment:['Serviços','Tecnologia','Consultoria'][i%3],source:['Indicação','Site','Prospecção'][i%3],owner:'v'+(i%6+1),notes:'Contato demonstrativo'}));
 const stages=['Qualificação','Diagnóstico','Proposta','Negociação','Concluída'];
 names.slice(0,15).forEach((name,i)=>add('opportunities','o'+i,{name:'Projeto '+orgs[i%9],contact:'c'+i,owner:'v'+(i%6+1),value:12000+3500*(i%8),stage:stages[i%5],probability:[20,40,60,80,100][i%5],due:iso(i+2),notes:'Oportunidade demonstrativa'}));
 for(let i=0;i<12;i++){
  let s=scenes[i%6], t=timing[i%6];
  add('meetings','m'+i,{name:s.title+(i>=6?' · revisão':''),contact:'c'+(i%6),owner:'v'+(i%6+1),type:s.type,status:i<6?'Concluída':'Agendada',date:iso(i<6?-i-1:i-5),time:'10:30',scene:i%6,topic:s.topic,consent:true,segments:i<6?t:[],summary:i<6?s.lines[s.lines.length-1][1]:'',shared:i===0});
 }
 for(let i=0;i<12;i++)add('tasks','t'+i,{name:['Enviar proposta comercial','Confirmar demonstração','Retornar ao cliente','Revisar integração'][i%4],owner:'v'+(i%6+1),contact:'c'+(i%6),due:iso(i%7-1),priority:i%3===0?'Alta':'Média',status:['Pendente','Em andamento','Concluída'][i%3],meeting:'m'+(i%6),source:'seed-'+i});
 const play=['Venda de sistemas personalizados','Planos por assinatura','Consultoria empresarial','Atendimento imobiliário','Serviços de marketing','Renovação de contratos','Recuperação de oportunidades','Qualificação inicial'];
 play.forEach((name,i)=>add('playbooks','p'+i,{name,objective:'Qualificar necessidades e definir próximos passos',product:name,status:'Publicado',version:1,steps:['Apresentação','Necessidade','Orçamento','Prazo','Decisor','Solução','Objeções','Próximo passo'],weights:[10,20,15,15,15,10,15]}));
 const obj=[['Preço','Achei caro','Investigue o valor esperado e os critérios de comparação.'],['Prazo','Preciso mais rápido','Confirme a data limite e as prioridades.'],['Concorrência','Outro fornecedor','Pergunte quais critérios estão sendo comparados.'],['Aprovação','Preciso falar com o sócio','Identifique quem participa da decisão.'],['Confiança','Tive uma experiência ruim','Explore o que aconteceu e apresente evidências.'],['Orçamento','Não tenho orçamento','Investigue a faixa disponível e o momento de compra.']];
 obj.forEach(([name,phrase,advice],i)=>add('objections','b'+i,{name,phrase,advice,status:'Ativa',uses:0}));
 for(let i=0;i<6;i++){
  add('evaluations','e'+i,{name:'Avaliação · '+scenes[i].title,meeting:'m'+i,owner:'v'+(i+1),scores:[8,16,10,12,11,8,12],status:'Revisão',notes:'Pontuação demonstrativa para revisão humana.'});
  add('suggestions','s'+i,{name:obj[i][2],meeting:'m'+i,topic:obj[i][0],status:'Pendente',owner:'v'+(i+1)});
 }
 add('settings','default',{name:companies[company],weights:[10,20,15,15,15,10,15],model:'Whisper local + regras contextuais',timezone:'America/Sao_Paulo'});
 return rows;
}
