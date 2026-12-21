import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {app} from '../dist/src/state.js';
import '../dist/src/domain.js';
import '../dist/src/sync/engine.js';

test('referências estáticas e ações existentes resolvem para símbolos únicos',()=>{
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 const ids=[...html.matchAll(/<g id="(i\d+)">/g)].map(m=>m[1]);const symbols=new Set(ids);
 assert.equal(symbols.size,ids.length);
 for(let i=0;i<=35;i++)if(i!==3)assert.ok(symbols.has('i'+i),'identificador histórico i'+i);
 const files=['dist/index.html',...readdirSync('dist/src').filter(x=>x.endsWith('.js')).map(x=>'dist/src/'+x)];
 for(const file of files){
  const text=readFileSync(file,'utf8');
  for(const m of text.matchAll(/(?:href="#|app\.ic\(')(i\d+)/g))assert.ok(symbols.has(m[1]),file+' → '+m[1]);
 }
 const cloud=html.match(/<button[^>]*id="syncPill"[^>]*>([\s\S]*?)<\/button>/)?.[1];
 assert.ok(cloud);assert.ok(cloud.includes("M7 18h10a4 4 0 0 0 .3-8A5.5 5.5 0 0 0 6.6 9a4.5 4.5 0 0 0 .4 9Z"));assert.ok(!cloud.includes('<span'));
});
test('ícones auxiliares ficam fora do nome acessível e mantêm escapada do identificador',()=>{
 const icon=app.ic('i23');assert.match(icon,/aria-hidden="true"/);assert.match(icon,/focusable="false"/);
 assert.ok(!app.ic('i1" onload="alert(1)').includes('href="#i1" onload='));
});
test('nuvem exibe estados reais, sem mudar a conexão nem trocar o símbolo',async()=>{
 const attributes={},pill={dataset:{},setAttribute:(k,v)=>attributes[k]=v};
 globalThis.document={getElementById:id=>id==='syncPill'?pill:null};
 globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 app.SYNC_KEY='ocdf:sync';app.esqueceSync();app.persistOk=true;app.arranqueCorrompido=false;app.syncMsg='';app.syncAt='';
 const assertState=kind=>{app.renderPill();assert.equal(pill.dataset.syncState,kind);assert.equal(attributes['aria-busy'],String(kind==='syncing'));assert.match(attributes['aria-label'],/Abrir sincronização\./);};
 assertState('local');
 Object.assign(app,{syncToken:'fixture',gistId:'fixture',syncState:'on',lastSyncedAt:'base',dataUpdatedAt:'base',syncAt:'2026-12-20T00:00:00Z',syncBusy:false});
 assertState('pending'); // o carimbo salvo não confirma a sessão atual
 app.syncBusy=true;assertState('syncing');app.syncBusy=false;
 app.syncState='erro';assertState('error');app.syncState='conflito';assertState('error');app.syncState='on';
 app.persistOk=false;assertState('error');app.persistOk=true;
 const snapshot={t:{},qzl:[],cy:{},fc:{},ui:{},d:{concursos:[{id:'a',titulo:'Exemplo'}],materias:[{id:'lp',n:'Português',t:['Crase']}]},updatedAt:'base'};
 Object.assign(app,{S:{t:{},qzl:[],cy:{},fc:{},ui:{}},DADOS:snapshot.d,GIST_FILE:'organizador-concursos.json',estadoVirgem:()=>false,gh:async()=>({id:'fixture',files:{'organizador-concursos.json':{content:JSON.stringify(snapshot)}}})});
 await app.syncAoAbrir();assertState('confirmed');
 app.dataUpdatedAt='novo';assertState('pending');
 app.esqueceSync();assertState('local');assert.equal(app.gistId,'');
});
