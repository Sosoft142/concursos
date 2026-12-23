import test from 'node:test';
import assert from 'node:assert/strict';
import {app} from '../dist/src/state.js';
import '../dist/src/domain.js';
import '../dist/suite-ui.js';
const listeners=new Map();
const nodes=Object.fromEntries(['cc-list','contest-toolbar','contest-count','next-deadline'].map(id=>[id,{innerHTML:'',textContent:'',hidden:false}]));
globalThis.document={getElementById:id=>nodes[id],addEventListener:(type,fn)=>listeners.set(type,fn)};
await import('../dist/src/contest-ui.js');

test('busca e filtro atualizam cartões sem reconstruir o resumo e o início da página',()=>{
 let overview=0,welcome=0;
 Object.assign(app,{CC:()=>[{id:'a',titulo:'IBGE',cargo:'Recenseador',inscrita:false},{id:'b',titulo:'Tribunal',inscrita:true}],renderContagem:()=>overview++,renderBoasVindas:()=>welcome++,chipInscricao:()=>'',inscFim:()=>null,hoje:()=> '2026-11-06'});
 app.renderCards();assert.equal(overview,1);assert.equal(welcome,1);
 const summary=nodes['next-deadline'].innerHTML;
 listeners.get('input')({target:{id:'contest-search',value:'ibge'}});
 assert.equal(nodes['contest-count'].textContent,'1 de 2 concursos');
 assert.ok(nodes['cc-list'].innerHTML.includes('<h4>IBGE</h4>'));
 assert.ok(!nodes['cc-list'].innerHTML.includes('Tribunal'));
 listeners.get('change')({target:{id:'contest-filter',value:'registered'}});
 assert.equal(nodes['contest-count'].textContent,'0 de 2 concursos');
 assert.ok(nodes['cc-list'].innerHTML.includes('Nenhum concurso corresponde'));
 assert.equal(overview,1);assert.equal(welcome,1);assert.equal(nodes['next-deadline'].innerHTML,summary);
 app.ccQuery='';app.renderCards();assert.equal(overview,2);assert.equal(welcome,2);
});

test('cartão e resumo mostram a abertura futura e mudam para o prazo final sem alterar o cadastro',()=>{
 const c={id:'seedf',titulo:'SEEDF',inscAte:'2027-03-08',cronograma:[{label:'Início das inscrições — 10h',end:'2027-01-26'}]};
 const before=structuredClone(c);
 app.CC=()=>[c];app.hoje=()=> '2026-12-22';app.ccQuery='';app.ccFilter='all';
 app.renderCards();
 assert.match(nodes['cc-list'].innerHTML,/Inscrições abrem em <b>26\/01\/2027<\/b>/);
 assert.doesNotMatch(nodes['cc-list'].innerHTML,/Inscrições até/);
 assert.match(nodes['next-deadline'].innerHTML,/Próxima abertura de inscrições/);
 app.hoje=()=> '2027-01-26';app.renderCards();
 assert.match(nodes['cc-list'].innerHTML,/Inscrições até <b>08\/03\/2027<\/b>/);
 assert.match(nodes['next-deadline'].innerHTML,/Prazo de inscrição/);
 assert.deepEqual(c,before);
});

test('agenda preserva todos os concursos ao filtrar e abre o cronograma correto',()=>{
 app.CC=()=>[{id:'a',titulo:'ANPD',inscInicio:'2026-12-28'},{id:'b',titulo:'SEEDF',cronograma:[{label:'Isenção',end:'2027-01-07'}]},{id:'c',titulo:'CONFEF',inscAte:'2027-01-11'}];
 app.hoje=()=> '2026-12-23';app.ccFilter='all';app.ccQuery='';
 app.renderCards();
 const grid=nodes['next-deadline'];
 assert.match(grid.innerHTML,/ANPD/);assert.match(grid.innerHTML,/SEEDF/);assert.match(grid.innerHTML,/CONFEF/);
 assert.match(grid.innerHTML,/Isenção/);
 const all=grid.innerHTML;
 listeners.get('input')({target:{id:'contest-search',value:'ANPD'}});
 assert.equal(grid.innerHTML,all);
 const toggle={attributes:{},setAttribute(k,v){this.attributes[k]=v;}};
 nodes['agenda-toggle']=toggle;
 listeners.get('click')({target:{closest:s=>s==='#agenda-toggle'?toggle:null}});
 assert.equal(grid.hidden,true);assert.equal(toggle.attributes['aria-expanded'],'false');
 app.renderCards();assert.equal(grid.hidden,true);
 listeners.get('click')({target:{closest:s=>s==='#agenda-toggle'?toggle:null}});
 assert.equal(grid.hidden,false);assert.equal(toggle.attributes['aria-expanded'],'true');
 let selected;app.goPane=(...args)=>selected=args;
 listeners.get('click')({target:{closest:s=>s==='[data-contest-action]'?{dataset:{contestAction:'agenda',id:'b'}}:null}});
 assert.deepEqual(selected,['estudo','b','cronograma']);
});
