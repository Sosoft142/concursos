import test from 'node:test';
import assert from 'node:assert/strict';
import {filterContests, nextDeadline, registrationDate, registrationStart, registrationEnd, agendaSteps} from '../dist/src/catalog.js';
import {gestureAxis, completesSwipe} from '../dist/src/gestures.js';

const contests = [
  {id:'a',titulo:'Fundação de Educação',cargo:'Técnico Administrativo',banca:'Cebraspe',nivel:'Médio',inscrita:true,prova:'2026-11-15'},
  {id:'b',titulo:'Instituto de Pesquisa',cargo:'Analista de Sociologia',banca:'FGV',nivel:'Superior',inscrita:false,inscAte:'2026-11-09',prova:'2026-12-10'},
  {id:'c',titulo:'Tribunal',cargo:'Técnico',inscrita:false,inscAte:'2026-10-01',prova:'2026-10-30'}
];
test('busca aceita acentos, caixa, espaços e termos em campos diferentes',()=>{
  assert.deepEqual(filterContests(contests,{query:'  EDUCACAO medio  '}).map(c=>c.id),['a']);
  assert.deepEqual(filterContests(contests,{query:'sociologia FGV'}).map(c=>c.id),['b']);
});
test('filtro de inscrição combina com busca sem alterar os concursos',()=>{
  const before=structuredClone(contests);
  assert.equal(filterContests(contests,{filter:'registered'}).length,1);
  assert.equal(filterContests(contests,{filter:'watching',query:'técnico'}).length,1);
  assert.equal(filterContests(contests,{query:'inexistente'}).length,0);
  assert.deepEqual(contests,before);
});
test('próximo prazo prioriza inscrição pendente e ignora datas vencidas',()=>{
  const next=nextDeadline(contests,'2026-11-06',c=>c.inscAte);
  assert.equal(next.kind,'registration');assert.equal(next.contest.id,'b');
});
test('inscrição cumprida deixa a prova como próximo prazo',()=>{
  const next=nextDeadline([{...contests[1],inscrita:true}],'2026-11-06',c=>c.inscAte);
  assert.equal(next.kind,'exam');assert.equal(next.date,'2026-12-10');
});
test('prazo de hoje é preservado e lista sem datas futuras não inventa prazo',()=>{
  assert.equal(nextDeadline([contests[1]],'2026-11-09',c=>c.inscAte).date,'2026-11-09');
  assert.equal(nextDeadline([contests[2]],'2026-11-06',c=>c.inscAte),null);
});
test('gesto exige intenção horizontal e mantém rolagem vertical',()=>{
  assert.equal(gestureAxis(4,3),null);
  assert.equal(gestureAxis(20,80),'vertical');
  assert.equal(gestureAxis(18,17),'vertical');
  assert.equal(gestureAxis(-60,12),'horizontal');
});
test('gestos curtos retornam à aba e arraste ou impulso completam navegação',()=>{
  assert.equal(completesSwipe(20,390,50),false);
  assert.equal(completesSwipe(-110,390,1000),true);
  assert.equal(completesSwipe(-60,390,100),true);
  assert.equal(completesSwipe(60,390,600),false);
  assert.equal(completesSwipe(84,320,700),true);
});
test('busca reflete edição em objeto já consultado e substituição de ficha',()=>{
  const contest={titulo:'Fundação Educação',cargo:'Técnico'};
  assert.equal(filterContests([contest],{query:'educacao'}).length,1);
  contest.titulo='Instituto de Estatística';contest.cargo='Recenseador';
  assert.equal(filterContests([contest],{query:'educacao'}).length,0);
  assert.equal(filterContests([contest],{query:'estatistica recenseador'}).length,1);
  assert.equal(filterContests([{...contest,titulo:'Tribunal'}],{query:'estatistica'}).length,0);
});
test('empate de prazo prioriza inscrição e mantém ordem estável entre concursos',()=>{
  const contests=[{id:'prova',prova:'2026-12-01'},{id:'primeiro',inscAte:'2026-12-01'},{id:'segundo',inscAte:'2026-12-01'}];
  assert.equal(nextDeadline(contests,'2026-11-06',c=>c.inscAte).contest.id,'primeiro');
});

const seedf = {id:'seedf',prova:'2027-06-06',inscAte:'2027-03-08',cronograma:[
  {label:'Início do pedido de isenção',end:'2027-01-07'},
  {label:'Início das inscrições — 10h',end:'2027-01-26'},
  {label:'Fim das inscrições — 23h',end:'2027-03-08'},
  {label:'Resultado preliminar das inscrições',end:'2027-03-29'}
]};
test('ficha SEEDF já importada mostra a abertura até a data inicial e depois o encerramento',()=>{
  assert.equal(registrationStart(seedf),'2027-01-26');
  assert.deepEqual(registrationDate(seedf,'2026-12-22'),{date:'2027-01-26',kind:'registration-open'});
  assert.deepEqual(registrationDate(seedf,'2027-01-25'),{date:'2027-01-26',kind:'registration-open'});
  assert.deepEqual(registrationDate(seedf,'2027-01-26'),{date:'2027-03-08',kind:'registration'});
  assert.deepEqual(registrationDate(seedf,'2027-03-09'),{date:'2027-03-08',kind:'registration'});
  assert.equal(registrationDate({...seedf,inscrita:true},'2026-12-22'),null);
  assert.equal(nextDeadline([seedf],'2026-12-22').kind,'registration-open');
  assert.equal(nextDeadline([seedf],'2027-03-09').kind,'exam');
});
test('campos explícitos têm prioridade e prazos ambíguos não são usados',()=>{
  assert.equal(registrationStart({...seedf,inscInicio:'2027-01-27'}),'2027-01-27');
  assert.equal(registrationEnd({...seedf,inscAte:''}),'2027-03-08');
  const ambiguous={cronograma:[{label:'Resultado das inscrições',end:'2027-01-07'},{label:'Isenção de inscrição',end:'2027-01-10'},{label:'Pagamento da inscrição até',end:'2027-01-12'}]};
  assert.equal(registrationStart(ambiguous),'');
  assert.equal(registrationEnd(ambiguous),'');
  assert.equal(registrationDate(ambiguous,'2026-12-22'),null);
  assert.equal(registrationDate({inscAte:'2027-03-08'},'2026-12-22').kind,'registration');
  assert.deepEqual(registrationDate({inscInicio:'2027-02-01'},'2026-12-22'),{date:'2027-02-01',kind:'registration-open'});
});
test('quando há só abertura já passada, não implica que as inscrições continuam abertas',()=>{
  assert.deepEqual(registrationDate({inscInicio:'2026-11-02'},'2026-12-22'),{date:'2026-11-02',kind:'registration-started'});
  assert.equal(nextDeadline([{inscInicio:'2026-11-02'}],'2026-12-22'),null);
  assert.equal(registrationDate({inscInicio:'2027-03-09',inscAte:'2027-03-08'},'2026-12-22').kind,'registration');
});

test('agenda mostra um próximo passo para cada concurso ativo, ordenado sem alterar dados',()=>{
 const rows=[{id:'anpd',inscInicio:'2026-12-28',inscAte:'2027-01-25',prova:'2027-04-18',cronograma:[{label:'Início das inscrições e da isenção',end:'2026-12-28'}]},
  seedf,{id:'cofen',inscAte:'2027-01-11',prova:'2027-02-28'},{id:'empty'},
  {id:'past',prova:'2026-11-10'},{id:'archived',arquivado:true,prova:'2026-12-23'}];
 const before=structuredClone(rows);
 const agenda=agendaSteps(rows,'2026-12-23');
 assert.deepEqual(agenda.map(({contest,step})=>[contest.id,step?.date]),[
 ['anpd','2026-12-28'],['seedf','2027-01-07'],['cofen','2027-01-11'],['empty',undefined],['past',undefined]]);
 assert.match(agenda[0].step.label,/isenção/);
 assert.match(agenda[1].step.label,/isenção/);
 assert.deepEqual(rows,before);
});
test('agenda ignora inscrição cumprida e continua após a prova com resultados e próximas etapas',()=>{
 const c={id:'selecao',inscrita:true,inscInicio:'2026-12-28',inscAte:'2027-01-25',prova:'2027-04-18',cronograma:[
 {label:'Início do pedido de isenção',end:'2026-12-28'},
 {label:'Início das inscrições e da isenção',end:'2026-12-28'},
 {label:'Fim das inscrições',end:'2027-01-25'},
 {label:'Prova objetiva',end:'2027-04-18',exam:true},
 {label:'Resultado definitivo',end:'2027-05-19'},
 {label:'Prova discursiva',end:'2027-06-10',exam:true}]};
 assert.equal(agendaSteps([c],'2026-12-23')[0].step.label,'Prova objetiva');
 assert.equal(agendaSteps([c],'2027-04-19')[0].step.label,'Resultado definitivo');
 assert.equal(agendaSteps([c],'2027-05-20')[0].step.label,'Prova discursiva');
 assert.equal(agendaSteps([c],'2027-06-11')[0].step,null);
});
test('agenda considera datas de hoje e intervalos, não inventa prazos e respeita data de prova editada',()=>{
 const c={id:'a',prova:'2027-03-15',cronograma:[{label:'Isenção',start:'2027-01-15',end:'2027-01-17'},{label:'Data inválida',end:'2027-02-30'},{label:'Prova',end:'2027-03-01',exam:true}]};
 assert.equal(agendaSteps([c],'2027-01-10')[0].step.date,'2027-01-15');
 assert.equal(agendaSteps([c],'2027-01-16')[0].step.date,'2027-01-17');
 assert.equal(agendaSteps([c],'2027-01-17')[0].step.date,'2027-01-17');
 assert.equal(agendaSteps([c],'2027-02-01')[0].step.date,'2027-03-15');
});
