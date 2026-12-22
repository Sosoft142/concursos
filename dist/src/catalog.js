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
