const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');

const searchIndex = new WeakMap();
function searchableText(contest) {
  const source = [contest.titulo, contest.cargo, contest.curto, contest.banca, contest.bancaCurto, contest.nivel].join(' ');
  let cached = searchIndex.get(contest);
  if (!cached || cached.source !== source) {
    cached = {source, text: normalize(source)};
    searchIndex.set(contest, cached);
  }
  return cached.text;
}

export function filterContests(contests, {query = '', filter = 'all'} = {}) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return contests.filter(contest => {
    if (filter === 'registered' && !contest.inscrita) return false;
    if (filter === 'watching' && contest.inscrita) return false;
    if (!words.length) return true;
    const text = searchableText(contest);
    return words.every(word => text.includes(word));
  });
}

// Old fichas may only have dated timeline rows. Recognize unambiguous
// registration events, never exemption, payment, appeal or result dates.
const validIso = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date;
function isoDate(value) {
  if(validIso(value))return value;
  const parts=typeof value==='string'&&value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const iso=parts&&[parts[3],parts[2],parts[1]].join('-');
  return validIso(iso)?iso:'';
}
function registrationRow(row) {
  const label=normalize(row.label).trim();
  if(!/\binscri(cao|coes)\b/.test(label))return '';
  if(/\b(isencao|pagamento|boleto|recurso|resultado|homologacao|homologadas|deferimento|retificacao|documentacao|atendimento|reserva|confirmacao|lista|relacao)\b/.test(label))return '';
  if(/\b(inicio|abertura|comeco|abrem)\b/.test(label))return 'start';
  if(/\b(fim|final|encerramento|encerram|termino|ate|limite|fechamento|ultimo dia)\b/.test(label))return 'end';
  if(/^inscri(cao|coes)$|^periodo (de|das) (solicitacao de )?inscri(cao|coes)\b/.test(label))return 'period';
  return '';
}
export function registrationStart(contest) {
  const direct=isoDate(contest?.inscInicio);
  if(direct)return direct;
  for(const row of contest?.cronograma||[]){
    const kind=registrationRow(row);
    const date=kind==='start'?isoDate(row.start)||isoDate(row.end)||isoDate(row.d):kind==='period'?isoDate(row.start):'';
    if(date)return date;
  }
  return '';
}
export function registrationEnd(contest) {
  const direct=isoDate(contest?.inscAte);
  if(direct)return direct;
  for(const row of contest?.cronograma||[]){
    const kind=registrationRow(row);
    if(kind==='end'||kind==='period'){
      const date=isoDate(row.end)||isoDate(row.d);
      if(date)return date;
    }
  }
  return '';
}
export function registrationDate(contest,today,start=registrationStart,end=registrationEnd) {
  if(!contest||contest.inscrita)return null;
  const from=start(contest),to=end(contest);
  if(from&&(!to||from<=to)&&from>today)return {date:from,kind:'registration-open'};
  if(to)return {date:to,kind:'registration'};
  return from&&(!to||from<=to)?{date:from,kind:'registration-started'}:null;
}
export function nextDeadline(contests, today, end=registrationEnd, start=registrationStart) {
  let next = null;
  const consider = (contest, date, kind) => {
    if (date && date >= today && (!next || date < next.date || (date === next.date && kind !== 'exam' && next.kind === 'exam'))) next = {contest, date, kind};
  };
  for (const contest of contests) {
    const registration=registrationDate(contest,today,start,end);
    if(registration)consider(contest,registration.date,registration.kind);
    consider(contest, contest.prova, 'exam');
  }
  return next;
}

// Each active contest gets its own next dated action, using the complete
// timeline (including waivers, results and post-exam steps). Keep the existing
// registration/date logic as fallback for older or manually entered fichas.
export function agendaSteps(contests,today) {
  const labels={'registration-open':'Próxima abertura de inscrições','registration':'Prazo de inscrição','registration-started':'Início das inscrições'};
  const result=[];
  for(const contest of contests){
    if(contest.arquivado)continue;
    let step=null;
    const consider=(date,label,kind)=>{
      if(validIso(date)&&date>=today&&(!step||date<step.date))step={date,label,kind};
    };
    const registration=registrationDate(contest,today);
    if(registration)consider(registration.date,labels[registration.kind],registration.kind);
    const exam=isoDate(contest.prova);
    const examRows=(contest.cronograma||[]).filter(row=>row?.exam);
    // Prefer specific labels from the timeline over the generic exam fallback.
    for(const row of contest.cronograma||[]){
      if(!row||!String(row.label||'').trim())continue;
      const kind=registrationRow(row);
      if(kind)continue; // canonical start/end above; no duplicate or stale registration
      const label=normalize(row.label);
      if(contest.inscrita&&/\bisencao\b/.test(label)&&/\b(pedido|solicitacao|inicio|fim|prazo|periodo)\b/.test(label)&&!/\b(resultado|recurso)\b/.test(label))continue;
      // Some imported fichas combine registration and exemption in one row.
      if(contest.inscrita&&/\binscri(cao|coes)\b/.test(label)&&/\bisencao\b/.test(label)&&!/\b(resultado|recurso)\b/.test(label))continue;
      const start=isoDate(row.start),end=isoDate(row.end)||isoDate(row.d);
      const date=start&&start>=today&&(!end||start<=end)?start:end;
      if(row.exam&&exam&&examRows.length===1&&date!==exam)continue; // prefer the explicit date for a single exam
      if(step?.date===date&&step.kind==='registration-open'&&/\binscri(cao|coes)\b/.test(label)&&/\bisencao\b/.test(label))step.label=String(row.label).trim();
      else consider(date,String(row.label).trim(),row.exam?'exam':'timeline');
    }
    consider(exam,'Próxima prova','exam');
    result.push({contest,step});
  }
  return result.sort((a,b)=>(a.step?.date||'9999-12-31').localeCompare(b.step?.date||'9999-12-31'));
}
