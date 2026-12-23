import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve('.');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{
 let p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p!==root&&!p.startsWith(root+sep))throw Error('outside root');
 if((await stat(p)).isDirectory())p=resolve(p,'index.html');res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');res.end(await readFile(p));
}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const now = new Date();const date=n=>{const d=new Date(now);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const c=[
{id:'a',titulo:'ANPD — Especialista em Regulação de Proteção de Dados',curto:'ANPD — Formação geral',cor:'blue',inscInicio:date(5),inscAte:date(33),prova:date(100),cronograma:[{label:'Início das inscrições e da isenção',end:date(5)},{label:'Prova objetiva',end:date(100),exam:true}]},
{id:'b',titulo:'SEEDF — Analista de Apoio Administrativo',curto:'SEEDF — Apoio Administrativo',cor:'teal',inscInicio:date(34),inscAte:date(75),prova:date(150),cronograma:[{label:'Início do pedido de isenção — 10h',end:date(15)},{label:'Prova objetiva',end:date(150),exam:true}]},
{id:'c',titulo:'CONFEF — Assistente Administrativo',curto:'CONFEF — Assistente',cor:'amber',inscAte:date(19),prova:date(70)},
{id:'d',titulo:'Concurso sem data definida',cor:'violet'},
{id:'old',titulo:'Arquivado',arquivado:true,prova:date(1)}];
const seed={updatedAt:now.toISOString(),t:{},qzl:[],cy:{},fc:{},ui:{},d:{concursos:c,materias:[]}};
const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try{
 await mkdir('.work/agenda',{recursive:true});
 for(const width of [320,390,1024]){
  const context=await browser.newContext({viewport:{width,height:950},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',locale:'pt-BR',reducedMotion:'reduce'});
  await context.route('**/*',r=>r.request().url().startsWith(origin)||r.request().url().startsWith('data:')?r.continue():r.abort());
  await context.addInitScript(seed=>{if(!localStorage.getItem('ocdf-prep'))localStorage.setItem('ocdf-prep',JSON.stringify(seed));},seed);
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.dismiss());
  await page.goto(origin);await page.locator('.agenda-step').first().waitFor({state:'visible'});
  assert.equal(await page.locator('.agenda-step').count(),4);
  assert.deepEqual(await page.locator('.agenda-step').evaluateAll(els=>els.map(e=>e.dataset.id)),['a','b','c','d']);
  assert.match(await page.locator('[data-contest-action="agenda"][data-id="b"]').textContent(),/isenção/);
  assert.match(await page.locator('[data-contest-action="agenda"][data-id="d"]').textContent(),/Sem próximos prazos/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal scroll');
  const geometry=await page.locator('.agenda-step').evaluateAll(cards=>cards.map(card=>({x:card.getBoundingClientRect().x,y:card.getBoundingClientRect().y,bottom:card.getBoundingClientRect().bottom})));
  assert.ok(geometry.every((card,i)=>i===0||card.y>=geometry[i-1].bottom&&Math.abs(card.x-geometry[0].x)<1),'cards stacked vertically');
  assert.equal(await page.locator('.agenda-countdown b').first().textContent(),'5');
  assert.equal(await page.locator('.agenda-date').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(36, 76, 99)');

  await page.screenshot({path:'.work/agenda/expanded-'+width+'.png'});
  await page.locator('#agenda-toggle').click();assert.equal(await page.locator('#next-deadline').isVisible(),false);
  assert.equal(await page.locator('#agenda-toggle').getAttribute('aria-expanded'),'false');
  await page.screenshot({path:'.work/agenda/collapsed-'+width+'.png'});
  await page.reload();await page.locator('#agenda-toggle').waitFor({state:'visible'});assert.equal(await page.locator('#next-deadline').isVisible(),false);
  await page.locator('#agenda-toggle').click();await page.locator('.agenda-step').first().waitFor();
  await page.locator('#contest-search').fill('ANPD');assert.equal(await page.locator('.agenda-step').count(),4);
  await page.locator('[data-contest-action="agenda"][data-id="b"]').click();
  await page.waitForFunction(()=>document.getElementById('view-estudo')?.classList.contains('active')&&document.getElementById('acc-b')?.classList.contains('open'));
  assert.deepEqual(errors,[]);console.log('PASS agenda '+width+'px; dados, filtros, recolhimento persistente e navegação');await context.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
