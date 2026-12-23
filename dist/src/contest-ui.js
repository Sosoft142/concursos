import { app } from './state.js';
import { filterContests, agendaSteps, registrationDate } from './catalog.js';
import '../suite-ui.js';

app.ccQuery = '';
app.ccFilter = 'all';

app.renderCards = function ({listOnly = false} = {}) {
  const list = document.getElementById('cc-list');
  if (!list) return;
  const contests = app.CC();
  const visible = filterContests(contests, {query: app.ccQuery, filter: app.ccFilter});
  const toolbar = document.getElementById('contest-toolbar');
  if (toolbar) toolbar.hidden = !contests.length;
  const count = document.getElementById('contest-count');
  globalThis.RetomarSuite.setResultCount(count,globalThis.RetomarSuite.resultCount(visible.length,contests.length,'concurso','concursos'));
  const filterSummary = document.getElementById('contest-summary');
  if(filterSummary) filterSummary.hidden=!contests.length||!(app.ccQuery.trim()||app.ccFilter!=='all');
  const clearSearch = document.getElementById('contest-clear-search');
  if(clearSearch) clearSearch.hidden=!app.ccQuery;
  list.innerHTML = visible.map(contest => {
    const color = app.corVar(contest.cor);
    const deadline = registrationDate(contest, app.hoje());
    const days = contest.prova ? app.dto(contest.prova) : null;
    return `<article class="card cc" style="--ac:${color}">
      <div class="cc-main">
        <div class="cc-heading"><span class="contest-symbol" aria-hidden="true">${app.ic('i36')}</span><div><div class="cc-kicker">${app.tx(contest.bancaCurto || contest.curto || 'Concurso público')}${contest.nivel ? ` · ${app.tx(contest.nivel)}` : ''}</div>
        <h4>${app.tx(contest.titulo)}</h4></div></div>
        ${contest.cargo ? `<p class="role">${app.tx(contest.cargo)}</p>` : ''}
        <div class="cc-dates">
          <span class="date-exam">${app.ic('i11')}<span>${contest.prova ? `Prova <b>${app.brDate(contest.prova)}</b>${days < 0 ? ' · realizada' : days === 0 ? ' · hoje' : days === 1 ? ' · amanhã' : ` · em ${days} dias`}` : 'Prova com data a definir'}</span></span>
          ${deadline && !contest.inscrita ? `<span class="date-registration">${app.ic('i21')}${deadline.kind === 'registration-open' ? 'Inscrições abrem em' : deadline.kind === 'registration-started' ? 'Início das inscrições' : 'Inscrições até'} <b>${app.brDate(deadline.date)}</b></span>` : ''}
        </div>
        <div class="cc-tags">
          <span class="chip ${contest.inscrita ? 'green' : ''}">${contest.inscrita ? 'Inscrição feita' : 'De olho'}</span>
          ${app.chipInscricao(contest, true)}
          ${contest.vagasChip ? `<span class="chip primary">${app.tx(contest.vagasChip)}</span>` : ''}
        </div>
      </div>
      <div class="cc-cta">
        <button class="btn primary" data-contest-action="open" data-id="${app.ea(contest.id)}">${app.ic('i2')}Ver concurso</button>
        ${contest.urlBanca ? `<a class="cc-source" href="${app.href(contest.urlBanca)}" target="_blank" rel="noopener">Banca ${app.ic('i5')}</a>` : ''}
        <button class="cc-manage icon-btn" data-contest-action="manage" data-id="${app.ea(contest.id)}" aria-label="Gerenciar ${app.ea(contest.titulo)}" title="Gerenciar concurso">${app.ic('i23')}</button>
      </div>
    </article>`;
  }).join('') || (contests.length
    ? '<div class="pn-empty suite-list-empty"><strong>Nenhum concurso corresponde à busca ou ao filtro.</strong><br><button type="button" class="btn ghost sm suite-list-reset" data-contest-action="clearFilters">Limpar filtros</button></div>'
    : '<p class="pn-empty">Seus concursos aparecerão aqui.</p>');
  if (listOnly) return;
  app.renderContagem();
  app.renderBoasVindas();
  renderAgenda(contests);

};

// UI preference is local only: collapsing the agenda does not touch contest
// records, their study progress or the synchronized snapshot.
const AGENDA_KEY = 'ocdf:agenda-collapsed';
let agendaCollapsed = false;
try { agendaCollapsed = globalThis.localStorage?.getItem(AGENDA_KEY) === '1'; } catch {}
function syncAgendaDisclosure() {
  const grid=document.getElementById('next-deadline');
  const toggle=document.getElementById('agenda-toggle');
  if(grid)grid.hidden=agendaCollapsed;
  if(toggle){
    const label=agendaCollapsed?'Expandir agenda':'Recolher agenda';
    toggle.setAttribute('aria-expanded',String(!agendaCollapsed));
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
  }
}
function renderAgenda(contests) {
  const grid=document.getElementById('next-deadline');
  if(!grid)return;
  const today=app.hoje();
  const rows=agendaSteps(contests,today);
  const caption=document.getElementById('agenda-caption');
  if(caption)caption.textContent=rows.length+' '+(rows.length===1?'concurso':'concursos')+' · próximos passos';
  grid.innerHTML=rows.map(({contest,step})=>{
    const name=contest.curto||contest.titulo||'Concurso';
    const days=step?Math.round((Date.parse(step.date)-Date.parse(today))/86400000):null;
    const countdown=days===0?'<b>Hoje</b>':days===1?'<b>1</b><span>dia</span>':days!==null?`<b>${days}</b><span>dias</span>`:'<b>—</b>';
    return `<button type="button" class="agenda-step" data-contest-action="agenda" data-id="${app.ea(contest.id)}" title="Ver cronograma de ${app.ea(name)}">
      <span class="agenda-detail">
        <span class="agenda-step-kicker">Próximo passo</span>
        <strong>${app.tx(name)}</strong>
        <span class="agenda-label">${app.tx(step?.label||'Sem próximos prazos cadastrados')}</span>
      </span>
      <span class="agenda-date ${days===0?'today':''}">
        <span class="agenda-countdown">${countdown}</span>
        ${step?`<time datetime="${step.date}">${app.brDate(step.date)}</time>`:'<span class="agenda-date-missing">A definir</span>'}
      </span>
    </button>`;
  }).join('')||'<p class="agenda-empty">Nenhum concurso ativo.</p>';
  syncAgendaDisclosure();
}

app.renderBoasVindas = function () {
  const welcome = document.getElementById('bemvindo');
  const hero = document.getElementById('hero');
  if (!welcome) return;
  const empty = !app.CCT().length;
  if (hero) hero.hidden = empty;
  welcome.hidden = !empty;
  welcome.innerHTML = empty ? `<div class="bv-h"><div><h3>Organize sua preparação</h3><p>Adicione um concurso ou recupere seus dados para começar.</p></div></div>
    <div class="bv-acts"><button class="btn primary" onclick="edNovo()">${app.ic('i30')}Adicionar primeiro concurso</button><button class="btn ghost" onclick="abrirSync()">${app.ic('i31')}Recuperar meus dados</button></div>
    <details class="bv-help"><summary>Como funciona</summary><p>Cadastre um edital, selecione as matérias e acompanhe revisões, questões e flashcards na aba Estudos. Os dados ficam neste aparelho; a sincronização conecta seus dispositivos. Um backup também pode ser restaurado nas configurações.</p></details>` : '';
};

app.ccManage = function (id) {
  const contest = app.cById(id);
  if (!contest) return;
  const action = (name, icon, label) => `<button class="manage-action" data-contest-action="${name}" data-id="${app.ea(id)}">${app.ic(icon)}<span>${label}</span></button>`;
  app.modalAbrir(app.modalHead('Gerenciar concurso', 'i23', 'modalFechar()') + `<div class="modal-b"><p class="manage-title">${app.tx(contest.titulo)}</p><div class="manage-list">${action('edit', 'i28', 'Editar informações')}${action('register', 'i10', contest.inscrita ? 'Marcar como de olho' : 'Marcar inscrição feita')}${action('up', 'i41', 'Mover para cima')}${action('down', 'i8', 'Mover para baixo')}${action('export', 'i15', 'Copiar ficha')}${action('archive', 'i34', 'Arquivar concurso')}</div></div>`, true);
};

document.addEventListener('click', event => {
  if(event.target.closest('#contest-clear-search')){
    const input=document.getElementById('contest-search');
    app.ccQuery='';input.value='';app.renderCards({listOnly:true});input.focus({preventScroll:true});return;
  }
  if(event.target.closest('#agenda-toggle')){
    agendaCollapsed=!agendaCollapsed;
    try{globalThis.localStorage?.setItem(AGENDA_KEY,agendaCollapsed?'1':'0');}catch{}
    syncAgendaDisclosure();return;
  }
  const button = event.target.closest('[data-contest-action]');
  if (!button) return;
  const {contestAction: action, id} = button.dataset;
  if (action === 'clearFilters') {
    app.ccQuery='';app.ccFilter='all';
    document.getElementById('contest-search').value='';
    const filter=document.getElementById('contest-filter');filter.value='all';
    app.renderCards({listOnly:true});filter.focus({preventScroll:true});
  }
  else if (action === 'open') app.openConcurso(id);
  else if (action === 'agenda') app.goPane('estudo',id,'cronograma');
  else if (action === 'manage') app.ccManage(id);
  else if (action === 'edit') app.edEditar(id);
  else if (action === 'export') app.ccExportar(id);
  else if (action === 'up' || action === 'down') { app.ccMover(id, action === 'up' ? -1 : 1); app.modalFechar(); }
  else if (action === 'archive') { app.modalFechar(); app.arqToggle(id); }
  else if (action === 'register') {
    const contest = app.cById(id);
    if (contest) { contest.inscrita = !contest.inscrita; app.saveS(); app.modalFechar(); app.renderTudo(); }
  }
});

document.addEventListener('input', event => {
  if (event.target.id !== 'contest-search') return;
  app.ccQuery = event.target.value;
  app.renderCards({listOnly: true});
});
document.addEventListener('change', event => {
  if (event.target.id !== 'contest-filter') return;
  app.ccFilter = event.target.value;
  app.renderCards({listOnly: true});
});
