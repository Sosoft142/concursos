import test from 'node:test';
import assert from 'node:assert/strict';
import {app} from '../dist/src/state.js';
import '../dist/src/domain.js';
import '../dist/src/rendering.js';
import '../dist/src/ibge-ui.js';
import {IBGE_PACKAGE as pkg} from '../dist/src/ibge-data.js';

test('IBGE ativo mostra plano, cronograma e menu; arquivado ou excluído restaura a interface genérica',()=>{
 const ids=['ibge-home','ibge-calendar','home-tab-label','hero','bemvindo','drawer-nav'];
 const nodes=Object.fromEntries(ids.map(id=>[id,{hidden:false,innerHTML:'',textContent:''}]));
 let active=false;
 globalThis.document={getElementById:id=>nodes[id],body:{classList:{toggle:(name,enabled)=>{assert.equal(name,'ibge-active');active=enabled;}}}};
 Object.assign(app,{hoje:()=> '2026-12-22',oculto:()=>false,pnVisiveis:()=>[],CMPSECS:[],SECINFO:{},secsDe:()=>[]});
 const ibge=structuredClone(pkg.concursos[0]);
 const next={id:'seedf',titulo:'SEEDF',cor:'blue'};
 app.DADOS={concursos:[ibge,next],materias:structuredClone(pkg.materias),planoIBGE:{minutes:45}};
 const render=()=>{app.renderDrawer();app.renderIbgePlan();};
 const hidden=()=>{assert.equal(active,false);for(const id of ['ibge-home','ibge-calendar']){assert.equal(nodes[id].hidden,true);assert.equal(nodes[id].innerHTML,'');}assert.equal(nodes['home-tab-label'].textContent,'Concursos');assert.doesNotMatch(nodes['drawer-nav'].innerHTML,/Cronograma IBGE/);};
 render();assert.equal(active,true);assert.equal(nodes['ibge-home'].hidden,false);assert.match(nodes['ibge-home'].innerHTML,/IBGE · Recenseador/);assert.equal(nodes['ibge-calendar'].hidden,false);assert.match(nodes['drawer-nav'].innerHTML,/Cronograma IBGE/);
 ibge.arquivado=true;render();hidden();assert.equal(nodes.hero.hidden,false);assert.equal(nodes.bemvindo.hidden,true);
 ibge.arquivado=false;render();assert.equal(active,true);
 app.DADOS.concursos=[next];render();hidden();assert.equal(nodes.hero.hidden,false);assert.equal(app.DADOS.planoIBGE.minutes,45);
 app.DADOS.concursos=[];render();hidden();assert.equal(nodes.hero.hidden,true);assert.equal(nodes.bemvindo.hidden,false);
});
