import {app} from './state.js';
import {MAX_IMPORT_BYTES,planContestImport,applyContestImport} from './importing.js';

let source='',prepared=null,version=0,updating=false;
const tx=value=>app.tx(String(value??''));
const button=(key,label,kind='ghost')=>`<button type="button" class="btn ${kind}" data-import-action="${key}">${label}</button>`;
function dialog(title,body,actions=''){
  app.modalAbrir(app.modalHead(title,'i38','modalFechar()')+
    `<div class="modal-b intake">${body}<p class="intake-error" role="alert" hidden></p></div>`+
    (actions?`<div class="modal-f intake-actions">${actions}</div>`:''),true);
}
function choose(){
  version++;prepared=null;source='';
  dialog('Adicionar concurso',`<button class="intake-choice" data-import-action="file">${app.ic('i38')}<span><b>Importar arquivo</b>Use uma ficha de concurso em formato JSON.</span></button>
    <button class="intake-choice manual" data-import-action="manual">${app.ic('i28')}<span><b>Cadastrar manualmente</b>Comece pelo nome e complete os dados quando quiser.</span></button>`);
}
app.openContestImport=function(){
  version++;prepared=null;source='';
  dialog('Importar concurso',`<div class="intake-file">
    ${app.ic('i38')}<strong>Arquivo de concurso</strong><span>JSON de até 5 MB</span>
    <input type="file" hidden id="contest-import-file" accept=".json,application/json"/>
    ${button('browse','Escolher arquivo','primary')}<span role="status" id="intake-status"></span></div>
    <p>Seus concursos e seu progresso serão mantidos.</p>
    <details><summary>Colar conteúdo JSON</summary><textarea id="contest-import-text" aria-label="Conteúdo JSON" rows="5" spellcheck="false"></textarea>${button('preview','Conferir texto')}</details>`,button('choose','Voltar'));
};
function error(message){
  const el=document.querySelector('.intake-error');
  if(el){el.textContent=message;el.hidden=false;el.scrollIntoView({block:'nearest'})}
}
const date=d=>d?tx(d.split('-').reverse().join('/')):'—';
const count=(n,one,many)=>n+' '+(n===1?one:many);
const names={titulo:'Nome',cargo:'Cargo',banca:'Banca',inscInicio:'Início das inscrições',inscAte:'Fim das inscrições',prova:'Prova',cronograma:'Cronograma',blocos:'Conteúdo',ficha:'Ficha do cargo',links:'Links',mats:'Matérias',raiox:'Onde focar',etapas:'Etapas',atribuicoes:'Atribuições',formato:'Formato',requisito:'Requisitos',nivel:'Escolaridade',urlBanca:'Site',curto:'Nome curto',bancaCurto:'Sigla da banca',nome:'Título nos estudos',sub:'Subtítulo',badge:'Etiqueta',vagasChip:'Vagas'};
function card(c,update){
  const old=update&&app.DADOS.concursos.find(x=>x.id===c.id);
  const changes=old?Object.keys(c).filter(k=>JSON.stringify(c[k])!==JSON.stringify(old[k])).map(k=>names[k]||'Informações complementares'):[];
  const rows=[['Banca',tx(c.bancaCurto||c.banca)],['Escolaridade',tx(c.nivel)],['Inscrições',[c.inscInicio,c.inscAte].some(Boolean)?date(c.inscInicio)+' a '+date(c.inscAte):''],['Prova',c.prova?date(c.prova):'']];
  const extras=[c.cronograma?.length&&'Cronograma',c.ficha?.length&&'Ficha do cargo',c.links?.length&&'Links'].filter(Boolean);
  return `<article class="intake-card"><h4>${tx(c.titulo)}</h4>${c.cargo?'<p>'+tx(c.cargo)+'</p>':''}
    <dl>${rows.filter(r=>r[1]).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')}</dl>
    ${extras.join(' · ')}${old?'<p><b>Alterações</b> '+([...new Set(changes)].join(', ')||'Nenhuma mudança na ficha')+'</p>':''}</article>`;
}
const plan=()=>planContestImport(source,app.DADOS,app.ccNormalizar,updating);
function review(text,update=false){
  source=text;updating=update;
  const data=plan();
  prepared=JSON.stringify(data);
  const n=data.concursos.length;
  const topics=data.materias.reduce((s,m)=>s+m.t.length,0)+data.extended.reduce((s,m)=>s+m.extra.length,0);
  const duplicate=data.skipped.length;
  const summary=n?`<p><b>${count(data.materias.length,'matéria nova','matérias novas')} · ${count(topics,'tópico novo','tópicos novos')}</b></p>`:'';
  const keep=duplicate?`<div class="intake-duplicate"><b>${duplicate===1?'Já cadastrado':'Já cadastrados'}</b>
    <p>${data.skipped.map(tx).join(' · ')}</p>
    ${button('update','Revisar atualização')}${!n?button('keep','Manter versão atual'):''}</div>`:'';
  const unchanged=update&&!topics&&!data.materias.length&&data.concursos.every(c=>{
    const previous=app.DADOS.concursos.find(old=>old.id===c.id);
    return previous&&Object.keys(c).every(k=>JSON.stringify(c[k])===JSON.stringify(previous[k]));
  });
  const confirm=update?'Confirmar atualização':duplicate?'Adicionar só novos':n===1?'Adicionar concurso':'Adicionar '+n+' concursos';
  dialog(update?'Revisar atualização':duplicate&&!n?'Concurso já cadastrado':n===1?'Conferir concurso':'Conferir concursos',
    keep+data.concursos.map(c=>card(c,update)).join('')+summary+
    (update?'<p>O app manterá inscrições, anotações e progresso. Novos tópicos serão acrescentados ao fim da matéria, inclusive quando compartilhada.</p>':''),
    button(update?'back':'file',update?'Voltar':'Trocar arquivo')+(unchanged?button('keep','Fechar','primary'):n?button('apply',confirm,'primary'):''));
}
app.finishContest=function(contest,message){
  const open=()=>{
    if(contest&&!contest.arquivado)app.goPane('estudo',contest.id,'cronograma');
    document.querySelector('.intake-toast')?.remove();
    const note=document.createElement('div');
    note.className='intake-toast';
    note.setAttribute('role','status');note.textContent=message;
    document.body.append(note);setTimeout(()=>note.remove(),3000);
  };
  const wait=history.state?.modal;
  if(app.modalFechar()===false)return;
  if(wait)window.addEventListener('popstate',open,{once:true});else open();
};
function apply(){
  if(!prepared)return;
  if(app.guardaBloqueia())throw Error('Aguarde a recuperação dos dados e tente novamente.');
  const data=plan();
  if(JSON.stringify(data)!==prepared){
    review(source,false);error('Sua lista mudou. Confira os dados novamente.');return;
  }
  if(!data.concursos.length)return;
  const next=applyContestImport(app.DADOS,data);
  prepared=null;source='';
  app.DADOS=next;app.DADOS.updatedAt=new Date().toISOString();
  app.migrarDados();app.saveS();app.renderTudo();
  if(!app.persistOk){error('Dados disponíveis só nesta sessão. Libere espaço e faça um backup.');return;}
  const n=data.concursos.length;
  app.finishContest(data.concursos[0],n===1?(data.updates.length?'Concurso atualizado':'Concurso adicionado'):n+' concursos salvos');
}
document.addEventListener('change',async event=>{
  const input=event.target;
  if(input.id!=='contest-import-file')return;
  const file=input.files?.[0];if(!file)return;
  const id=++version;
  input.value='';
  const status=document.getElementById('intake-status');
  try{
    if(!/\.json$/i.test(file.name))throw Error('Escolha um arquivo .json. Editais em PDF não podem ser importados.');
    if(file.size>MAX_IMPORT_BYTES)throw Error('O arquivo excede o limite de 5 MB.');
    status.textContent='Lendo arquivo…';
    const text=await file.text();
    if(id===version&&input.isConnected)review(text);
  }catch(e){if(id===version&&input.isConnected)error(e.message)}
  finally{status.textContent=''}
});
document.addEventListener('input',e=>{if(e.target.id==='contest-import-text')version++});
document.addEventListener('click',event=>{
  const key=event.target.closest('[data-import-action]')?.dataset.importAction;
  if(!key)return;
  document.querySelector('.intake-toast')?.remove();
  try{
    if(key==='choose')choose();
    if(key==='manual')app.edNovo();
    if(key==='file')app.openContestImport();
    if(key==='browse')document.getElementById('contest-import-file').click();
    if(key==='preview'){version++;review(document.getElementById('contest-import-text').value)}
    if(key==='update')review(source,true);
    if(key==='back')review(source);
    if(key==='keep')app.modalFechar();
    if(key==='apply')apply();
  }catch(e){error(e.message)}
});