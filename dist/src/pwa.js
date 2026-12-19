import { app } from './state.js';

/* Instalação PWA — ação única em Configurações; sem alterar dados ou preferências. */
function createInstallPanel(headingTag){
  var pending=null, phase='waiting', epoch=0;
  var display=window.matchMedia ? window.matchMedia('(display-mode: standalone)') : null;
  var installed=function(){return !!((display&&display.matches)||navigator.standalone===true);};
  var download='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 7v7m-3-3 3 3 3-3m-4 6h2"/></svg>';
  function state(){
    if(installed())return {label:'Aplicativo instalado',status:'Você está usando o aplicativo instalado.',disabled:true};
    if(phase==='prompting')return {label:'Aguardando confirmação…',status:'Confirme ou cancele a instalação na janela do navegador.',disabled:true};
    if(pending)return {label:'Instalar aplicativo',status:'Instale para acessar diretamente pelo seu dispositivo.'};
    if(phase==='requested')return {label:'Como instalar',status:'Instalação solicitada. Aguarde o ícone aparecer na lista de aplicativos.'};
    if(phase==='dismissed')return {label:'Como instalar',status:'Instalação cancelada. Você pode consultar as instruções ou tentar novamente quando o navegador permitir.'};
    if(phase==='error')return {label:'Como instalar',status:'Não foi possível iniciar a instalação. Consulte as instruções ou tente novamente.'};
    return {label:'Como instalar',status:'Instale pelo menu do navegador. Consulte as instruções abaixo.'};
  }
  function guide(){
    var ua=navigator.userAgent||'', ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(ios)return '<strong>iPhone ou iPad</strong><ol><li>Abra esta página no Safari.</li><li>Toque em Compartilhar.</li><li>Escolha Adicionar à Tela de Início e confirme.</li></ol>';
    if(/Android/i.test(ua))return '<strong>Android</strong><ol><li>Abra esta página no navegador do aparelho, como o Chrome.</li><li>No menu de três pontos, escolha Instalar app ou Adicionar à tela inicial.</li><li>Confirme a instalação.</li></ol>';
    return '<strong>Computador</strong><ol><li>Abra a página em um navegador compatível, como Chrome ou Edge.</li><li>Procure o ícone de instalação na barra de endereço ou a opção de instalar no menu do navegador.</li><li>Confirme a instalação.</li></ol>';
  }
  function html(){
    var s=state(), tag=headingTag==='h2'?'h2':'h3';
    return '<section id="pwa-install-panel" class="pwa-install" aria-labelledby="pwa-install-title"'+(installed()?' hidden':'')+'><'+tag+' id="pwa-install-title">Aplicativo</'+tag+'><p class="pwa-install-status" id="pwa-install-status" role="status" aria-live="polite">'+s.status+'</p><button type="button" class="pwa-install-action" data-pwa-install aria-describedby="pwa-install-status"'+(s.disabled?' disabled':'')+(!pending&&phase!=='prompting'?' aria-controls="pwa-install-guide" aria-expanded="false"':'')+'>'+download+'<span>'+s.label+'</span></button><div class="pwa-install-guide" id="pwa-install-guide" hidden>'+guide()+'<p>Se a opção não aparecer, abra o endereço fora do navegador interno de outro aplicativo. Os dados locais não são alterados por este botão.</p></div></section>';
  }
  function refresh(){
    var panel=document.getElementById('pwa-install-panel');if(!panel)return;
    var s=state(),b=panel.querySelector('[data-pwa-install]'),g=panel.querySelector('.pwa-install-guide');
    panel.hidden=installed();panel.querySelector('.pwa-install-status').textContent=s.status;
    b.disabled=!!s.disabled;b.querySelector('span').textContent=s.label;
    if(pending||phase==='prompting'){g.hidden=true;b.removeAttribute('aria-expanded');b.removeAttribute('aria-controls');}
    else{b.setAttribute('aria-controls','pwa-install-guide');b.setAttribute('aria-expanded',String(!g.hidden));}
  }
  async function activate(button){
    if(installed()||phase==='prompting')return;
    if(!pending){var g=button.closest('.pwa-install').querySelector('.pwa-install-guide');g.hidden=!g.hidden;button.setAttribute('aria-expanded',String(!g.hidden));return;}
    var request=pending, mark=epoch;pending=null;phase='prompting';refresh();
    try{await request.prompt();var choice=await request.userChoice;if(mark===epoch&&phase==='prompting')phase=choice&&choice.outcome==='accepted'?'requested':'dismissed';}
    catch(error){if(mark===epoch&&phase==='prompting')phase='error';}
    refresh();
  }
  window.addEventListener('beforeinstallprompt',function(event){event.preventDefault();if(installed())return;epoch++;pending=event;phase='ready';refresh();});
  window.addEventListener('appinstalled',function(){epoch++;pending=null;phase='requested';refresh();});
  if(display){if(display.addEventListener)display.addEventListener('change',refresh);else if(display.addListener)display.addListener(refresh);}
  document.addEventListener('click',function(event){var b=event.target.closest&&event.target.closest('[data-pwa-install]');if(b){event.preventDefault();activate(b);}},true);
  return {html:html,refresh:refresh};
}
app.installPanel=createInstallPanel('h3');
